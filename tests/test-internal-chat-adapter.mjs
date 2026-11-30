import assert from "node:assert/strict";
import http from "node:http";
import { createInternalChatAdapter } from "../src/server/internal-chat-adapter.js";

const seen=[];
const server=http.createServer(async(req,res)=>{
  assert.equal(req.url,"/v1/chat/completions");
  assert.equal(req.headers.authorization,"Bearer local-test-key");
  let body="";for await(const chunk of req)body+=chunk;
  const payload=JSON.parse(body);
  seen.push(payload);
  res.setHeader("Content-Type","application/json");
  res.end(JSON.stringify({id:"chatcmpl-local",model:"local-model-v1",
    choices:[{finish_reason:"stop",message:{role:"assistant",content:'{"reply":"Test fra intern KI","source_ids":[]}'}}],
    usage:{prompt_tokens:12,completion_tokens:7}}));
});
await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
try{
  const {port}=server.address();
  const adapter=createInternalChatAdapter({
    baseURL:`http://127.0.0.1:${port}/v1`,
    model:"local-model-v1",apiKey:"local-test-key"
  });
  const response=await adapter.responses.create({
    instructions:"Svar tydelig på norsk",
    input:[{role:"user",content:[{type:"input_text",text:"En syntetisk prøvesak"}]}],
    text:{format:{type:"json_schema",strict:true,name:"test",schema:{
      type:"object",properties:{reply:{type:"string"},source_ids:{type:"array",items:{type:"string"}}},
      required:["reply","source_ids"],additionalProperties:false
    }}},
    tools:[{type:"web_search"}]
  });
  assert.equal(JSON.parse(response.output_text).reply,"Test fra intern KI");
  assert.equal(response.usage.input_tokens,12);
  assert.equal(response.usage.output_tokens,7);
  assert.equal(response.output[0].type,"message");
  assert.equal(seen.length,1);
  assert.equal(seen[0].model,"local-model-v1");
  assert.equal(seen[0].response_format.type,"json_schema");
  assert.ok(!("tools" in seen[0]),"No cloud web tools in internal request");
  assert.match(seen[0].messages[0].content,/norsk/);
  assert.match(seen[0].messages[1].content,/syntetisk/);
  console.log("Isolated internal Chat Completions adapter: OK");
} finally{
  await new Promise((ok,fail)=>server.close(error=>error?fail(error):ok()));
}
