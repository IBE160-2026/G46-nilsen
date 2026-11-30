import crypto from "node:crypto";

// Only accepts the Map returned by loadApprovedSourcePackage.
// This index is built in memory at startup; it performs no network calls.
// Offsets are UTF-16 string offsets into the approved, hash-verified text.
const tokenize=value=>[...new Set((String(value||"").normalize("NFKC")
  .toLocaleLowerCase("nb-NO").match(/[\p{L}\p{N}]{3,}/gu)||[]))].slice(0,48);
const digest=text=>crypto.createHash("sha256").update(text,"utf8").digest("hex");
function splitPassages(text,maxChars=1100){
  if(!Number.isSafeInteger(maxChars)||maxChars<200||maxChars>4000)
    throw new Error("OFFLINE_INDEX_INVALID_CHUNK_SIZE");
  const chunks=[];
  // Preserve exact byte-for-byte text and offsets: never fabricate a paragraph.
  // Adjacent chunks can overlap only at a paragraph boundary, not mid-sentence.
  let cursor=0;
  while(cursor<text.length){
    const boundary=Math.min(cursor+maxChars,text.length);
    let end=boundary;
    if(boundary<text.length){
      const newline=text.lastIndexOf("\n",boundary);
      const period=text.lastIndexOf(". ",boundary);
      const split=Math.max(newline,period);
      if(split>cursor+Math.floor(maxChars/2))end=split+(split===period?1:0);
    }
    if(end<=cursor)end=boundary;
    const segment=text.slice(cursor,end);
    if(segment.trim()){
      chunks.push({start:cursor,end,text:segment,terms:new Set(tokenize(segment))});
    }
    cursor=end;
  }
  return chunks;
}
export function buildApprovedLocalIndex(approvedDocuments,{chunkSize=1100}={}){
  if(!(approvedDocuments instanceof Map))throw new Error("OFFLINE_INDEX_INVALID_DOCUMENTS");
  const passages=[];
  for(const [id,doc] of approvedDocuments){
    if(id!==doc?.id || typeof doc.text!=="string" || !doc.text.trim() ||
      (!/^[a-f0-9]{64}$/.test(doc.sha256||"") || digest(doc.text)!==doc.sha256))
      throw new Error("OFFLINE_INDEX_INVALID_DOCUMENT:"+id);
    const chunks=splitPassages(doc.text,chunkSize);
    chunks.forEach((part,index)=>passages.push({
      id,passageId:id+":"+String(index+1).padStart(4,"0"),
      start:part.start,end:part.end,text:part.text,terms:part.terms,
      sourceSha256:doc.sha256,sourceVersion:doc.sourceVersion,
      reviewedAt:doc.reviewedAt,passageSha256:digest(part.text)
    }));
  }
  return {passages,documentCount:approvedDocuments.size,passageCount:passages.length};
}
export function searchApprovedLocalIndex(index,candidateIds,query,{limit=4}={}){
  if(!index||!Array.isArray(index.passages))throw new Error("OFFLINE_INDEX_INVALID");
  const allowed=new Set(candidateIds||[]);
  const words=tokenize(query).slice(0,48);
  if(!words.length||!allowed.size)return [];
  const cap=Math.max(0,Math.min(10,Number.isInteger(limit)?limit:4));
  return index.passages.filter(p=>allowed.has(p.id)).map(p=>{
    const score=words.reduce((n,t)=>n+(p.terms.has(t)?1:0),0);
    return {id:p.id,passageId:p.passageId,start:p.start,end:p.end,
      excerpt:p.text,score,sourceSha256:p.sourceSha256,
      passageSha256:p.passageSha256,sourceVersion:p.sourceVersion,
      reviewedAt:p.reviewedAt};
  }).filter(p=>p.score>0)
    .sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)||a.start-b.start)
    .slice(0,cap);
}
