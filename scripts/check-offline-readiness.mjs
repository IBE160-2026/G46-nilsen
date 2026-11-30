#!/usr/bin/env node
// Offline readiness audit is intentionally read-only and never calls a network.
import "dotenv/config";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {collectSourceInventory} from "../src/server/source-mirror-inventory.js";
import {loadApprovedSourcePackage} from "../src/server/approved-source-package.js";
import {validateInternalEndpoint} from "../src/server/internal-endpoints.js";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const catalog=collectSourceInventory(path.join(root,"data"));
const blockers=[];
const mode=process.env.INTERNAL_NETWORK_MODE==="1";
if(!mode)blockers.push("INTERNAL_NETWORK_MODE is not enabled");
const endpointOptions={allowedHosts:process.env.INTERNAL_ALLOWED_HOSTS||"",
  allowHttp:process.env.INTERNAL_ALLOW_HTTP==="1"};
for(const key of ["INTERNAL_AI_BASE_URL","SUPABASE_URL"]){
  try{validateInternalEndpoint(process.env[key],endpointOptions)}
  catch(error){blockers.push(key+": "+error.message)}
}
if(!process.env.INTERNAL_AI_MODEL) blockers.push("INTERNAL_AI_MODEL missing");
if(!process.env.SUPABASE_PUBLISHABLE_KEY||!process.env.SUPABASE_SECRET_KEY)
  blockers.push("Internal Supabase Auth/PostgREST credentials not configured");
let documents=new Map();
try{
  documents=loadApprovedSourcePackage(process.env.INTERNAL_SOURCE_PACKAGE_DIR||"",catalog.map(x=>x.id));
}catch(error){blockers.push("Approved source package invalid: "+error.message)}
const missing=catalog.filter(x=>!documents.has(x.id)).map(x=>x.id);
if(missing.length)blockers.push(missing.length+" sources lack reviewed, hash-verified local text");
const report={
  readyForTechnicalAirGapAcceptance: blockers.length===0,
  sourceRegistryCount:catalog.length,approvedLocalSourceCount:documents.size,
  sourcesMissingApproval:missing,blockers,
  limits:["No actual LLM/DB health check or egress isolation test performed",
    "No subject matter or legal validity certification",
    "No production security accreditation"]
};
console.log(JSON.stringify(report,null,2));
if(blockers.length) process.exitCode=2;
