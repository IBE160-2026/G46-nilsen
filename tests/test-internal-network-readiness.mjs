import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { validateInternalEndpoint, isInternalHost } from "../src/server/internal-endpoints.js";
import { collectSourceInventory, safeSourceFilename } from "../src/server/source-mirror-inventory.js";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
assert.equal(isInternalHost("10.20.30.40"),true);
assert.equal(isInternalHost("192.168.1.2"),true);
assert.equal(isInternalHost("172.16.1.2"),true);
assert.equal(isInternalHost("172.31.1.2"),true);
assert.equal(isInternalHost("172.32.1.2"),false);
assert.equal(isInternalHost("8.8.8.8"),false);
assert.equal(isInternalHost("api.openai.com"),false);
assert.equal(isInternalHost("model.example.corp","model.example.corp"),true);
assert.equal(validateInternalEndpoint("http://127.0.0.1:9000/v1"),"http://127.0.0.1:9000/v1");
assert.equal(validateInternalEndpoint("https://model.internal/v1"),"https://model.internal/v1");
assert.throws(()=>validateInternalEndpoint("https://api.openai.com/v1"),/PUBLIC_HOST_FORBIDDEN/);
assert.throws(()=>validateInternalEndpoint("http://10.0.0.5/v1"),/TLS_REQUIRED/);
assert.equal(validateInternalEndpoint("http://10.0.0.5/v1",{allowHttp:true}),"http://10.0.0.5/v1");
assert.throws(()=>validateInternalEndpoint("https://user:pass@model.internal/v1"),/INVALID_URL/);
assert.throws(()=>validateInternalEndpoint("https://model.internal/v1?api_key=secret"),/INVALID_URL/);

const inventory=collectSourceInventory(path.join(root,"data"));
assert.equal(inventory.length,167,"All 167 curated sources must be present in inventory");
assert.equal(new Set(inventory.map(x=>x.id)).size,167);
assert.equal(inventory.every(x=>x.url),true);
assert.equal(inventory.filter(x=>x.registry==="general").length,61);
assert.equal(inventory.filter(x=>x.registry==="occupation-legal").length,99);
assert.equal(inventory.filter(x=>x.registry==="agreement").length,7);
assert.match(safeSourceFilename("EXAMPLE","application/pdf"),/^[0-9a-f]{16}\.pdf$/);

const checklistRun=spawnSync(process.execPath,[path.join(root,"scripts","export-source-review.mjs")],{
  cwd:root,env:{...process.env},encoding:"utf8",timeout:15000});
assert.equal(checklistRun.status,0,checklistRun.stderr);
const checklistPath=path.join(root,"offline-data","source-review-checklist.csv");
const checklist=fs.readFileSync(checklistPath,"utf8");
assert.match(checklist,/source_id/);
assert.equal((checklist.match(/"NOT_REVIEWED"/g)||[]).length,167);
assert.equal((checklist.match(/"NO","NO"/g)||[]).length,167);
for(const entry of inventory) {
  assert.ok(checklist.includes('"'+entry.id+'"'),"Missing review row for "+entry.id);
}

const result=spawnSync(process.execPath,[path.join(root,"scripts","mirror-sources.mjs")],{
  cwd:root,env:{...process.env},encoding:"utf8",timeout:15000});
assert.equal(result.status,0,result.stderr);
const manifest=JSON.parse(fs.readFileSync(path.join(root,"offline-data","source-mirror-manifest.json"),"utf8"));
assert.equal(manifest.summary.total,167);
assert.equal(manifest.summary.downloaded,0);
assert.equal(manifest.summary.missing,167);
assert.equal(manifest.sources.every(x=>x.status==="not_mirrored"),true);
const protectedAttempt=spawnSync(process.execPath,[path.join(root,"scripts","mirror-sources.mjs"),"--download"],{
  cwd:root,env:{...process.env,SOURCE_MIRROR_APPROVAL_FILE:""},encoding:"utf8",timeout:15000});
assert.notEqual(protectedAttempt.status,0,"Must refuse fulltext scraping without rights approvals");
assert.match(protectedAttempt.stderr,/SOURCE_MIRROR_APPROVAL_FILE_REQUIRED/);
console.log("Internal endpoint guard + all 167 source inventory + rights review gate: OK");
