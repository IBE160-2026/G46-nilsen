import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import {spawnSync} from "node:child_process";

const MAX_BYTES=12*1024*1024;
const MAX_TEXT=1024*1024;
const hash=bytes=>crypto.createHash("sha256").update(bytes).digest("hex");
const htmlEntity=(s)=>s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(_,entity)=>{
  const named={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" "};
  const key=entity.toLowerCase();
  if(named[key])return named[key];
  const numeric=key.startsWith("#x")?parseInt(key.slice(2),16):parseInt(key.slice(1),10);
  return Number.isInteger(numeric)&&numeric>0&&numeric<=0x10ffff&&! (numeric>=0xd800&&numeric<=0xdfff)
    ?String.fromCodePoint(numeric):" ";
});
function htmlToText(html) {
  return htmlEntity(html.replace(/<!--[\s\S]*?-->/g," ")
    .replace(/<(script|style|noscript|svg|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi," ")
    .replace(/<(?:br|p|div|h[1-6]|li|tr|section|article)\b[^>]*>/gi,"\n")
    .replace(/<[^>]*>/g," "));
}
export function extractReviewDraft(bytes,contentType,{pdfToText="pdftotext"}={}) {
  if(!Buffer.isBuffer(bytes)||!bytes.length||bytes.length>MAX_BYTES)
    throw new Error("DRAFT_INVALID_SOURCE_SIZE");
  let raw;
  if(contentType==="text/plain") raw=bytes.toString("utf8");
  else if(contentType==="text/html") raw=htmlToText(bytes.toString("utf8"));
  else if(contentType==="application/pdf"){
    // Only execute the administrator-installed pdftotext binary; no shell.
    const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"samtalestotte-pdf-"));
    try {
      const input=path.join(tmp,"input.pdf");
      fs.writeFileSync(input,bytes,{flag:"wx",mode:0o600});
      const r=spawnSync(pdfToText,["-enc","UTF-8","-nopgbrk",input,"-"],{
        encoding:"utf8",timeout:30000,maxBuffer:MAX_TEXT*2,shell:false});
      if(r.error||r.status!==0)throw new Error("DRAFT_PDF_EXTRACTION_FAILED");
      raw=r.stdout;
    }finally{fs.rmSync(tmp,{recursive:true,force:true})}
  }else throw new Error("DRAFT_UNSUPPORTED_TYPE");
  const normalized=raw.replace(/\r\n?/g,"\n").replace(/[ \t]+/g," ")
    .replace(/\n[ \t]*\n[ \t]*\n+/g,"\n\n").trim();
  if(!normalized||Buffer.byteLength(normalized,"utf8")>MAX_TEXT)
    throw new Error("DRAFT_EMPTY_OR_OVERSIZE");
  return normalized+"\n";
}
export function verifyMirroredRecord(record,dir) {
  if(record?.status!=="downloaded_unreviewed") throw new Error("DRAFT_SOURCE_NOT_DOWNLOADED");
  if(!/^[a-f0-9]{16}\.(pdf|html|txt)$/.test(record.filename||""))
    throw new Error("DRAFT_INVALID_FILENAME");
  if(!/^[a-f0-9]{64}$/.test(record.sha256||"")) throw new Error("DRAFT_INVALID_CHECKSUM");
  const expected={"application/pdf":"pdf","text/html":"html","text/plain":"txt"};
  if(expected[record.contentType]!==record.filename.split(".").pop())
    throw new Error("DRAFT_CONTENT_TYPE_MISMATCH");
  const file=path.join(dir,record.filename);
  const dirReal=fs.realpathSync(dir);
  const info=fs.lstatSync(file);
  if(!info.isFile()||info.size<1||info.size>MAX_BYTES||path.dirname(fs.realpathSync(file))!==dirReal)
    throw new Error("DRAFT_UNSAFE_FILE");
  const bytes=fs.readFileSync(file);
  if(hash(bytes)!==record.sha256)throw new Error("DRAFT_CHECKSUM_MISMATCH");
  return bytes;
}
export function draftMetadata(record,text){
  return {id:record.id,sourceUrl:record.url,rawSha256:record.sha256,
    draftSha256:hash(Buffer.from(text,"utf8")),contentType:record.contentType,
    rightsBasis:record.rightsBasis||null,
    contentReviewed:false,legallyValidated:false,approvedForAI:false};
}

/** Atomic, link-safe output: no existing file is followed when replacing a draft. */
export function writeReviewDraft(outputDir,filename,text){
  if(!/^[A-Za-z0-9_-]{2,100}\.txt$/.test(filename))
    throw new Error("DRAFT_INVALID_OUTPUT_FILENAME");
  const canonical=fs.realpathSync(outputDir);
  const temporary=path.join(canonical,"."+filename+"."+crypto.randomBytes(8).toString("hex")+".tmp");
  const dest=path.join(canonical,filename);
  try{
    fs.writeFileSync(temporary,text,{flag:"wx",mode:0o600});
    fs.renameSync(temporary,dest);
  }finally{
    try{fs.unlinkSync(temporary)}catch(error){if(error.code!=="ENOENT")throw error}
  }
}
