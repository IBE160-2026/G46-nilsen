import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import {loadApprovedSourcePackage,selectApprovedEvidence} from "../src/server/approved-source-package.js";

const temp=fs.mkdtempSync(path.join(os.tmpdir(),"samtalestotte-offline-"));
try{
  fs.mkdirSync(path.join(temp,"documents"));
  const id="LOCAL_TEST_SOURCE";
  const text="Arbeidsmiljøloven: Arbeidsgiver plikter å sørge for et fullt forsvarlig arbeidsmiljø. Sjekk anvendelig paragraf og dato.";
  const bytes=Buffer.from(text,"utf8");
  fs.writeFileSync(path.join(temp,"documents","source1.txt"),bytes);
  const doc={
    id,file:"source1.txt",sha256:crypto.createHash("sha256").update(bytes).digest("hex"),
    rightsCleared:true,contentReviewed:true,reviewer:"Test-revisor",
    reviewedAt:"2026-11-30",sourceVersion:"2026-11-30"
  };
  const save=()=>fs.writeFileSync(path.join(temp,"manifest.json"),JSON.stringify({schemaVersion:1,documents:[doc]}));
  save();
  let result=loadApprovedSourcePackage(temp,[id]);
  assert.equal(result.size,1);
  let relevant=selectApprovedEvidence(result,[id],"Arbeidsgiver og arbeidsmiljøloven");
  assert.equal(relevant.length,1);
  assert.equal(relevant[0].id,id);
  assert.ok(relevant[0].excerpt.includes("Arbeidsgiver plikter"));
  assert.deepEqual(selectApprovedEvidence(result,[id],"sykkel kjeller"),[]);
  assert.equal(loadApprovedSourcePackage("",[id]).size,0,"Unconfigured local package must return no evidence");
  doc.contentReviewed=false;save();
  assert.throws(()=>loadApprovedSourcePackage(temp,[id]),/NOT_APPROVED/);
  doc.contentReviewed=true;doc.sha256="a".repeat(64);save();
  assert.throws(()=>loadApprovedSourcePackage(temp,[id]),/HASH_MISMATCH/);
  doc.sha256=crypto.createHash("sha256").update(bytes).digest("hex");
  doc.file="../unsafe.txt";save();
  assert.throws(()=>loadApprovedSourcePackage(temp,[id]),/UNSAFE_FILENAME/);
  doc.file="source1.txt";save();
  assert.throws(()=>loadApprovedSourcePackage(temp,["SOME_OTHER_SOURCE"]),/INVALID_SOURCE_ID/);
  // A swapped documents directory must not allow reading vetted-looking text
  // from elsewhere on the filesystem, even when the SHA-256 happens to match.
  const external=fs.mkdtempSync(path.join(os.tmpdir(),"samtalestotte-outside-"));
  try {
    fs.copyFileSync(path.join(temp,"documents","source1.txt"),path.join(external,"source1.txt"));
    fs.renameSync(path.join(temp,"documents"),path.join(temp,"original-documents"));
    let linked=false;
    try {
      fs.symlinkSync(external,path.join(temp,"documents"),process.platform==="win32"?"junction":"dir");
      linked=true;
    } catch(error) {
      if(!["EPERM","ENOSYS","EACCES"].includes(error.code))throw error;
    }
    if(linked) {
      doc.file="source1.txt";save();
      assert.throws(()=>loadApprovedSourcePackage(temp,[id]),/UNSAFE_DOCUMENT_DIRECTORY/);
      fs.rmSync(path.join(temp,"documents"),{recursive:true,force:true});
    }
    fs.renameSync(path.join(temp,"original-documents"),path.join(temp,"documents"));
  } finally {fs.rmSync(external,{recursive:true,force:true});}
  console.log("Offline evidence: rights gate, SHA-256, source allowlist and lexical retrieval OK");
}finally{fs.rmSync(temp,{recursive:true,force:true});}
