import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const env={
  ...process.env,NODE_ENV:"test",TEST_AUTH_BYPASS:"1",
  PORT:"32969", APP_BASE_URL:"http://127.0.0.1:32969",
  SUPABASE_URL:"http://127.0.0.1:9", SUPABASE_PUBLISHABLE_KEY:"test-public",
  SUPABASE_SECRET_KEY:"test-private", INTERNAL_NETWORK_MODE:"1",
  INTERNAL_AI_BASE_URL:"http://127.0.0.1:9876/v1", INTERNAL_AI_MODEL:"local-model-v1",
  OPENAI_API_KEY:"pretend-public-key",OPENROUTER_API_KEY:"pretend-public-key"
};
async function checkServer(customEnv,callback) {
  const child=spawn(process.execPath,[path.join(root,"server.js")],{cwd:root,env:customEnv,stdio:["ignore","pipe","pipe"]});
  let stderr="";child.stderr.on("data",x=>{stderr+=String(x).slice(-3000);});
  try{await callback(child,()=>stderr);}
  finally {child.kill("SIGTERM");}
}
await checkServer(env,async(child,error)=>{
  let ready=false;
  for(let i=0;i<60;i++){
    if(child.exitCode!==null)break;
    try {
      const r=await fetch("http://127.0.0.1:32969/api/status",{signal:AbortSignal.timeout(1000)});
      if(r.status===200) {
        const j=await r.json();
        assert.equal(j.aiConfigured,true);
        assert.equal(j.model,"internal/local","Public provider must not override internal-only mode");
        ready=true;break;
      }
    } catch {}
    await new Promise(ok=>setTimeout(ok,100));
  }
  assert.ok(ready,"Internal provider status not ready: "+error());
});
await checkServer({...env,PORT:"32970",INTERNAL_AI_BASE_URL:"https://api.openai.com/v1"},async(child,error)=>{
  await new Promise(ok=>setTimeout(ok,500));
  assert.notEqual(child.exitCode,null,"Public endpoint must fail to start");
  assert.match(error(),/INTERNAL_ENDPOINT_PUBLIC_HOST_FORBIDDEN/);
});
console.log("Internal-only provider configured; public egress fails closed: OK");
