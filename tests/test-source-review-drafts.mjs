import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import {extractReviewDraft,verifyMirroredRecord,draftMetadata} from "../src/server/source-review-drafts.js";

const temp=fs.mkdtempSync(path.join(os.tmpdir(),"source-draft-test-"));
try{
  const html=Buffer.from('<html><h1>Arbeidsmiljø</h1><script>LEAKED_SCRIPT</script><p>Trygg &amp; sikker arbeidsplass</p></html>');
  const result=extractReviewDraft(html,"text/html");
  assert.match(result,/Arbeidsmiljø/);
  assert.match(result,/Trygg & sikker arbeidsplass/);
  assert.doesNotMatch(result,/LEAKED_SCRIPT|<script>/);
  assert.equal(extractReviewDraft(Buffer.from("Kilde 1\r\nKilde 2"),"text/plain"),"Kilde 1\nKilde 2\n");
  assert.throws(()=>extractReviewDraft(Buffer.from("x"),"application/octet-stream"),/UNSUPPORTED_TYPE/);
  assert.throws(()=>extractReviewDraft(Buffer.alloc(0),"text/plain"),/INVALID_SOURCE_SIZE/);
  const name="0123456789abcdef.txt";
  const bytes=Buffer.from("Et kontrollert lokalt testutdrag");
  fs.writeFileSync(path.join(temp,name),bytes);
  const record={
    id:"LOCAL_TEST",url:"https://example.test/test",filename:name,status:"downloaded_unreviewed",
    contentType:"text/plain",sha256:crypto.createHash("sha256").update(bytes).digest("hex")};
  assert.deepEqual(verifyMirroredRecord(record,temp),bytes);
  const meta=draftMetadata(record,"Syntetisk utkast\n");
  assert.equal(meta.approvedForAI,false);
  assert.equal(meta.contentReviewed,false);
  assert.equal(meta.legallyValidated,false);
  assert.throws(()=>verifyMirroredRecord({...record,status:"not_mirrored"},temp),/NOT_DOWNLOADED/);
  assert.throws(()=>verifyMirroredRecord({...record,sha256:"a".repeat(64)},temp),/CHECKSUM_MISMATCH/);
  assert.throws(()=>verifyMirroredRecord({...record,filename:"../escape.txt"},temp),/INVALID_FILENAME/);
  // Symlinked source files must not bypass the regular-file safety check.
  const link=path.join(temp,"fedcba9876543210.txt");
  try{
    fs.symlinkSync(path.join(temp,name),link);
    assert.throws(()=>verifyMirroredRecord({...record,filename:path.basename(link)},temp),/UNSAFE_FILE/);
  }catch(error){if(!["EPERM","EACCES","ENOSYS"].includes(error.code))throw error;}
  console.log("Offline review drafts: hash, content, symlink and unapproved-by-default checks OK");
}finally{fs.rmSync(temp,{recursive:true,force:true});}
