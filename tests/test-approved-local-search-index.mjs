import assert from "node:assert/strict";
import crypto from "node:crypto";
import {buildApprovedLocalIndex,searchApprovedLocalIndex} from "../src/server/approved-local-search-index.js";

const sha=text=>crypto.createHash("sha256").update(text,"utf8").digest("hex");
const text="Arbeidsmiljø og sikkerhet for medarbeidere. \n\n"+
  "Møte med medarbeideren om arbeidstid og samarbeid. \n\n"+
  "Faglig oppfølging og nye arbeidsoppgaver ved omstilling.";
const id="TEST_APPROVED";
const docs=new Map([[id,{id,text,sha256:sha(text),sourceVersion:"synthetic-1",
  reviewedAt:"2026-11-30"}]]);
const index=buildApprovedLocalIndex(docs,{chunkSize:220});
assert.equal(index.documentCount,1);
assert.ok(index.passageCount>=1);
for(const passage of index.passages){
  assert.equal(text.slice(passage.start,passage.end),passage.text);
  assert.equal(sha(passage.text),passage.passageSha256);
  assert.equal(passage.sourceSha256,sha(text));
}
const hits=searchApprovedLocalIndex(index,[id],"omstilling arbeidsoppgaver");
assert.ok(hits.length);
assert.ok(hits[0].excerpt.includes("omstilling"));
assert.equal(hits[0].id,id);
assert.equal(hits[0].sourceVersion,"synthetic-1");
assert.deepEqual(searchApprovedLocalIndex(index,[],"omstilling"),[]);
assert.deepEqual(searchApprovedLocalIndex(index,["SOME_OTHER_ID"],"omstilling"),[]);
assert.deepEqual(searchApprovedLocalIndex(index,[id],"xyznomatch"),[]);
assert.deepEqual(searchApprovedLocalIndex(index,[id],""),[]);
assert.deepEqual(searchApprovedLocalIndex(index,[id],"omstilling",{limit:0}),[]);
assert.throws(()=>buildApprovedLocalIndex(new Map([[id,{...docs.get(id),sha256:"0".repeat(64)}]])),/INVALID_DOCUMENT/);
assert.throws(()=>buildApprovedLocalIndex(docs,{chunkSize:10}),/INVALID_CHUNK_SIZE/);
console.log("Offline passage index: approved content, exact spans, provenance, allowlist, no-match and hash gate OK");
