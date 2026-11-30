import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const temp=fs.mkdtempSync(path.join(os.tmpdir(),"samtalestotte-preflight-"));
try {
  const envFile=path.join(temp,"internal.env");
  fs.writeFileSync(envFile,[
    "INTERNAL_NETWORK_MODE=1",
    "INTERNAL_AI_BASE_URL=https://ai.internal/v1",
    "INTERNAL_AI_MODEL=mock-local-model",
    "SUPABASE_URL=https://supabase.internal",
    "SUPABASE_PUBLISHABLE_KEY=dummy-publishable-test",
    "SUPABASE_SECRET_KEY=dummy-secret-test"
  ].join("\n")+"\n");
  const env={...process.env,DOTENV_CONFIG_PATH:envFile};
  for(const name of ["INTERNAL_NETWORK_MODE","INTERNAL_AI_BASE_URL","INTERNAL_AI_MODEL",
      "SUPABASE_URL","SUPABASE_PUBLISHABLE_KEY","SUPABASE_SECRET_KEY",
      "INTERNAL_SOURCE_PACKAGE_DIR","INTERNAL_ALLOWED_HOSTS","INTERNAL_ALLOW_HTTP"]){
    delete env[name];
  }
  const result=spawnSync(process.execPath,[path.join(root,"scripts/check-offline-readiness.mjs")],{
    cwd:root,env,encoding:"utf8",timeout:15000});
  assert.equal(result.status,2,result.stderr||result.stdout);
  const report=JSON.parse(result.stdout);
  assert.equal(report.readyForTechnicalAirGapAcceptance,false);
  assert.equal(report.sourceRegistryCount,167);
  assert.equal(report.approvedLocalSourceCount,0);
  assert.equal(report.sourcesMissingApproval.length,167);
  assert.equal(report.blockers.length,1,JSON.stringify(report.blockers));
  assert.match(report.blockers[0],/167 sources lack reviewed/);
  assert.ok(!result.stdout.includes("dummy-secret-test"),"Preflight must not leak configured credentials");
  console.log("Offline preflight reads .env, refuses missing source package and redacts secrets: OK");
}finally {fs.rmSync(temp,{recursive:true,force:true});}
