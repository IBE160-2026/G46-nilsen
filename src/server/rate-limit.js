import crypto from "node:crypto";

// HTTP middleware extracted unchanged from server.js. State is per limiter instance.
export function createRateLimiter({ windowMs, max, keyPrefix }) {
  const buckets = new Map();
  let lastSweep = 0;
  return (req, res, next) => {
    const now = Date.now();
    if (now - lastSweep > windowMs) {
      for (const [key, value] of buckets) if (value.resetAt <= now) buckets.delete(key);
      lastSweep = now;
    }
    const rawKey = `${keyPrefix}|${req.ip || "unknown"}`;
    const key = crypto.createHash("sha256").update(rawKey).digest("hex");
    let entry = buckets.get(key);
    if (!entry || entry.resetAt <= now) entry = { count: 0, resetAt: now + windowMs };
    entry.count += 1;
    buckets.set(key, entry);
    if (entry.count > max) {
      res.setHeader("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
      return res.status(429).json({ error: "RATE_LIMITED", message: "For mange forsøk. Vent litt og prøv igjen." });
    }
    next();
  };
}

