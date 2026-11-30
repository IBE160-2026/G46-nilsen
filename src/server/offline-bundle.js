import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {execFileSync} from "node:child_process";

const hash=bytes=>crypto.createHash("sha256").update(bytes).digest("hex");
const inside=(base,full)=>{
  const relative=path.relative(base,full);
  return relative==="" || (relative!==".." && !relative.startsWith(".."+path.sep) && !path.isAbsolute(relative));
};
function normalizedRelative(name){
  if(typeof name!=="string"||!name||name.includes("\\")||name.includes("\0")||name.startsWith("/")||
    name.split("/").some(part=>!part||part==="."||part===".."))
    throw new Error("BUNDLE_UNSAFE_RELATIVE_PATH");
  return name;
}
function checkDistributionPath(relative){
  normalizedRelative(relative);
  if(relative===".env"||/^\.env\.(?!example$)/.test(relative) ||
    relative.split("/").some(x=>x===".git"||x==="offline-data"||x==="test-results") ||
    /^(?:node_modules|dist|build|coverage)\//.test(relative))
    throw new Error("BUNDLE_PRIVATE_OR_GENERATED_FILE:"+relative);
}
function walkFiles(root){
  const entries=[];
  function visit(directory){
    for(const item of fs.readdirSync(directory,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
      const absolute=path.join(directory,item.name);
      if(item.isDirectory())visit(absolute);
      else if(item.isFile())entries.push(absolute);
      else if(item.isSymbolicLink()){
        const target=fs.realpathSync(absolute);
        if(!inside(root,target))throw new Error("BUNDLE_EXTERNAL_SYMLINK");
        entries.push(absolute);
      }else throw new Error("BUNDLE_UNSUPPORTED_FILE_TYPE");
    }
  }
  visit(root);
  return entries;
}
export function trackedProjectFiles(root){
  // A commit ID must identify the exact source files being packaged.
  const changes=execFileSync("git",["status","--porcelain","--untracked-files=no"],{
    cwd:root,encoding:"utf8"}).trim();
  if(changes)throw new Error("BUNDLE_TRACKED_FILES_NOT_CLEAN");
  const names=execFileSync("git",["ls-files","-z"],{cwd:root,encoding:"buffer"})
    .toString("utf8").split("\0").filter(Boolean);
  const revision=execFileSync("git",["rev-parse","HEAD"],{cwd:root,encoding:"utf8"}).trim();
  return {names,revision};
}
export function verifyOfflineBundle(bundleDir,{checkRuntime=true}={}){
  const root=path.resolve(bundleDir);
  const manifest=JSON.parse(fs.readFileSync(path.join(root,"OFFLINE-BUNDLE-MANIFEST.json"),"utf8"));
  if(manifest.schemaVersion!==1||!Array.isArray(manifest.files)||!manifest.files.length ||
    !/^[0-9a-f]{40}$/.test(manifest.sourceCommit||"")||!Number.isInteger(manifest.nodeMajor))
    throw new Error("BUNDLE_INVALID_MANIFEST");
  if(checkRuntime&&(manifest.platform!==process.platform||manifest.arch!==process.arch ||
    manifest.nodeMajor!==Number(process.versions.node.split(".")[0])))
    throw new Error("BUNDLE_RUNTIME_MISMATCH");
  const expected=new Set(["OFFLINE-BUNDLE-MANIFEST.json"]);
  for(const file of manifest.files){
    const relative=normalizedRelative(file.path);
    if(expected.has(relative))throw new Error("BUNDLE_DUPLICATE_ENTRY");
    expected.add(relative);
    const absolute=path.resolve(root,relative);
    if(!inside(root,absolute))throw new Error("BUNDLE_PATH_ESCAPE");
    if(!inside(root,fs.realpathSync(absolute)))throw new Error("BUNDLE_EXTERNAL_SYMLINK:"+relative);
    const stat=fs.lstatSync(absolute);
    if(file.kind==="file"){
      if(!stat.isFile()||!Number.isSafeInteger(file.size)||stat.size!==file.size||
        hash(fs.readFileSync(absolute))!==file.sha256)throw new Error("BUNDLE_INTEGRITY_MISMATCH:"+relative);
    }else if(file.kind==="link"){
      if(!stat.isSymbolicLink()||fs.readlinkSync(absolute)!==file.target)
        throw new Error("BUNDLE_LINK_MISMATCH:"+relative);
      if(!inside(root,fs.realpathSync(absolute)))throw new Error("BUNDLE_EXTERNAL_SYMLINK:"+relative);
    }else throw new Error("BUNDLE_INVALID_ENTRY_TYPE");
  }
  for(const absolute of walkFiles(root)){
    const relative=path.relative(root,absolute).split(path.sep).join("/");
    if(!expected.has(relative))throw new Error("BUNDLE_UNEXPECTED_FILE:"+relative);
  }
  if(!expected.has("package.json")||!expected.has("package-lock.json")||
    ![...expected].some(x=>x.startsWith("node_modules/")))
    throw new Error("BUNDLE_MISSING_APP_OR_DEPENDENCIES");
  return {verifiedFiles:expected.size-1,sourceCommit:manifest.sourceCommit,
    platform:manifest.platform,arch:manifest.arch,nodeMajor:manifest.nodeMajor};
}
export function buildOfflineBundle(root,out,{trackedFiles,revision}={}){
  root=fs.realpathSync(root);
  out=path.resolve(out);
  if(inside(root,out)||inside(out,root))throw new Error("BUNDLE_OUTPUT_MUST_BE_SEPARATE");
  if(fs.existsSync(out))throw new Error("BUNDLE_OUTPUT_ALREADY_EXISTS");
  const project=trackedFiles?{names:trackedFiles,revision}:trackedProjectFiles(root);
  if(!/^[0-9a-f]{40}$/.test(project.revision||""))throw new Error("BUNDLE_INVALID_COMMIT");
  const depDir=path.join(root,"node_modules");
  if(!fs.statSync(depDir).isDirectory()||
    !fs.existsSync(path.join(depDir,"express","package.json")))
    throw new Error("BUNDLE_PRODUCTION_DEPENDENCIES_NOT_INSTALLED");
  try{
    fs.mkdirSync(out,{recursive:true,mode:0o700});
    for(const name of project.names){
      checkDistributionPath(name);
      const src=path.resolve(root,name);
      if(!inside(root,src)||!inside(root,fs.realpathSync(src))||!fs.lstatSync(src).isFile())
        throw new Error("BUNDLE_INVALID_TRACKED_FILE:"+name);
      const target=path.join(out,name);
      fs.mkdirSync(path.dirname(target),{recursive:true});
      fs.copyFileSync(src,target);
    }
    // npm creates relative symlinks in node_modules/.bin. Preserve them verbatim:
    // the default cp behavior rewrites links to absolute build-machine paths.
    fs.cpSync(depDir,path.join(out,"node_modules"),{recursive:true,dereference:false,verbatimSymlinks:true});
    const files=walkFiles(out).map(absolute=>{
      const relative=path.relative(out,absolute).split(path.sep).join("/");
      const stat=fs.lstatSync(absolute);
      return stat.isSymbolicLink() ?
        {path:relative,kind:"link",target:fs.readlinkSync(absolute)}:
        {path:relative,kind:"file",size:stat.size,sha256:hash(fs.readFileSync(absolute))};
    });
    const manifest={schemaVersion:1,sourceCommit:project.revision,
      platform:process.platform,arch:process.arch,
      nodeMajor:Number(process.versions.node.split(".")[0]),files};
    fs.writeFileSync(path.join(out,"OFFLINE-BUNDLE-MANIFEST.json"),
      JSON.stringify(manifest,null,2)+"\n",{flag:"wx",mode:0o600});
    return verifyOfflineBundle(out);
  }catch(error){fs.rmSync(out,{recursive:true,force:true});throw error;}
}
