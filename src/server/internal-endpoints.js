import net from "node:net";

/** Fail closed: a closed-network deployment must not point to public APIs. */
export function isInternalHost(hostname, additionalHosts = "") {
  const host = String(hostname || "").toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  const approved = String(additionalHosts).split(",").map(h => h.trim().toLowerCase()).filter(Boolean);
  if (approved.includes(host)) return true;
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".internal") || host.endsWith(".local")) return true;
  const family = net.isIP(host);
  if (family === 4) {
    const parts = host.split(".").map(Number);
    return parts[0] === 10 || parts[0] === 127 ||
      (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
      (parts[0] === 192 && parts[1] === 168);
  }
  if (family === 6) return host === "::1" || /^(fc|fd|fe8|fe9|fea|feb)/i.test(host);
  return false;
}

export function validateInternalEndpoint(raw, options = {}) {
  const value = String(raw || "").trim();
  if (!value) throw new Error("INTERNAL_ENDPOINT_MISSING");
  let url;
  try { url = new URL(value); } catch { throw new Error("INTERNAL_ENDPOINT_INVALID_URL"); }
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.hash || url.search) {
    throw new Error("INTERNAL_ENDPOINT_INVALID_URL");
  }
  if (!isInternalHost(url.hostname, options.allowedHosts)) {
    throw new Error("INTERNAL_ENDPOINT_PUBLIC_HOST_FORBIDDEN");
  }
  const loopback = ["localhost", "127.0.0.1", "::1"].includes(url.hostname.replace(/^\[|\]$/g, ""));
  if (url.protocol === "http:" && !loopback && options.allowHttp !== true) {
    throw new Error("INTERNAL_ENDPOINT_TLS_REQUIRED");
  }
  return url.href.replace(/\/$/, "");
}
