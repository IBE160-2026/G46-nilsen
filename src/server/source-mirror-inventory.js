import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export function collectSourceInventory(dataRoot) {
  const read = name => JSON.parse(fs.readFileSync(path.join(dataRoot, name), "utf8"));
  const general = read("SOURCEBANK.json").sources || [];
  const sector = read("OCCUPATION-LEGAL-SOURCES.json").sources || [];
  const agreements = (read("AGREEMENT-SOURCE-MAP.json").agreementAreas || [])
    .flatMap(area => (area.curatedSources || []).map(source => ({ ...source, agreementArea:area.id })));
  const list = [
    ...general.map(s => ({ ...s, registry:"general" })),
    ...sector.map(s => ({ ...s, registry:"occupation-legal" })),
    ...agreements.map(s => ({ ...s, registry:"agreement" }))
  ];
  const ids = new Set();
  return list.map(source => {
    const id = String(source.id || "").trim();
    if (!/^[A-Za-z0-9_-]{2,100}$/.test(id) || ids.has(id)) throw new Error("INVALID_OR_DUPLICATE_SOURCE_ID:"+id);
    ids.add(id);
    return {
      id, registry:source.registry, title:String(source.title||""),
      url:String(source.url||""), authority:String(source.authority||source.author||""),
      lastVerified:source.lastVerified||source.last_verified||null,
      timeSensitive:source.timeSensitive??source.time_sensitive??null,
      agreementArea:source.agreementArea||null
    };
  });
}

export function safeSourceFilename(id, contentType) {
  const digest = crypto.createHash("sha256").update(id).digest("hex").slice(0,16);
  const suffix = contentType === "application/pdf" ? ".pdf" :
    contentType.startsWith("text/html") ? ".html" : ".txt";
  return digest+suffix;
}
