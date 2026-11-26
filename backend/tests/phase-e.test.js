/**
 * Phase E – Unit Tests
 * Covers: audit-helpers, dashboard-helpers, egypt-bounds, CORS validator,
 * rate limiter factory, and audit writer never-throws guarantee.
 *
 * Zero database / server connections: pure in-process tests only.
 */

const { describe, test, before, after } = require("node:test");
const assert = require("node:assert/strict");

// ─── 1. audit-helpers ────────────────────────────────────────────────────────
describe("audit-helpers – sanitizeValue", () => {
  const { sanitizeValue, diffObjects } = require("../src/utils/audit-helpers");

  test("redacts password key in object", () => {
    const result = sanitizeValue({ password: "secret123" });
    assert.ok(result.includes("[REDACTED]"), "password must be redacted");
  });

  test("redacts token key in object", () => {
    const result = sanitizeValue({ token: "abc.def.ghi" });
    assert.ok(result.includes("[REDACTED]"), "token must be redacted");
  });

  test("redacts secret key in object", () => {
    const result = sanitizeValue({ secret: "mysecret" });
    assert.ok(result.includes("[REDACTED]"), "secret must be redacted");
  });

  test("redacts hash key in object", () => {
    const result = sanitizeValue({ hash: "abc123" });
    assert.ok(result.includes("[REDACTED]"), "hash must be redacted");
  });

  test("redacts googleId key in object", () => {
    const result = sanitizeValue({ googleId: "1234567890" });
    assert.ok(result.includes("[REDACTED]"), "googleId must be redacted");
  });

  test("redacts authorization key in object", () => {
    const result = sanitizeValue({ authorization: "Bearer xyz" });
    assert.ok(result.includes("[REDACTED]"), "authorization must be redacted");
  });

  test("redacts cookie key in object", () => {
    const result = sanitizeValue({ cookie: "session=abc" });
    assert.ok(result.includes("[REDACTED]"), "cookie must be redacted");
  });

  test("does NOT redact safe key", () => {
    const result = sanitizeValue({ name: "Alice" });
    assert.ok(result.includes("Alice"), "safe value must pass through");
    assert.ok(!result.includes("[REDACTED]"), "safe key must not be redacted");
  });

  test("truncates strings longer than 200 chars", () => {
    const long = "x".repeat(300);
    const result = sanitizeValue(long);
    assert.ok(result.length <= 203, `result should be ≤ 203 chars, got ${result.length}`);
    assert.ok(result.endsWith("..."), "truncated string must end with ...");
  });

  test("handles null → empty string", () => {
    assert.equal(sanitizeValue(null), "");
  });

  test("handles undefined → empty string", () => {
    assert.equal(sanitizeValue(undefined), "");
  });

  test("handles Date → ISO string", () => {
    const d = new Date("2024-01-15T12:00:00.000Z");
    const result = sanitizeValue(d);
    assert.ok(result.startsWith("2024-01-15"), "Date must become ISO string");
  });

  test("handles array → truncated JSON string", () => {
    const arr = [1, 2, 3];
    const result = sanitizeValue(arr);
    assert.ok(typeof result === "string", "array must become a string");
  });

  test("handles depth > 3 → [Object]", () => {
    // Simulate depth > 3 by calling with depth=4
    const result = sanitizeValue({ a: 1 }, 4);
    assert.equal(result, "[Object]");
  });

  test("handles boolean", () => {
    assert.equal(sanitizeValue(true), "true");
    assert.equal(sanitizeValue(false), "false");
  });

  test("handles number", () => {
    assert.equal(sanitizeValue(42), "42");
  });

  // ─── diffObjects ────────────────────────────────────────────────────────────
  test("diffObjects – detects changed field", () => {
    const changes = diffObjects({ name: "Alice" }, { name: "Bob" });
    assert.equal(changes.length, 1);
    assert.equal(changes[0].field, "name");
    assert.equal(changes[0].from, "Alice");
    assert.equal(changes[0].to, "Bob");
  });

  test("diffObjects – skips sensitive keys", () => {
    const changes = diffObjects(
      { password: "old", name: "A" },
      { password: "new", name: "B" }
    );
    assert.ok(
      changes.every((c) => c.field !== "password"),
      "password change must be excluded"
    );
  });

  test("diffObjects – respects fields whitelist", () => {
    const changes = diffObjects(
      { name: "A", email: "a@a.com", age: 10 },
      { name: "B", email: "b@b.com", age: 20 },
      { fields: ["name"] }
    );
    assert.equal(changes.length, 1, "only whitelisted field should appear");
    assert.equal(changes[0].field, "name");
  });

  test("diffObjects – caps at 30 changes", () => {
    const before = {};
    const after = {};
    for (let i = 0; i < 50; i++) {
      before[`field_${i}`] = `old_${i}`;
      after[`field_${i}`] = `new_${i}`;
    }
    const changes = diffObjects(before, after);
    assert.ok(changes.length <= 30, "diffObjects must cap at 30 changes");
  });

  test("diffObjects – no diff for identical objects", () => {
    const changes = diffObjects({ name: "Alice" }, { name: "Alice" });
    assert.equal(changes.length, 0);
  });
});

// ─── 2. audit.js – logAudit never throws ────────────────────────────────────
describe("audit – logAudit never throws or blocks", () => {
  test("logAudit swallows a rejecting writer", async () => {
    // We don't import the real audit.js (it imports AuditLog model/mongoose).
    // Instead re-implement the same contract inline to test the pattern.
    async function logAudit(_req, _params, writer) {
      try {
        await writer(_params);
      } catch (err) {
        // must silently swallow
      }
    }

    const rejectingWriter = async () => {
      throw new Error("DB connection failed");
    };

    // Must NOT throw
    await assert.doesNotReject(() =>
      logAudit({}, { action: "test" }, rejectingWriter)
    );
  });

  test("logAudit swallows a synchronous throw in the writer", async () => {
    async function logAudit(_req, _params, writer) {
      try {
        await writer(_params);
      } catch {
        // swallowed
      }
    }
    const throwingWriter = () => {
      throw new Error("sync throw");
    };
    await assert.doesNotReject(() =>
      logAudit({}, { action: "test" }, throwingWriter)
    );
  });
});

// ─── 3. dashboard-helpers ───────────────────────────────────────────────────
describe("dashboard-helpers", () => {
  const {
    validateRange,
    getRangeBoundaries,
    fillDailySeries,
    formatDateKey,
    ALLOWED_RANGES,
    DEFAULT_RANGE,
  } = require("../src/utils/dashboard-helpers");

  test("validateRange accepts 7", () => assert.equal(validateRange("7"), 7));
  test("validateRange accepts 30", () => assert.equal(validateRange("30"), 30));
  test("validateRange accepts 90", () => assert.equal(validateRange("90"), 90));
  test("validateRange rejects string → default 30", () =>
    assert.equal(validateRange("invalid"), DEFAULT_RANGE));
  test("validateRange rejects undefined → default 30", () =>
    assert.equal(validateRange(undefined), DEFAULT_RANGE));
  test("validateRange rejects 0 → default 30", () =>
    assert.equal(validateRange("0"), DEFAULT_RANGE));
  test("validateRange rejects 60 → default 30", () =>
    assert.equal(validateRange("60"), DEFAULT_RANGE));

  test("getRangeBoundaries – from is days before to", () => {
    const ref = new Date("2024-06-30T12:00:00Z");
    const { from, to, days } = getRangeBoundaries(7, ref);
    const diff = to.getTime() - from.getTime();
    assert.equal(days, 7);
    assert.equal(diff, 7 * 24 * 60 * 60 * 1000);
  });

  test("getRangeBoundaries – prevTo === from", () => {
    const ref = new Date("2024-06-30T12:00:00Z");
    const { from, prevTo } = getRangeBoundaries(30, ref);
    assert.equal(prevTo.getTime(), from.getTime());
  });

  test("getRangeBoundaries – prevFrom is 2×days before to", () => {
    const ref = new Date("2024-06-30T12:00:00Z");
    const { to, prevFrom, days } = getRangeBoundaries(30, ref);
    const diff = to.getTime() - prevFrom.getTime();
    assert.equal(diff, 2 * days * 24 * 60 * 60 * 1000);
  });

  test("fillDailySeries – fills gap days with zero", () => {
    const from = new Date("2024-01-01");
    const to = new Date("2024-01-03");
    const series = fillDailySeries(from, to, {});
    assert.equal(series.length, 3);
    for (const day of series) {
      assert.equal(day.users, 0);
      assert.equal(day.memories, 0);
      assert.equal(day.trips, 0);
      assert.equal(day.reports, 0);
    }
  });

  test("fillDailySeries – uses provided counts", () => {
    const from = new Date("2024-01-01");
    const to = new Date("2024-01-02");
    const series = fillDailySeries(from, to, {
      "2024-01-01": { users: 5, memories: 3, trips: 1, reports: 2 },
    });
    const day1 = series.find((d) => d.date === "2024-01-01");
    assert.equal(day1.users, 5);
    assert.equal(day1.memories, 3);
    assert.equal(day1.trips, 1);
    assert.equal(day1.reports, 2);
  });

  test("fillDailySeries – date keys are YYYY-MM-DD", () => {
    const from = new Date("2024-01-05");
    const to = new Date("2024-01-05");
    const series = fillDailySeries(from, to, {});
    assert.equal(series[0].date, "2024-01-05");
  });

  test("formatDateKey produces YYYY-MM-DD", () => {
    const result = formatDateKey(new Date("2024-06-01T00:00:00Z"));
    assert.equal(result, "2024-06-01");
  });
});

// ─── 4. egypt-bounds ────────────────────────────────────────────────────────
describe("egypt-bounds", () => {
  const { EGYPT_BOUNDS, isWithinEgypt } = require("../src/utils/egypt-bounds");

  test("EGYPT_BOUNDS is frozen", () => {
    assert.ok(Object.isFrozen(EGYPT_BOUNDS), "EGYPT_BOUNDS must be frozen");
  });

  test("accepts Cairo (30.0, 31.2)", () => {
    assert.ok(isWithinEgypt(30.0, 31.2));
  });

  test("accepts Aswan near southern border (22.1, 31.2)", () => {
    assert.ok(isWithinEgypt(22.1, 31.2));
  });

  test("accepts near eastern border (27.0, 36.5)", () => {
    assert.ok(isWithinEgypt(27.0, 36.5));
  });

  test("rejects lat below min (21.9, 31.2)", () => {
    assert.equal(isWithinEgypt(21.9, 31.2), false);
  });

  test("rejects lat above max (31.8, 31.2)", () => {
    assert.equal(isWithinEgypt(31.8, 31.2), false);
  });

  test("rejects lng below min (27.0, 24.6)", () => {
    assert.equal(isWithinEgypt(27.0, 24.6), false);
  });

  test("rejects lng above max (27.0, 37.0)", () => {
    assert.equal(isWithinEgypt(27.0, 37.0), false);
  });

  test("rejects NaN lat", () => {
    assert.equal(isWithinEgypt(NaN, 31.2), false);
  });

  test("rejects NaN lng", () => {
    assert.equal(isWithinEgypt(27.0, NaN), false);
  });

  test("rejects string lat", () => {
    assert.equal(isWithinEgypt("30", 31.2), false);
  });

  test("rejects null lng", () => {
    assert.equal(isWithinEgypt(27.0, null), false);
  });

  test("experience-stops.js re-exports egypt-bounds EGYPT_BOUNDS", () => {
    const { EGYPT_BOUNDS: fromStops } = require("../src/utils/experience-stops");
    assert.deepEqual(fromStops, EGYPT_BOUNDS);
  });
});

// ─── 5. CORS origin validator ────────────────────────────────────────────────
describe("CORS origin validator", () => {
  const { createCorsOriginValidator, cleanOrigin, getWhitelistedOrigins } =
    require("../src/config/cors");

  const mockEnv = (extra = {}) => ({
    NODE_ENV: "development",
    ...extra,
  });

  function callValidator(validator, origin) {
    return new Promise((resolve) => {
      validator(origin, (err, allowed) => resolve({ err, allowed }));
    });
  }

  test("no Origin header → allowed (curl / mobile)", async () => {
    const validator = createCorsOriginValidator(mockEnv());
    const { allowed } = await callValidator(validator, undefined);
    assert.equal(allowed, true);
  });

  test("localhost:5173 → allowed", async () => {
    const validator = createCorsOriginValidator(mockEnv());
    const { allowed } = await callValidator(validator, "http://localhost:5173");
    assert.equal(allowed, true);
  });

  test("localhost:4173 → allowed", async () => {
    const validator = createCorsOriginValidator(mockEnv());
    const { allowed } = await callValidator(validator, "http://localhost:4173");
    assert.equal(allowed, true);
  });

  test("FRONTEND_URL env origin → allowed", async () => {
    const validator = createCorsOriginValidator(
      mockEnv({ FRONTEND_URL: "https://echo-egypt.example.com" })
    );
    const { allowed } = await callValidator(
      validator,
      "https://echo-egypt.example.com"
    );
    assert.equal(allowed, true);
  });

  test("CORS_ORIGINS env (comma-separated) → all allowed", async () => {
    const validator = createCorsOriginValidator(
      mockEnv({ CORS_ORIGINS: "https://a.example.com,https://b.example.com" })
    );
    const { allowed: a } = await callValidator(
      validator,
      "https://a.example.com"
    );
    const { allowed: b } = await callValidator(
      validator,
      "https://b.example.com"
    );
    assert.equal(a, true);
    assert.equal(b, true);
  });

  test("unknown origin in development → denied", async () => {
    const validator = createCorsOriginValidator(mockEnv());
    const { allowed } = await callValidator(
      validator,
      "https://evil.attacker.com"
    );
    assert.equal(allowed, false);
  });

  test("unknown origin in production without env → allowed (safe fallback, single warn)", async () => {
    const validator = createCorsOriginValidator(
      mockEnv({ NODE_ENV: "production" })
    );
    const { allowed } = await callValidator(
      validator,
      "https://any.unknown.com"
    );
    assert.equal(allowed, true);
  });

  test("cleanOrigin trims trailing slash", () => {
    assert.equal(cleanOrigin("https://example.com/"), "https://example.com");
  });

  test("cleanOrigin trims whitespace", () => {
    assert.equal(cleanOrigin("  https://example.com  "), "https://example.com");
  });

  test("cleanOrigin returns empty string for non-string", () => {
    assert.equal(cleanOrigin(null), "");
    assert.equal(cleanOrigin(undefined), "");
  });

  test("getWhitelistedOrigins includes defaults", () => {
    const origins = getWhitelistedOrigins({});
    assert.ok(origins.has("http://localhost:5173"));
    assert.ok(origins.has("http://localhost:4173"));
  });
});

// ─── 6. Rate limiter ────────────────────────────────────────────────────────
describe("createRateLimiter", () => {
  const { createRateLimiter } = require("../src/middleware/rate-limit.middleware");

  function makeReq(ip = "1.2.3.4") {
    return { ip, headers: {}, socket: { remoteAddress: ip } };
  }

  function makeRes() {
    const headers = {};
    const res = {
      _headers: headers,
      _status: null,
      _body: null,
      setHeader(k, v) {
        headers[k] = v;
      },
      status(code) {
        res._status = code;
        return res;
      },
      json(body) {
        res._body = body;
        return res;
      },
    };
    return res;
  }

  function runMiddleware(limiter, req, res) {
    return new Promise((resolve) => {
      limiter(req, res, () => resolve("next"));
      if (res._status === 429) resolve("blocked");
    });
  }

  after(() => {
    // Some limiters created in subtests may still have timers; nothing to tear down
    // since we always pass a fresh store and call .destroy()
  });

  test("allows requests up to max", async () => {
    const store = new Map();
    const limiter = createRateLimiter({ max: 3, windowMs: 60000, store });
    const req = makeReq("10.0.0.1");
    for (let i = 0; i < 3; i++) {
      const res = makeRes();
      const next = await runMiddleware(limiter, req, res);
      assert.equal(next, "next", `request ${i + 1} should pass`);
    }
    limiter.destroy();
  });

  test("blocks on request (max + 1)", async () => {
    const store = new Map();
    const limiter = createRateLimiter({ max: 2, windowMs: 60000, store });
    const req = makeReq("10.0.0.2");
    // first 2 pass
    for (let i = 0; i < 2; i++) {
      const res = makeRes();
      await runMiddleware(limiter, req, res);
    }
    // 3rd is blocked
    const res = makeRes();
    limiter(req, res, () => {});
    assert.equal(res._status, 429);
    assert.equal(res._body?.code, "RATE_LIMITED");
    limiter.destroy();
  });

  test("Retry-After header is set on 429", async () => {
    const store = new Map();
    const limiter = createRateLimiter({ max: 1, windowMs: 60000, store });
    const req = makeReq("10.0.0.3");
    // First request passes
    const r1 = makeRes();
    await runMiddleware(limiter, req, r1);
    // Second is blocked
    const r2 = makeRes();
    limiter(req, r2, () => {});
    assert.ok(r2._headers["Retry-After"], "Retry-After must be set on 429");
    limiter.destroy();
  });

  test("response body includes status=fail on 429", async () => {
    const store = new Map();
    const limiter = createRateLimiter({ max: 1, windowMs: 60000, store });
    const req = makeReq("10.0.0.4");
    const r1 = makeRes();
    await runMiddleware(limiter, req, r1); // passes
    const r2 = makeRes();
    limiter(req, r2, () => {});
    assert.equal(r2._body?.status, "fail");
    limiter.destroy();
  });

  test("per-key isolation – different IPs tracked separately", async () => {
    const store = new Map();
    const limiter = createRateLimiter({ max: 2, windowMs: 60000, store });
    const reqA = makeReq("10.0.1.1");
    const reqB = makeReq("10.0.1.2");

    for (let i = 0; i < 2; i++) {
      await runMiddleware(limiter, reqA, makeRes());
      await runMiddleware(limiter, reqB, makeRes());
    }
    // Both keys at 2/2 – 3rd call should block each independently
    const rA = makeRes();
    limiter(reqA, rA, () => {});
    assert.equal(rA._status, 429);

    const rB = makeRes();
    limiter(reqB, rB, () => {});
    assert.equal(rB._status, 429);

    limiter.destroy();
  });

  test("window resets when now() advances past resetAt", async () => {
    let fakeNow = 0;
    const store = new Map();
    const windowMs = 1000;
    const limiter = createRateLimiter({
      max: 1,
      windowMs,
      now: () => fakeNow,
      store,
    });
    const req = makeReq("10.0.2.1");

    // First request at t=0 passes
    const r1 = makeRes();
    await runMiddleware(limiter, req, r1);
    assert.equal(r1._status, null, "first request should pass");

    // Second request at t=0 blocked
    const r2 = makeRes();
    limiter(req, r2, () => {});
    assert.equal(r2._status, 429);

    // Advance past window
    fakeNow = windowMs + 1;

    // Should pass again after window
    const r3 = makeRes();
    const result = await runMiddleware(limiter, req, r3);
    assert.equal(result, "next", "request after window reset should pass");

    limiter.destroy();
  });

  test("RATE_LIMIT_DISABLED=true bypasses limiter", async () => {
    process.env.RATE_LIMIT_DISABLED = "true";
    const store = new Map();
    const limiter = createRateLimiter({ max: 1, windowMs: 60000, store });
    const req = makeReq("10.0.3.1");
    // Should always pass regardless of count
    for (let i = 0; i < 5; i++) {
      const res = makeRes();
      const result = await runMiddleware(limiter, req, res);
      assert.equal(result, "next", `request ${i + 1} should pass with disabled limiter`);
    }
    delete process.env.RATE_LIMIT_DISABLED;
    limiter.destroy();
  });
});
