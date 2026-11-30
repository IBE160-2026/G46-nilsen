#!/usr/bin/env node
// Export a complete audit inventory. Download ONLY material explicitly reviewed
// for local storage; never pretend a URL/index is a verified fulltext source.
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { collectSourceInventory, safeSourceFilename } from "../src/server/source-mirror-inventory.js";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const outDir=path.join(root,"offline-data","source-snapshots");
const opts=new Set(process.argv.slice(2));
const wantsDownload=opts.has("--download");
const approvalFile=process.env.SOURCE_MIRROR_APPROVAL_FILE;
const manifestPath=path.join(root,"offline-data","source-mirror-manifest.json");
const inventory=collectSourceInventory(path.join(root,"data"));
const allow = new Map();
if(wantsDownload) {
  if(!approvalFile) throw new Error("SOURCE_MIRROR_APPROVAL_FILE_REQUIRED");
  const allowed=JSON.parse(await fs.readFile(path.resolve(approvalFile),"utf8"));
  if(!Array.isArray(allowed.approvedSources)) throw new Error("APPROVAL_FILE_INVALID");
  for(const a of allowed.approvedSources) {
    if(a.rightsReviewed !== true || typeof a.rightsBasis !== "string" || a.rightsBasis.trim().length<8)
      throw new Error("SOURCE_RIGHTS_NOT_REVIEWED:"+String(a.id));
    if(allow.has(a.id)) throw new Error("DUPLICATE_APPROVAL:"+String(a.id));
    allow.set(a.id,a);
  }
}
await fs.mkdir(outDir,{recursive:true});
const records=[];
async function fetchApproved(entry) {
  let current=entry.url;
  let redirects=0;
  while(true) {
    let url;
    try { url=new URL(current); } catch { throw new Error("INVALID_SOURCE_URL"); }
    // This tool runs on a trusted acquisition machine, NEVER inside the closed network.
    if(url.protocol!=="https:" || url.username || url.password) throw new Error("UNSAFE_SOURCE_URL");
    const initial = new URL(entry.url);
    if(url.hostname!==initial.hostname) throw new Error("CROSS_HOST_REDIRECT_NEEDS_REVIEW");
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),20000);
    try {
      const response=await fetch(current,{redirect:"manual",signal:controller.signal,
        headers:{"User-Agent":"SamtalestotteSourceArchive/1.0 (manual approved archival)"}});
      if([301,302,303,307,308].includes(response.status)) {
        if(++redirects>3) throw new Error("TOO_MANY_REDIRECTS");
        current=new URL(response.headers.get("location")||"",url).href;
        continue;
      }
      if(!response.ok) throw new Error("HTTP_"+response.status);
      const type=(response.headers.get("content-type")||"").split(";")[0].trim().toLowerCase();
      if(!["application/pdf","text/html","text/plain"].includes(type))
        throw new Error("UNSUPPORTED_CONTENT_TYPE:"+type);
      const max=12*1024*1024; // prevent accidental large/restricted downloads
      const advertised=Number(response.headers.get("content-length")||0);
      if(advertised>max) throw new Error("SOURCE_TOO_LARGE");
      const chunks=[];let length=0;
      for await(const chunk of response.body) {
        length+=chunk.length;
        if(length>max) throw new Error("SOURCE_TOO_LARGE");
        chunks.push(chunk);
      }
      if(length===0) throw new Error("EMPTY_SOURCE");
      const bytes=Buffer.concat(chunks);
      const filename=safeSourceFilename(entry.id,type);
      await fs.writeFile(path.join(outDir,filename),bytes,{flag:"w"});
      return {status:"downloaded_unreviewed",filename,contentType:type,byteCount:length,
        sha256:crypto.createHash("sha256").update(bytes).digest("hex"),fetchedAt:new Date().toISOString(),
        resolvedUrl:response.url,rightsBasis:allow.get(entry.id).rightsBasis,
        contentReviewed:false,legallyValidated:false};
    } finally { clearTimeout(timer); }
  }
}
for(const entry of inventory) {
  const record={...entry,status:"not_mirrored",contentReviewed:false,legallyValidated:false};
  if(wantsDownload && allow.has(entry.id)) {
    try { Object.assign(record,await fetchApproved(entry)); }
    catch(error){record.status="failed";record.reason=String(error.message||error).slice(0,180);}
  } else if(wantsDownload) record.status="requires_rights_review";
  records.push(record);
}
const summary={total:records.length,
  downloaded:records.filter(x=>x.status==="downloaded_unreviewed").length,
  failed:records.filter(x=>x.status==="failed").length,
  missing:records.filter(x=>x.status!=="downloaded_unreviewed").length};
await fs.writeFile(manifestPath,JSON.stringify({schemaVersion:1,createdAt:new Date().toISOString(),
  mode:wantsDownload?"approved_download":"inventory_only",summary,sources:records},null,2)+"\n");
console.log("SOURCE MIRROR INVENTORY",JSON.stringify(summary));
console.log("Manifest:",manifestPath);
if(wantsDownload && summary.failed) process.exitCode=1;
