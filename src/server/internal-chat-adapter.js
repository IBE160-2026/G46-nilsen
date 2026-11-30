/**
 * Adapter for local inference servers exposing OpenAI Chat Completions
 * instead of Responses. No external SDK, DNS lookups, discovery or fallback.
 * Only selected, prevalidated internal base URL reaches this module.
 */
export function createInternalChatAdapter({ baseURL, model, apiKey, timeoutMs=90000 }) {
  const endpoint = baseURL.replace(/\/$/,"")+"/chat/completions";
  return {
    responses: {
      async create(params) {
        const system = typeof params.instructions === "string" ? params.instructions : "";
        const messages = [{ role:"system",content:system }];
        for(const item of params.input || []) {
          if (!["user","assistant","system","developer"].includes(item.role)) throw new Error("UNSUPPORTED_INTERNAL_INPUT_ROLE");
          let parts;
          if(typeof item.content === "string") parts=item.content;
          else if(Array.isArray(item.content) && item.content.every(x=>x.type==="input_text"||x.type==="output_text")) {
            parts=item.content.map(x=>x.text||"").join("\n");
          } else throw new Error("UNSUPPORTED_INTERNAL_INPUT_CONTENT");
          messages.push({role:item.role==="developer"?"system":item.role,content:parts});
        }
        const format=params.text?.format;
        if(!format || format.type!=="json_schema" || !format.schema) throw new Error("INTERNAL_SCHEMA_REQUIRED");
        const payload={
          model, messages,
          response_format:{type:"json_schema",json_schema:{
            name:format.name||"samtalestotte_response",strict:format.strict!==false,schema:format.schema
          }}
        };
        const controller=new AbortController();
        const timer=setTimeout(()=>controller.abort(),timeoutMs);
        try{
          const headers={"Content-Type":"application/json"};
          if(apiKey) headers.Authorization="Bearer "+apiKey;
          const reply=await fetch(endpoint,{
            method:"POST",headers,body:JSON.stringify(payload),signal:controller.signal,redirect:"error"
          });
          if(!reply.ok){
            const error=new Error("INTERNAL_AI_HTTP_"+reply.status);
            error.status=reply.status;
            throw error;
          }
          const bytes=await reply.text();
          if(bytes.length>2_000_000) throw new Error("INTERNAL_AI_RESPONSE_TOO_LARGE");
          let parsed;
          try{parsed=JSON.parse(bytes)}catch{throw new Error("INTERNAL_AI_INVALID_JSON_ENVELOPE")}
          const choice=parsed?.choices?.[0];
          if(!choice || choice.finish_reason==="length") throw new Error("INTERNAL_AI_RESPONSE_INCOMPLETE");
          const output=choice.message?.content;
          if(typeof output!=="string" || output.length>1_000_000) throw new Error("INTERNAL_AI_INVALID_TEXT");
          try{JSON.parse(output)}catch{throw new Error("INTERNAL_AI_SCHEMA_OUTPUT_NOT_JSON")}
          return {
            output_text:output,
            output:[{type:"message",status:"completed",content:[{type:"output_text",text:output}]}],
            usage:{input_tokens:Number(parsed.usage?.prompt_tokens)||0,
              output_tokens:Number(parsed.usage?.completion_tokens)||0},
            model:parsed.model||model
          };
        }finally{clearTimeout(timer)}
      }
    }
  };
}
