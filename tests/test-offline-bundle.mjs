import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {buildOfflineBundle,verifyOfflineBundle} from "../src/server/offline-bundle.js";

const temp=fs.mkdtempSync(path.join(os.tmpdir(),"samtalestotte-bundle-test-"));
const root=path.join(temp,"source"),bundle=path.join(temp,"release");
try{
  fs.mkdirSync(path.join(root,"node_modules","express"),{recursive:true});
  fs.writeFileSync(path.join(root,"node_modules","express","package.json"),'{"name":"express"}');
  // npm .bin entries are typically relative symlinks; do not rewrite to build paths.
  fs.mkdirSync(path.join(root,"node_modules",".bin"),{recursive:true});
  fs.symlinkSync("../express/package.json",path.join(root,"node_modules",".bin","synthetic-bin"));
  fs.writeFileSync(path.join(root,"package.json"),'{"name":"synthetic-test"}');
  fs.writeFileSync(path.join(root,"package-lock.json"),'{"lockfileVersion":3}');
  fs.writeFileSync(path.join(root,"server.js"),"console.log('synthetic')\n");
  fs.writeFileSync(path.join(root,".env"),"EXAMPLE_REAL_SECRET=never-copy");
  fs.mkdirSync(path.join(root,"offline-data"),{recursive:true});
  fs.writeFileSync(path.join(root,"offline-data","secret.txt"),"never-copy");
  const trackedFiles=["package.json","package-lock.json","server.js"];
  const revision="a".repeat(40);
  assert.throws(()=>buildOfflineBundle(root,path.join(root,"bad"),{trackedFiles,revision}),/MUST_BE_SEPARATE/);
  assert.throws(()=>buildOfflineBundle(root,path.join(temp,"bad2"),{
    trackedFiles:[...trackedFiles,".env"],revision}),/PRIVATE_OR_GENERATED/);
  const built=buildOfflineBundle(root,bundle,{trackedFiles,revision});
  assert.equal(built.sourceCommit,revision);
  assert.ok(built.verifiedFiles>=4);
  assert.equal(fs.existsSync(path.join(bundle,".env")),false);
  assert.equal(fs.existsSync(path.join(bundle,"offline-data")),false);
  assert.equal(verifyOfflineBundle(bundle).sourceCommit,revision);
  assert.equal(fs.readlinkSync(path.join(bundle,"node_modules",".bin","synthetic-bin")),"../express/package.json");
  assert.ok(fs.realpathSync(path.join(bundle,"node_modules",".bin","synthetic-bin")).startsWith(bundle));
  assert.throws(()=>buildOfflineBundle(root,bundle,{trackedFiles,revision}),/ALREADY_EXISTS/);
  fs.appendFileSync(path.join(bundle,"server.js"),"tampered");
  assert.throws(()=>verifyOfflineBundle(bundle),/INTEGRITY_MISMATCH/);
  fs.writeFileSync(path.join(bundle,"server.js"),"console.log('synthetic')\n");
  fs.writeFileSync(path.join(bundle,"injected.txt"),"extra");
  assert.throws(()=>verifyOfflineBundle(bundle),/UNEXPECTED_FILE/);
  fs.unlinkSync(path.join(bundle,"injected.txt"));
  const manifestPath=path.join(bundle,"OFFLINE-BUNDLE-MANIFEST.json");
  const manifest=JSON.parse(fs.readFileSync(manifestPath,"utf8"));
  manifest.nodeMajor+=1;
  fs.writeFileSync(manifestPath,JSON.stringify(manifest));
  assert.throws(()=>verifyOfflineBundle(bundle),/RUNTIME_MISMATCH/);
  console.log("Offline distribution: exact files, hash, no secrets, no extra files and runtime lock OK");
}finally{fs.rmSync(temp,{recursive:true,force:true});}
