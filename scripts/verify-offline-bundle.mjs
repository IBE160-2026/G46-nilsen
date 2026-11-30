#!/usr/bin/env node
import path from "node:path";
import {fileURLToPath} from "node:url";
import {verifyOfflineBundle} from "../src/server/offline-bundle.js";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const result=verifyOfflineBundle(root);
console.log(JSON.stringify({verified:true,...result},null,2));
