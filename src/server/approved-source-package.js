import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const MAX_TEXT_BYTES=512*1024;
function tokens(value) {
  return [...new Set(String(value||"").toLocaleLowerCase("nb-NO")
    .normalize("NFKC").match(/[\p{L}\p{N}]{3,}/gu)||[])].slice(0,45);
}

/**
 * Load ONLY manually approved, local plain-text source extracts.
 * Raw mirrored HTML/PDF is never trusted as prompt evidence.
 * Every content hash must match the approved manifest; failure blocks startup.
 */
export function loadApprovedSourcePackage(packageDir, allowedSourceIds) {
  if(!packageDir) return new Map();
  const root=path.resolve(packageDir);
  const manifestPath=path.join(root,"manifest.json");
  const manifest=JSON.parse(fs.readFileSync(manifestPath,"utf8"));
  if(manifest.schemaVersion!==1 || !Array.isArray(manifest.documents))
    throw new Error("OFFLINE_EVIDENCE_MANIFEST_INVALID");
  const approvedDocumentsDir=path.join(root,"documents");
  // Resolve symlinks before reading: a documents/ symlink or symlinked file
  // must never cause approved evidence to be read from outside the package.
  const canonicalRoot=fs.realpathSync(root);
  const canonicalDocs=fs.realpathSync(approvedDocumentsDir);
  if(path.dirname(canonicalDocs)!==canonicalRoot)
    throw new Error("OFFLINE_EVIDENCE_UNSAFE_DOCUMENT_DIRECTORY");
  const allowed=new Set(allowedSourceIds);
  const docs=new Map();
  for(const item of manifest.documents) {
    const id=String(item.id||"");
    if(!allowed.has(id)||docs.has(id)) throw new Error("OFFLINE_EVIDENCE_INVALID_SOURCE_ID:"+id);
    if(item.contentReviewed!==true||item.rightsCleared!==true||
      !String(item.reviewer||"").trim()||!/^\d{4}-\d{2}-\d{2}$/.test(item.reviewedAt||""))
      throw new Error("OFFLINE_EVIDENCE_NOT_APPROVED:"+id);
    const filename=String(item.file||"");
    if(!/^[a-zA-Z0-9_-]+\.txt$/.test(filename)) throw new Error("OFFLINE_EVIDENCE_UNSAFE_FILENAME");
    const location=path.join(root,"documents",filename);
    const stat=fs.lstatSync(location);
    if(!stat.isFile()||stat.size<1||stat.size>MAX_TEXT_BYTES)throw new Error("OFFLINE_EVIDENCE_INVALID_FILE:"+id);
    if(path.dirname(fs.realpathSync(location))!==canonicalDocs)
      throw new Error("OFFLINE_EVIDENCE_UNSAFE_DOCUMENT_PATH:"+id);
    const bytes=fs.readFileSync(location);
    const checksum=crypto.createHash("sha256").update(bytes).digest("hex");
    if(item.sha256!==checksum) throw new Error("OFFLINE_EVIDENCE_HASH_MISMATCH:"+id);
    // Preserve exact reviewed bytes in text so passage checksums and offsets
    // remain consistent with the approved manifest (including trailing newlines).
    const text=bytes.toString("utf8");
    if(!text.trim()) throw new Error("OFFLINE_EVIDENCE_EMPTY:"+id);
    docs.set(id,{id,text,sha256:checksum,reviewedAt:item.reviewedAt,
      reviewer:item.reviewer,sourceVersion:String(item.sourceVersion||"unspecified")});
  }
  return docs;
}

/** Deterministic lexical selection: no network and no external embedding API. */
export function selectApprovedEvidence(documents, candidateIds, question, limit=4) {
  const wanted=tokens(question);
  if(!wanted.length) return [];
  return [...new Set(candidateIds)].map(id=>documents.get(id)).filter(Boolean)
    .map(doc=>{
      const termSet=new Set(doc.text.toLocaleLowerCase("nb-NO").normalize("NFKC").match(/[\p{L}\p{N}]{3,}/gu)||[]);
      const score=wanted.reduce((n,term)=>n+(termSet.has(term)?1:0),0);
      const lower=doc.text.toLocaleLowerCase("nb-NO");
      let start=0;
      for(const term of wanted){
        const at=lower.indexOf(term);
        if(at>=0){start=Math.max(0,at-200);break;}
      }
      return {id:doc.id,score,excerpt:doc.text.slice(start,start+1300),
        sourceVersion:doc.sourceVersion,reviewedAt:doc.reviewedAt};
    }).filter(x=>x.score>0)
    .sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))
    .slice(0,Math.max(0,Math.min(4,limit)));
}
