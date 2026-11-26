const { test, describe, before, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const {
  assertCanDeactivate,
  assertCanChangeRole,
  sanitizeUserUpdates,
  sanitizeAdminUser,
} = require("../src/utils/user-guards");

const User = require("../src/models/user.model");
const Setting = require("../src/models/setting.model");

process.env.JWT_SECRET = process.env.JWT_SECRET || "echo-egypt-test-jwt-secret-key-32chars!";
process.env.JWT_EXPIRES_IN = "1d";

describe("User Guards Pure Unit Tests", () => {
  const adminActor = { _id: "admin-1", role: "admin", isActive: true };
  const adminTarget = { _id: "admin-2", role: "admin", isActive: true };
  const userTarget = { _id: "user-1", role: "user", isActive: true };

  test("Deactivation requires reason between 5 and 300 characters", async () => {
    // Missing reason
    await assert.rejects(
      () =>
        assertCanDeactivate({
          actor: adminActor,
          target: userTarget,
          reason: "",
          countActiveAdmins: () => 2,
        }),
      (err) => err.statusCode === 400 && err.code === "REASON_REQUIRED"
    );

    // 4 characters
    await assert.rejects(
      () =>
        assertCanDeactivate({
          actor: adminActor,
          target: userTarget,
          reason: "four",
          countActiveAdmins: () => 2,
        }),
      (err) => err.statusCode === 400 && err.code === "REASON_REQUIRED"
    );

    // 5 characters (valid)
    const valid5 = await assertCanDeactivate({
      actor: adminActor,
      target: userTarget,
      reason: "valid",
      countActiveAdmins: () => 2,
    });
    assert.equal(valid5, true);

    // 300 characters (valid)
    const valid300 = await assertCanDeactivate({
      actor: adminActor,
      target: userTarget,
      reason: "a".repeat(300),
      countActiveAdmins: () => 2,
    });
    assert.equal(valid300, true);

    // 301 characters (invalid)
    await assert.rejects(
      () =>
        assertCanDeactivate({
          actor: adminActor,
          target: userTarget,
          reason: "a".repeat(301),
          countActiveAdmins: () => 2,
        }),
      (err) => err.statusCode === 400 && err.code === "REASON_REQUIRED"
    );
  });

  test("Admin cannot deactivate themselves via admin route (SELF_DEACTIVATION)", async () => {
    await assert.rejects(
      () =>
        assertCanDeactivate({
          actor: adminActor,
          target: { _id: "admin-1", role: "admin", isActive: true },
          reason: "Valid reason for deactivation",
          countActiveAdmins: () => 2,
          isSelfDeactivation: false,
        }),
      (err) => err.statusCode === 400 && err.code === "SELF_DEACTIVATION"
    );
  });

  test("Last active admin cannot be deactivated, demoted, or deleted (LAST_ADMIN 409)", async () => {
    // Cannot deactivate last active admin
    await assert.rejects(
      () =>
        assertCanDeactivate({
          actor: adminActor,
          target: adminTarget,
          reason: "Suspicious behavior detected",
          countActiveAdmins: () => 1,
        }),
      (err) => err.statusCode === 409 && err.code === "LAST_ADMIN"
    );

    // Cannot demote last active admin
    await assert.rejects(
      () =>
        assertCanChangeRole({
          actor: adminActor,
          target: adminTarget,
          newRole: "reports_manager",
          countActiveAdmins: () => 1,
        }),
      (err) => err.statusCode === 409 && err.code === "LAST_ADMIN"
    );

    // Last admin cannot self-deactivate via delete-me
    await assert.rejects(
      () =>
        assertCanDeactivate({
          actor: adminActor,
          target: adminActor,
          reason: "Self-deactivated",
          countActiveAdmins: () => 1,
          isSelfDeactivation: true,
        }),
      (err) => err.statusCode === 409 && err.code === "LAST_ADMIN"
    );
  });

  test("When 2 active admins exist, one can deactivate or demote the other", async () => {
    // Can deactivate
    const deactOk = await assertCanDeactivate({
      actor: adminActor,
      target: adminTarget,
      reason: "Standard administrative deactivation",
      countActiveAdmins: () => 2,
    });
    assert.equal(deactOk, true);

    // Can demote
    const roleOk = await assertCanChangeRole({
      actor: adminActor,
      target: adminTarget,
      newRole: "user",
      countActiveAdmins: () => 2,
    });
    assert.equal(roleOk, true);

    // Admin can self-deactivate if another active admin exists
    const selfOk = await assertCanDeactivate({
      actor: adminActor,
      target: adminActor,
      reason: "Self-deactivated",
      countActiveAdmins: () => 2,
      isSelfDeactivation: true,
    });
    assert.equal(selfOk, true);
  });

  test("Admin cannot change their own role (SELF_ROLE_CHANGE)", async () => {
    await assert.rejects(
      () =>
        assertCanChangeRole({
          actor: adminActor,
          target: adminActor,
          newRole: "reports_manager",
          countActiveAdmins: () => 2,
        }),
      (err) => err.statusCode === 400 && err.code === "SELF_ROLE_CHANGE"
    );
  });

  test("Role change rejects invalid roles", async () => {
    await assert.rejects(
      () =>
        assertCanChangeRole({
          actor: adminActor,
          target: userTarget,
          newRole: "super_admin",
          countActiveAdmins: () => 2,
        }),
      (err) => err.statusCode === 400 && err.code === "INVALID_ROLE"
    );
  });

  test("Target not found throws 404", async () => {
    await assert.rejects(
      () =>
        assertCanDeactivate({
          actor: adminActor,
          target: null,
          reason: "Valid reason",
          countActiveAdmins: () => 2,
        }),
      (err) => err.statusCode === 404
    );

    await assert.rejects(
      () =>
        assertCanChangeRole({
          actor: adminActor,
          target: null,
          newRole: "admin",
          countActiveAdmins: () => 2,
        }),
      (err) => err.statusCode === 404
    );
  });
});

describe("Pure Sanitizers & Whitelist Tests", () => {
  test("sanitizeUserUpdates excludes role, password, deactivatedBy, and isActive", () => {
    const maliciousPayload = {
      name: "Updated Name",
      role: "admin",
      password: "new-secret-password",
      deactivatedBy: "malicious-admin-id",
      deactivatedAt: new Date(),
      deactivationReason: "hacked",
      isActive: false,
      bio: "Slow voyager bio",
    };

    const sanitized = sanitizeUserUpdates(maliciousPayload);

    assert.equal(sanitized.name, "Updated Name");
    assert.equal(sanitized.bio, "Slow voyager bio");
    assert.equal(sanitized.role, undefined);
    assert.equal(sanitized.password, undefined);
    assert.equal(sanitized.deactivatedBy, undefined);
    assert.equal(sanitized.deactivatedAt, undefined);
    assert.equal(sanitized.deactivationReason, undefined);
    assert.equal(sanitized.isActive, undefined);
  });

  test("sanitizeAdminUser strips sensitive password and googleId", () => {
    const rawUser = {
      _id: "user-123",
      name: "Test User",
      email: "test@example.com",
      role: "user",
      password: "$2b$12$hashedpasswordhash",
      googleId: "google-oauth-id-123",
      __v: 0,
      lastLoginAt: new Date(),
    };

    const safeUser = sanitizeAdminUser(rawUser);

    assert.equal(safeUser.name, "Test User");
    assert.equal(safeUser.password, undefined);
    assert.equal(safeUser.googleId, undefined);
    assert.equal(safeUser.__v, undefined);
    assert.ok(safeUser.lastLoginAt);
  });
});

describe("Route-Guard Security Matrix (HTTP live server without database)", () => {
  let server;
  let baseUrl;
  let originalFindById;
  let origSettingGetSettings;

  const mockUsers = {
    "admin-user-id": {
      _id: "admin-user-id",
      id: "admin-user-id",
      name: "Admin User",
      role: "admin",
      isActive: true,
    },
    "manager-user-id": {
      _id: "manager-user-id",
      id: "manager-user-id",
      name: "Trust & Safety Manager",
      role: "reports_manager",
      isActive: true,
    },
    "regular-user-id": {
      _id: "regular-user-id",
      id: "regular-user-id",
      name: "Normal User",
      role: "user",
      isActive: true,
    },
    "deactivated-user-id": {
      _id: "deactivated-user-id",
      id: "deactivated-user-id",
      name: "Deactivated User",
      role: "user",
      isActive: false,
    },
  };

  const adminToken = jwt.sign({ id: "admin-user-id" }, process.env.JWT_SECRET);
  const managerToken = jwt.sign({ id: "manager-user-id" }, process.env.JWT_SECRET);
  const userToken = jwt.sign({ id: "regular-user-id" }, process.env.JWT_SECRET);
  const deactivatedToken = jwt.sign({ id: "deactivated-user-id" }, process.env.JWT_SECRET);

  let origFind, origCountDocuments;

  before(async () => {
    originalFindById = User.findById;
    User.findById = function (id) {
      const user = mockUsers[String(id)];
      const queryObj = {
        select: function () {
          return queryObj;
        },
        populate: function () {
          return queryObj;
        },
        then: function (resolve, reject) {
          return Promise.resolve(user || null).then(resolve, reject);
        },
      };
      return queryObj;
    };

    origFind = User.find;
    User.find = function () {
      const queryObj = {
        select: () => queryObj,
        populate: () => queryObj,
        sort: () => queryObj,
        skip: () => queryObj,
        limit: () => Promise.resolve([]),
      };
      return queryObj;
    };

    origCountDocuments = User.countDocuments;
    User.countDocuments = () => Promise.resolve(1);

    origSettingGetSettings = Setting.getSettings;
    Setting.getSettings = () =>
      Promise.resolve({
        platform: {
          maintenanceMode: {
            enabled: false,
          },
        },
      });

    const app = require("../src/app");
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const port = server.address().port;
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    User.findById = originalFindById;
    User.find = origFind;
    User.countDocuments = origCountDocuments;
    Setting.getSettings = origSettingGetSettings;
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  async function request(path, options = {}) {
    const url = `${baseUrl}${path}`;
    const headers = { "Content-Type": "application/json", ...options.headers };
    const res = await fetch(url, {
      method: options.method || "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
    let data;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    return { status: res.status, data };
  }

  test("Deactivated user token is rejected on protected routes with 401", async () => {
    const res = await request("/api/users/me", {
      headers: { Authorization: `Bearer ${deactivatedToken}` },
    });
    assert.equal(res.status, 401);
    assert.equal(res.data?.message, "Your account has been deactivated. Please contact support.");
  });

  const targetId = new mongoose.Types.ObjectId().toString();

  const userAdminEndpoints = [
    { method: "GET", path: "/api/users" },
    { method: "GET", path: `/api/users/${targetId}/summary` },
    { method: "PATCH", path: `/api/users/${targetId}/deactivate`, body: { reason: "Security violation" } },
    { method: "PATCH", path: `/api/users/${targetId}/reactivate` },
    { method: "GET", path: `/api/users/${targetId}` },
    { method: "PATCH", path: `/api/users/${targetId}`, body: { bio: "New bio" } },
    { method: "DELETE", path: `/api/users/${targetId}` },
    { method: "PATCH", path: `/api/users/role/${targetId}`, body: { role: "reports_manager" } },
  ];

  for (const ep of userAdminEndpoints) {
    test(`${ep.method} ${ep.path} blocks anonymous requests (401)`, async () => {
      const res = await request(ep.path, { method: ep.method, body: ep.body });
      assert.equal(res.status, 401);
    });

    test(`${ep.method} ${ep.path} blocks regular users (403)`, async () => {
      const res = await request(ep.path, {
        method: ep.method,
        body: ep.body,
        headers: { Authorization: `Bearer ${userToken}` },
      });
      assert.equal(res.status, 403);
    });

    test(`${ep.method} ${ep.path} blocks reports_manager (403)`, async () => {
      const res = await request(ep.path, {
        method: ep.method,
        body: ep.body,
        headers: { Authorization: `Bearer ${managerToken}` },
      });
      assert.equal(res.status, 403);
    });

    test(`${ep.method} ${ep.path} allows admin through the route guard`, async () => {
      const res = await request(ep.path, {
        method: ep.method,
        body: ep.body,
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      // Admin passes auth/role middleware: status must NOT be 401 or 403
      assert.notEqual(res.status, 401);
      assert.notEqual(res.status, 403);
    });
  }
});
