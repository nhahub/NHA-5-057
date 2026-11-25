const { describe, test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const {
  createMaintenanceGuard,
  invalidateMaintenanceCache,
} = require("../src/middleware/maintenance.middleware");
const {
  validateMaintenanceSettings,
  computeRetryAfter,
  isAlwaysPassRoute,
  DEFAULT_MAINTENANCE_MESSAGE,
} = require("../src/utils/maintenance-helpers");

const TEST_SECRET = "test-jwt-secret-for-unit-tests-12345";
process.env.JWT_SECRET = TEST_SECRET;

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    set(key, value) {
      res.headers[key.toLowerCase()] = value;
      return res;
    },
    status(code) {
      res.statusCode = code;
      return res;
    },
    json(payload) {
      res.body = payload;
      return res;
    },
  };
  return res;
}

describe("Maintenance Pure Helper Functions & Validation Logic", () => {
  test("validateMaintenanceSettings auto-adds 'admin' and removes duplicates", () => {
    const input = {
      allowedRoles: ["reports_manager"],
    };
    const res = validateMaintenanceSettings(input, { enabled: false });
    assert.ok(res.allowedRoles.includes("admin"));
    assert.ok(res.allowedRoles.includes("reports_manager"));
    assert.equal(res.allowedRoles.length, 2);
  });

  test("validateMaintenanceSettings rejects invalid roles with 400", () => {
    assert.throws(
      () => validateMaintenanceSettings({ allowedRoles: ["tourist"] }, {}),
      (err) => err.statusCode === 400 && err.message.includes("Invalid maintenance allowed role")
    );
  });

  test("validateMaintenanceSettings enforces message max length (500)", () => {
    const longMsg = "a".repeat(501);
    assert.throws(
      () => validateMaintenanceSettings({ message: longMsg }, {}),
      (err) => err.statusCode === 400 && err.message.includes("500")
    );

    const validMsg = "Scheduled database optimization";
    const res = validateMaintenanceSettings({ message: validMsg }, {});
    assert.equal(res.message, validMsg);

    // Empty trimmed message reverts to default
    const emptyRes = validateMaintenanceSettings({ message: "   " }, {});
    assert.equal(emptyRes.message, DEFAULT_MAINTENANCE_MESSAGE);
  });

  test("validateMaintenanceSettings handles estimatedEndAt date parsing", () => {
    // Valid ISO date
    const futureDate = new Date(Date.now() + 3600000).toISOString();
    const res = validateMaintenanceSettings({ estimatedEndAt: futureDate }, {});
    assert.ok(res.estimatedEndAt instanceof Date);

    // Null or empty string clears date
    const cleared = validateMaintenanceSettings({ estimatedEndAt: null }, { estimatedEndAt: new Date() });
    assert.equal(cleared.estimatedEndAt, null);

    const clearedEmpty = validateMaintenanceSettings({ estimatedEndAt: "" }, { estimatedEndAt: new Date() });
    assert.equal(clearedEmpty.estimatedEndAt, null);

    // Invalid date throws 400
    assert.throws(
      () => validateMaintenanceSettings({ estimatedEndAt: "not-a-real-date" }, {}),
      (err) => err.statusCode === 400 && err.message.includes("valid ISO date")
    );
  });

  test("validateMaintenanceSettings manages enabledAt/enabledBy state flips", () => {
    const actorId = "65a1b2c3d4e5f67890123456";

    // Flip false -> true
    const turnedOn = validateMaintenanceSettings({ enabled: true }, { enabled: false }, actorId);
    assert.equal(turnedOn.enabled, true);
    assert.ok(turnedOn.enabledAt instanceof Date);
    assert.equal(turnedOn.enabledBy, actorId);

    // Stay true
    const stayedOn = validateMaintenanceSettings({ enabled: true }, turnedOn, "different-actor");
    assert.equal(stayedOn.enabled, true);
    assert.equal(stayedOn.enabledAt, turnedOn.enabledAt);
    assert.equal(stayedOn.enabledBy, actorId); // preserves original activator

    // Flip true -> false
    const turnedOff = validateMaintenanceSettings({ enabled: false }, turnedOn, actorId);
    assert.equal(turnedOff.enabled, false);
    assert.equal(turnedOff.enabledAt, null);
    assert.equal(turnedOff.enabledBy, null);
  });

  test("computeRetryAfter calculates correct seconds from future end time or falls back to 300", () => {
    const fixedNow = 1700000000000;
    const nowFn = () => fixedNow;

    // 120 seconds in future
    const futureEnd = new Date(fixedNow + 120000);
    assert.equal(computeRetryAfter(futureEnd, nowFn), 120);

    // Past date -> fallback to 300
    const pastEnd = new Date(fixedNow - 5000);
    assert.equal(computeRetryAfter(pastEnd, nowFn), 300);

    // Null -> fallback to 300
    assert.equal(computeRetryAfter(null, nowFn), 300);
  });

  test("isAlwaysPassRoute correctly identifies exempt routes", () => {
    assert.equal(isAlwaysPassRoute("OPTIONS", "/api/experiences"), true);
    assert.equal(isAlwaysPassRoute("GET", "/api/settings/public"), true);
    assert.equal(isAlwaysPassRoute("GET", "/settings/public"), true);
    assert.equal(isAlwaysPassRoute("POST", "/api/auth/login"), true);
    assert.equal(isAlwaysPassRoute("POST", "/api/auth/google"), true);
    assert.equal(isAlwaysPassRoute("GET", "/api/auth/google"), true);
    assert.equal(isAlwaysPassRoute("GET", "/api/auth/google/callback"), true);
    assert.equal(isAlwaysPassRoute("POST", "/api/auth/exchange-code"), true);
    assert.equal(isAlwaysPassRoute("GET", "/api/auth/me"), true);
    assert.equal(isAlwaysPassRoute("POST", "/api/auth/logout"), true);

    // Signup must be BLOCKED
    assert.equal(isAlwaysPassRoute("POST", "/api/auth/signup"), false);
    // Public catalog & other endpoints must be BLOCKED
    assert.equal(isAlwaysPassRoute("GET", "/api/experiences"), false);
    assert.equal(isAlwaysPassRoute("GET", "/api/memories"), false);
    assert.equal(isAlwaysPassRoute("POST", "/api/reports"), false);
  });
});

describe("Maintenance Guard Middleware (Injected fakes without database)", () => {
  const usersDb = {
    "admin-id": { role: "admin", isActive: true },
    "manager-id": { role: "reports_manager", isActive: true },
    "user-id": { role: "user", isActive: true },
    "deactivated-admin-id": { role: "admin", isActive: false },
  };

  const adminToken = jwt.sign({ id: "admin-id" }, TEST_SECRET);
  const managerToken = jwt.sign({ id: "manager-id" }, TEST_SECRET);
  const userToken = jwt.sign({ id: "user-id" }, TEST_SECRET);
  const deactivatedAdminToken = jwt.sign({ id: "deactivated-admin-id" }, TEST_SECRET);
  const invalidToken = "not.a.valid.jwt.token";

  const getStaffRoleFake = async (id) => {
    const u = usersDb[id];
    if (!u || u.isActive === false) return null;
    return u.role;
  };

  test("Disabled maintenance mode immediately calls next()", async () => {
    const guard = createMaintenanceGuard({
      getSettings: async () => ({ platform: { maintenanceMode: { enabled: false } } }),
      getStaffRole: getStaffRoleFake,
    });

    const req = { method: "GET", originalUrl: "/api/experiences", headers: {} };
    const res = createMockRes();
    let nextCalled = false;

    await guard(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(res.statusCode, 200);
  });

  test("Enabled maintenance mode blocks anonymous request with 503 MAINTENANCE_MODE and Retry-After", async () => {
    const fixedNow = 1700000000000;
    const futureEnd = new Date(fixedNow + 60000).toISOString();

    const guard = createMaintenanceGuard({
      getSettings: async () => ({
        platform: {
          maintenanceMode: {
            enabled: true,
            message: "Platform upgrade in progress",
            allowedRoles: ["admin"],
            estimatedEndAt: futureEnd,
          },
        },
      }),
      getStaffRole: getStaffRoleFake,
      now: () => fixedNow,
    });

    const req = { method: "GET", originalUrl: "/api/experiences", headers: {} };
    const res = createMockRes();
    let nextCalled = false;

    await guard(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 503);
    assert.equal(res.headers["retry-after"], "60");
    assert.equal(res.body?.code, "MAINTENANCE_MODE");
    assert.equal(res.body?.message, "Platform upgrade in progress");
    assert.equal(res.body?.estimatedEndAt, futureEnd);
  });

  test("Always-pass routes pass freely while POST /api/auth/signup is blocked", async () => {
    const guard = createMaintenanceGuard({
      getSettings: async () => ({
        platform: { maintenanceMode: { enabled: true, allowedRoles: ["admin"] } },
      }),
      getStaffRole: getStaffRoleFake,
    });

    const exemptRoutes = [
      { method: "GET", originalUrl: "/api/settings/public" },
      { method: "POST", originalUrl: "/api/auth/login" },
      { method: "POST", originalUrl: "/api/auth/google" },
      { method: "GET", originalUrl: "/api/auth/google" },
      { method: "GET", originalUrl: "/api/auth/google/callback" },
      { method: "POST", originalUrl: "/api/auth/exchange-code" },
      { method: "GET", originalUrl: "/api/auth/me" },
      { method: "POST", originalUrl: "/api/auth/logout" },
    ];

    for (const route of exemptRoutes) {
      let nextCalled = false;
      const req = { method: route.method, originalUrl: route.originalUrl, headers: {} };
      const res = createMockRes();
      await guard(req, res, () => {
        nextCalled = true;
      });
      assert.equal(nextCalled, true, `${route.method} ${route.originalUrl} should pass`);
    }

    // POST /api/auth/signup must be blocked with 503
    let signupNext = false;
    const reqSignup = { method: "POST", originalUrl: "/api/auth/signup", headers: {} };
    const resSignup = createMockRes();
    await guard(reqSignup, resSignup, () => {
      signupNext = true;
    });
    assert.equal(signupNext, false);
    assert.equal(resSignup.statusCode, 503);
  });

  test("OPTIONS preflight requests pass unconditionally", async () => {
    const guard = createMaintenanceGuard({
      getSettings: async () => ({
        platform: { maintenanceMode: { enabled: true, allowedRoles: ["admin"] } },
      }),
      getStaffRole: getStaffRoleFake,
    });

    let nextCalled = false;
    const req = { method: "OPTIONS", originalUrl: "/api/experiences", headers: {} };
    const res = createMockRes();
    await guard(req, res, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);
  });

  test("Admin token passes even if allowedRoles is empty or does not list admin", async () => {
    const guard = createMaintenanceGuard({
      getSettings: async () => ({
        platform: { maintenanceMode: { enabled: true, allowedRoles: [] } },
      }),
      getStaffRole: getStaffRoleFake,
    });

    let nextCalled = false;
    const req = {
      method: "GET",
      originalUrl: "/api/experiences",
      headers: { authorization: `Bearer ${adminToken}` },
    };
    const res = createMockRes();
    await guard(req, res, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);
  });

  test("reports_manager is blocked by default and passes when in allowedRoles", async () => {
    // 1. Default (allowedRoles: ['admin']): reports_manager blocked
    const guardDefault = createMaintenanceGuard({
      getSettings: async () => ({
        platform: { maintenanceMode: { enabled: true, allowedRoles: ["admin"] } },
      }),
      getStaffRole: getStaffRoleFake,
    });

    let defaultNext = false;
    const req1 = {
      method: "GET",
      originalUrl: "/api/reports",
      headers: { authorization: `Bearer ${managerToken}` },
    };
    const res1 = createMockRes();
    await guardDefault(req1, res1, () => {
      defaultNext = true;
    });
    assert.equal(defaultNext, false);
    assert.equal(res1.statusCode, 503);

    // 2. Allowed (allowedRoles: ['admin', 'reports_manager']): reports_manager passes
    const guardAllowed = createMaintenanceGuard({
      getSettings: async () => ({
        platform: {
          maintenanceMode: {
            enabled: true,
            allowedRoles: ["admin", "reports_manager"],
          },
        },
      }),
      getStaffRole: getStaffRoleFake,
    });

    let allowedNext = false;
    const req2 = {
      method: "GET",
      originalUrl: "/api/reports",
      headers: { authorization: `Bearer ${managerToken}` },
    };
    const res2 = createMockRes();
    await guardAllowed(req2, res2, () => {
      allowedNext = true;
    });
    assert.equal(allowedNext, true);
  });

  test("Regular users (role: 'user') and deactivated admins are blocked with 503", async () => {
    const guard = createMaintenanceGuard({
      getSettings: async () => ({
        platform: {
          maintenanceMode: {
            enabled: true,
            allowedRoles: ["admin", "reports_manager"],
          },
        },
      }),
      getStaffRole: getStaffRoleFake,
    });

    // Regular user
    let userNext = false;
    const reqUser = {
      method: "GET",
      originalUrl: "/api/experiences",
      headers: { authorization: `Bearer ${userToken}` },
    };
    const resUser = createMockRes();
    await guard(reqUser, resUser, () => {
      userNext = true;
    });
    assert.equal(userNext, false);
    assert.equal(resUser.statusCode, 503);

    // Deactivated admin
    let deactNext = false;
    const reqDeact = {
      method: "GET",
      originalUrl: "/api/experiences",
      headers: { authorization: `Bearer ${deactivatedAdminToken}` },
    };
    const resDeact = createMockRes();
    await guard(reqDeact, resDeact, () => {
      deactNext = true;
    });
    assert.equal(deactNext, false);
    assert.equal(resDeact.statusCode, 503);
  });

  test("Invalid or expired token returns 503 MAINTENANCE_MODE (not 401)", async () => {
    const guard = createMaintenanceGuard({
      getSettings: async () => ({
        platform: { maintenanceMode: { enabled: true, allowedRoles: ["admin"] } },
      }),
      getStaffRole: getStaffRoleFake,
    });

    let nextCalled = false;
    const req = {
      method: "GET",
      originalUrl: "/api/experiences",
      headers: { authorization: `Bearer ${invalidToken}` },
    };
    const res = createMockRes();
    await guard(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 503);
    assert.equal(res.body?.code, "MAINTENANCE_MODE");
  });

  test("Settings read failure FAILS OPEN (next() called) and logs throttled warning", async () => {
    const warnings = [];
    const mockLogger = {
      warn: (msg) => warnings.push(msg),
    };

    let clock = 100000;
    const guard = createMaintenanceGuard({
      getSettings: async () => {
        throw new Error("Mongo connection drop");
      },
      getStaffRole: getStaffRoleFake,
      now: () => clock,
      logger: mockLogger,
    });

    // Request 1: fails open and logs warning
    let next1 = false;
    const req1 = { method: "GET", originalUrl: "/api/experiences", headers: {} };
    const res1 = createMockRes();
    await guard(req1, res1, () => {
      next1 = true;
    });
    assert.equal(next1, true);
    assert.equal(warnings.length, 1);

    // Request 2 (10 seconds later): fails open but DOES NOT log another warning (throttled to 60s)
    clock += 10000;
    let next2 = false;
    const req2 = { method: "GET", originalUrl: "/api/experiences", headers: {} };
    const res2 = createMockRes();
    await guard(req2, res2, () => {
      next2 = true;
    });
    assert.equal(next2, true);
    assert.equal(warnings.length, 1);

    // Request 3 (70 seconds later): logs second warning
    clock += 70000;
    let next3 = false;
    const req3 = { method: "GET", originalUrl: "/api/experiences", headers: {} };
    const res3 = createMockRes();
    await guard(req3, res3, () => {
      next3 = true;
    });
    assert.equal(next3, true);
    assert.equal(warnings.length, 2);
  });

  test("Cache TTL is honored and invalidateMaintenanceCache forces fresh read", async () => {
    let readCount = 0;
    let clock = 100000;
    let currentEnabled = true;

    const guard = createMaintenanceGuard({
      getSettings: async () => {
        readCount += 1;
        return { platform: { maintenanceMode: { enabled: currentEnabled } } };
      },
      getStaffRole: getStaffRoleFake,
      now: () => clock,
      ttlMs: 5000,
    });

    const req = { method: "GET", originalUrl: "/api/experiences", headers: {} };

    // Read 1
    await guard(req, createMockRes(), () => {});
    assert.equal(readCount, 1);

    // Within TTL (3s later) -> reads from cache
    clock += 3000;
    await guard(req, createMockRes(), () => {});
    assert.equal(readCount, 1);

    // After TTL (6s later) -> reads fresh
    clock += 3000;
    await guard(req, createMockRes(), () => {});
    assert.equal(readCount, 2);

    // Explicit cache invalidation -> forces immediate read
    invalidateMaintenanceCache();
    await guard(req, createMockRes(), () => {});
    assert.equal(readCount, 3);
  });
});
