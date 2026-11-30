#!/usr/bin/env node
// Generate an auditable, *unapproved* checklist for each registered source.
// This never downloads documents and never grants rights or legal approval.
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {collectSourceInventory} from "../src/server/source-mirror-inventory.js";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const sources=collectSourceInventory(path.join(root,"data"));
const dir=path.join(root,"offline-data");
fs.mkdirSync(dir,{recursive:true});
const output=path.join(dir,"source-review-checklist.csv");
const columns=[
  "source_id","registry","title","authority","source_url","last_verified",
  "time_sensitive","agreement_area","rights_status","rights_basis",
  "document_acquired","content_reviewed","reviewer","reviewed_at",
  "source_version","notes"
];
// Protect CSV viewers from spreadsheet formula injection in all untrusted data.
const cell=value=>{
  const text=String(value??"").replace(/\r\n?/g,"\n");
  const neutralized=/^[\s\uFEFF]*[=+@-]/u.test(text)?"'"+text:text;
  return '"'+neutralized.replace(/"/g,'""')+'"';
};
const rows=[columns,...sources.map(s=>[
  s.id,s.registry,s.title,s.authority,s.url,s.lastVerified??"",
  s.timeSensitive===null?"":String(s.timeSensitive),s.agreementArea??"",
  "NOT_REVIEWED","","NO","NO","","","",""
])];
fs.writeFileSync(output,"\uFEFF"+rows.map(r=>r.map(cell).join(",")).join("\r\n")+"\r\n","utf8");
console.log(JSON.stringify({total:sources.length,output,rightsReviewed:0,documentsApproved:0}));
