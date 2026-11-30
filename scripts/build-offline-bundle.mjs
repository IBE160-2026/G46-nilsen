#!/usr/bin/env node
import path from "node:path";
import {fileURLToPath} from "node:url";
import {buildOfflineBundle} from "../src/server/offline-bundle.js";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const args=process.argv.slice(2);
if(args.length!==2||args[0]!=="--out")throw new Error("Usage: npm run offline:bundle -- --out /absolute/path/new-bundle-directory");
const out=path.resolve(args[1]);
const result=buildOfflineBundle(root,out);
console.log(JSON.stringify({bundle:out,...result},null,2));
