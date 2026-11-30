#!/usr/bin/env node
// Runs only on a trusted acquisition/review workstation, never fetches network.
// Produces human-review drafts; output cannot be loaded as approved KI evidence.
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {collectSourceInventory} from "../src/server/source-mirror-inventory.js";
import {extractReviewDraft,verifyMirroredRecord,draftMetadata} from "../src/server/source-review-drafts.js";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const offline=path.join(root,"offline-data");
const sourceDir=path.join(offline,"source-snapshots");
const outputDir=path.join(offline,"review-drafts");
const manifest=JSON.parse(fs.readFileSync(path.join(offline,"source-mirror-manifest.json"),"utf8"));
if(manifest.schemaVersion!==1||!Array.isArray(manifest.sources))
  throw new Error("DRAFT_INVALID_MIRROR_MANIFEST");
const inventory=new Map(collectSourceInventory(path.join(root,"data")).map(x=>[x.id,x]));
const records=[],seen=new Set();
fs.mkdirSync(outputDir,{recursive:true});
if(path.dirname(fs.realpathSync(outputDir))!==fs.realpathSync(offline))
  throw new Error("DRAFT_UNSAFE_OUTPUT_DIRECTORY");
for(const record of manifest.sources){
  if(!inventory.has(record.id)||seen.has(record.id))
    throw new Error("DRAFT_INVALID_SOURCE_ID:"+record.id);
  seen.add(record.id);
  const result={id:record.id,status:"not_downloaded"};
  if(record.status==="downloaded_unreviewed"){
    try{
      if(record.url!==inventory.get(record.id).url)throw new Error("DRAFT_URL_CHANGED");
      const bytes=verifyMirroredRecord(record,sourceDir);
      const draft=extractReviewDraft(bytes,record.contentType);
      const filename=record.id+".txt";
      if(!/^[A-Za-z0-9_-]{2,100}\.txt$/.test(filename)) throw new Error("DRAFT_INVALID_ID");
      const dest=path.join(outputDir,filename);
      // Write to a new, exclusive temporary file in the verified directory
      // before renaming. Never follow an existing (including dangling) link.
      const temporary=path.join(outputDir,"."+filename+"."+crypto.randomBytes(8).toString("hex")+".tmp");
      try {
        fs.writeFileSync(temporary,draft,{flag:"wx",mode:0o600});
        fs.renameSync(temporary,dest);
      } finally {
        try { fs.unlinkSync(temporary); } catch(error) {
          if(error.code!=="ENOENT") throw error;
        }
      }
      Object.assign(result,draftMetadata(record,draft),{status:"needs_human_review",file:filename});
    }catch(error){
      result.status="failed";
      result.reason=String(error.message||error).slice(0,140);
    }
  }
  records.push(result);
}
const summary={total:records.length,drafts:records.filter(x=>x.status==="needs_human_review").length,
  failed:records.filter(x=>x.status==="failed").length,notDownloaded:records.filter(x=>x.status==="not_downloaded").length,
  approved:0};
fs.writeFileSync(path.join(outputDir,"draft-manifest.json"),JSON.stringify({
  schemaVersion:1,warning:"UNREVIEWED DRAFTS - NOT APPROVED FOR AI USE",summary,documents:records
},null,2)+"\n",{mode:0o600});
console.log("SOURCE REVIEW DRAFTS",JSON.stringify(summary));
if(summary.failed)process.exitCode=1;
