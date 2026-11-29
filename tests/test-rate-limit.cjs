const assert = require("node:assert/strict");

async function main() {
  const { createRateLimiter } = await import("../src/server/rate-limit.js");
  const limiter = createRateLimiter({ windowMs: 60_000, max: 2, keyPrefix: "test" });
  const exercise = ip => {
    const headers = {};
    let nextCount = 0;
    let statusCode;
    let payload;
    const req = { ip };
    const res = {
      setHeader(name, value) { headers[name] = value; },
      status(code) { statusCode = code; return this; },
      json(body) { payload = body; return this; }
    };
    limiter(req, res, () => { nextCount += 1; });
    return { headers, nextCount, statusCode, payload };
  };

  assert.equal(exercise("192.0.2.1").nextCount, 1, "First request must pass");
  assert.equal(exercise("192.0.2.1").nextCount, 1, "Second request must pass");
  const blocked = exercise("192.0.2.1");
  assert.equal(blocked.nextCount, 0, "Blocked request must not call next");
  assert.equal(blocked.statusCode, 429, "Limit must return HTTP 429");
  assert.equal(blocked.payload.error, "RATE_LIMITED", "Stable error contract");
  assert.ok(Number(blocked.headers["Retry-After"]) > 0, "Positive Retry-After header");
  assert.equal(exercise("192.0.2.2").nextCount, 1, "Separate IP receives independent quota");
  assert.equal(exercise("192.0.2.2").nextCount, 1);
  assert.equal(exercise("192.0.2.2").statusCode, 429);
  console.log("Rate limiter: shared behavior preserved, per-IP isolation and 429: OK");
}

main().catch(error => { console.error(error); process.exitCode = 1; });
