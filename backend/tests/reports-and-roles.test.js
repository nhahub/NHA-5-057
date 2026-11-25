const { test, describe, before, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const {
  isStaffRole,
  buildReportCode,
  validateResolutionAction,
  sanitizeReportForRole,
  validatePlaceCoordinates,
} = require("../src/utils/report-helpers");

const User = require("../src/models/user.model");
const Report = require("../src/models/report.model");

// Configure environment for test tokens
process.env.JWT_SECRET = process.env.JWT_SECRET || "echo-egypt-test-jwt-secret-key-32chars!";
process.env.JWT_EXPIRES_IN = "1d";

describe("Report Helpers & Pure Logic", () => {
  test("isStaffRole correctly identifies staff roles", () => {
    assert.equal(isStaffRole("admin"), true);
    assert.equal(isStaffRole("reports_manager"), true);
    assert.equal(isStaffRole("user"), false);
    assert.equal(isStaffRole("tourist"), false);
    assert.equal(isStaffRole(undefined), false);
  });

  test("buildReportCode formats standard uppercase report code", () => {
    assert.equal(buildReportCode("65a1b2c3d4e5f67890abcdef"), "REP-ABCDEF");
    assert.equal(buildReportCode("123456"), "REP-123456");
    assert.equal(buildReportCode(""), "");
  });

  test("validateResolutionAction enforces permissions", () => {
    // Admin can perform all valid actions
    assert.equal(validateResolutionAction("content_hidden", "admin", "memory"), true);
    assert.equal(validateResolutionAction("content_deleted", "admin", "memory"), true);
    assert.equal(validateResolutionAction("user_warned", "admin", "user"), true);
    assert.equal(validateResolutionAction("none", "admin", "experience"), true);

    // reports_manager can ONLY perform content moderation on memories
    assert.equal(validateResolutionAction("content_hidden", "reports_manager", "memory"), true);
    assert.equal(validateResolutionAction("content_restored", "reports_manager", "memory"), true);
    assert.equal(validateResolutionAction("none", "reports_manager", "memory"), true);

    // reports_manager cannot delete content or sanction users
    assert.throws(
      () => validateResolutionAction("content_deleted", "reports_manager", "memory"),
      (err) => err.statusCode === 403 && err.code === "ACTION_REQUIRES_ADMIN"
    );
    assert.throws(
      () => validateResolutionAction("user_warned", "reports_manager", "user"),
      (err) => err.statusCode === 403 && err.code === "ACTION_REQUIRES_ADMIN"
    );
    assert.throws(
      () => validateResolutionAction("content_hidden", "reports_manager", "experience"),
      (err) => err.statusCode === 403 && err.code === "ACTION_REQUIRES_ADMIN"
    );

    // Invalid action throws 400
    assert.throws(
      () => validateResolutionAction("non_existent_action", "admin", "memory"),
      (err) => err.statusCode === 400
    );
  });

  test("sanitizeReportForRole strips reporter email for reports_manager (data minimization)", () => {
    const rawReport = {
      _id: new mongoose.Types.ObjectId("65a1b2c3d4e5f67890123456"),
      targetType: "memory",
      status: "pending",
      reporter: {
        _id: "user123",
        name: "Test Voyager",
        email: "confidential@echoegypt.com",
        image: "https://example.com/avatar.jpg",
      },
    };

    const sanitizedForManager = sanitizeReportForRole(rawReport, "reports_manager");
    assert.equal(sanitizedForManager.reportCode, "REP-123456");
    assert.equal(sanitizedForManager.reporter.name, "Test Voyager");
    assert.equal(sanitizedForManager.reporter.email, undefined);

    const sanitizedForAdmin = sanitizeReportForRole(rawReport, "admin");
    assert.equal(sanitizedForAdmin.reportCode, "REP-123456");
    assert.equal(sanitizedForAdmin.reporter.email, "confidential@echoegypt.com");
  });

  test("validatePlaceCoordinates validates inside Egypt and rejects outside", () => {
    assert.deepEqual(validatePlaceCoordinates({ lat: 29.9792, lng: 31.1342 }), { lat: 29.9792, lng: 31.1342 });
    assert.equal(validatePlaceCoordinates(null), undefined);
    assert.throws(
      () => validatePlaceCoordinates({ lat: 45.0, lng: 10.0 }),
      (err) => err.statusCode === 400 && err.message.includes("outside Egypt bounds")
    );
  });
});

describe("Model Schema In-Memory Validations", () => {
  test("User model accepts reports_manager role and rejects arbitrary roles", async () => {
    const userManager = new User({
      name: "T&S Officer",
      email: "trust@echoegypt.com",
      password: "password1234",
      role: "reports_manager",
    });
    await userManager.validate();
    assert.equal(userManager.role, "reports_manager");

    const userInvalid = new User({
      name: "Hacker",
      email: "hacker@echoegypt.com",
      password: "password1234",
      role: "super_superuser",
    });
    await assert.rejects(
      async () => userInvalid.validate(),
      (err) => !!(err.errors && err.errors["role"])
    );
  });

  test("Report model validates place report without requiring targetId or targetModel", async () => {
    const placeReport = new Report({
      reporter: new mongoose.Types.ObjectId(),
      targetType: "place",
      place: {
        name: "Abu Simbel Visitor Rest Area",
        coordinates: { lat: 22.3372, lng: 31.6258 },
      },
      category: "facilities",
      priority: "high",
      status: "assigned",
    });
    await placeReport.validate();
    assert.equal(placeReport.targetType, "place");
    assert.equal(placeReport.reason, "other");
    assert.equal(placeReport.targetId, undefined);
    assert.equal(placeReport.status, "assigned");
    assert.equal(placeReport.reportCode.startsWith("REP-"), true);
  });

  test("Report model requires targetId and reason for standard memory report", async () => {
    const memoryReport = new Report({
      reporter: new mongoose.Types.ObjectId(),
      targetType: "memory",
      // missing targetId and reason
    });
    await assert.rejects(
      async () => memoryReport.validate(),
      (err) => !!(err.errors && err.errors["targetId"] && err.errors["reason"])
    );
  });
});

describe("Route-Guard Security Matrix (HTTP live server without database)", () => {
  let server;
  let baseUrl;
  let originalFindById;

  const mockUsers = {
    "admin-user-id": {
      _id: "admin-user-id",
      id: "admin-user-id",
      name: "Super Admin",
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
      name: "Standard Tourist",
      role: "user",
      isActive: true,
    },
  };

  const adminToken = jwt.sign({ id: "admin-user-id" }, process.env.JWT_SECRET);
  const managerToken = jwt.sign({ id: "manager-user-id" }, process.env.JWT_SECRET);
  const userToken = jwt.sign({ id: "regular-user-id" }, process.env.JWT_SECRET);

  let origReportAggregate, origReportFind, origReportCount, origMemoryFindById, origSettingGetSettings;
  let origAuditLogFind, origAuditLogCount, origAuditLogDistinct;

  before(async () => {
    // Stub User.findById used by protect middleware
    originalFindById = User.findById;
    User.findById = function (id) {
      const user = mockUsers[String(id)];
      return {
        select: function () {
          return Promise.resolve(user || null);
        },
        then: function (resolve) {
          return Promise.resolve(user || null).then(resolve);
        },
      };
    };

    const Setting = require("../src/models/setting.model");
    origSettingGetSettings = Setting.getSettings;
    Setting.getSettings = () =>
      Promise.resolve({
        platform: {
          maintenanceMode: {
            enabled: false,
          },
        },
      });

    origReportAggregate = Report.aggregate;
    origReportFind = Report.find;
    origReportCount = Report.countDocuments;
    const Memory = require("../src/models/memory.model");
    origMemoryFindById = Memory.findById;

    Report.aggregate = () => Promise.resolve([]);
    Report.find = () => ({
      populate: () => ({
        populate: () => ({
          sort: () => ({
            skip: () => ({
              limit: () => ({
                lean: () => Promise.resolve([]),
              }),
            }),
          }),
        }),
      }),
    });
    Report.countDocuments = () => Promise.resolve(0);
    User.find = () => ({
      select: () => ({
        sort: () => ({
          lean: () => Promise.resolve([]),
        }),
      }),
    });
    Memory.findById = () => Promise.resolve({
      _id: "65a1b2c3d4e5f67890123456",
      moderationStatus: "pending",
      save: () => Promise.resolve(),
    });

    const AuditLog = require("../src/models/audit-log.model");
    origAuditLogFind = AuditLog.find;
    origAuditLogCount = AuditLog.countDocuments;
    origAuditLogDistinct = AuditLog.distinct;

    AuditLog.find = () => ({
      sort: () => ({
        skip: () => ({
          limit: () => ({
            populate: () => Promise.resolve([]),
          }),
        }),
      }),
    });
    AuditLog.countDocuments = () => Promise.resolve(0);
    AuditLog.distinct = () => Promise.resolve(["experience.create", "user.deactivate"]);

    // Load Express app without connecting to DB
    const app = require("../src/app");
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    User.findById = originalFindById;
    if (origReportAggregate) Report.aggregate = origReportAggregate;
    if (origReportFind) Report.find = origReportFind;
    if (origReportCount) Report.countDocuments = origReportCount;
    if (origMemoryFindById) require("../src/models/memory.model").findById = origMemoryFindById;
    if (origSettingGetSettings) require("../src/models/setting.model").getSettings = origSettingGetSettings;
    const AuditLog = require("../src/models/audit-log.model");
    if (origAuditLogFind) AuditLog.find = origAuditLogFind;
    if (origAuditLogCount) AuditLog.countDocuments = origAuditLogCount;
    if (origAuditLogDistinct) AuditLog.distinct = origAuditLogDistinct;
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  async function checkRoute(method, path, token) {
    const headers = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const res = await fetch(`${baseUrl}${path}`, { method, headers });
    return res.status;
  }

  test("Anonymous requests return 401 on protected staff endpoints", async () => {
    assert.equal(await checkRoute("GET", "/api/reports", null), 401);
    assert.equal(await checkRoute("GET", "/api/reports/stats", null), 401);
    assert.equal(await checkRoute("GET", "/api/admin/stats", null), 401);
    assert.equal(await checkRoute("GET", "/api/users", null), 401);
    assert.equal(await checkRoute("GET", "/api/experiences/admin", null), 401);
    // Phase E: audit-log endpoints require authentication
    assert.equal(await checkRoute("GET", "/api/admin/audit-logs", null), 401);
    assert.equal(await checkRoute("GET", "/api/admin/audit-logs/actions", null), 401);
  });

  test("Regular users (role: 'user') get 403 on staff and admin routes", async () => {
    assert.equal(await checkRoute("GET", "/api/reports", userToken), 403);
    assert.equal(await checkRoute("GET", "/api/reports/stats", userToken), 403);
    assert.equal(await checkRoute("GET", "/api/admin/stats", userToken), 403);
    assert.equal(await checkRoute("GET", "/api/users", userToken), 403);
    assert.equal(await checkRoute("GET", "/api/experiences/admin", userToken), 403);
    assert.equal(await checkRoute("PATCH", "/api/memories/65a1b2c3d4e5f67890123456/moderation", userToken), 403);
    // Phase E: audit-log endpoints are admin-only
    assert.equal(await checkRoute("GET", "/api/admin/audit-logs", userToken), 403);
    assert.equal(await checkRoute("GET", "/api/admin/audit-logs/actions", userToken), 403);
  });

  test("reports_manager gets 403 on strictly forbidden admin routes", async () => {
    // 1. Cannot delete reports
    assert.equal(await checkRoute("DELETE", "/api/reports/65a1b2c3d4e5f67890123456", managerToken), 403);
    // 2. Cannot access experience admin catalog or write operations
    assert.equal(await checkRoute("GET", "/api/experiences/admin", managerToken), 403);
    assert.equal(await checkRoute("POST", "/api/experiences", managerToken), 403);
    // 3. Cannot access platform settings or admin dashboard KPIs
    assert.equal(await checkRoute("GET", "/api/admin/stats", managerToken), 403);
    assert.equal(await checkRoute("GET", "/api/admin/categories", managerToken), 403);
    assert.equal(await checkRoute("GET", "/api/admin/settings", managerToken), 403);
    // 4. Cannot manage user accounts or change roles
    assert.equal(await checkRoute("GET", "/api/users", managerToken), 403);
    assert.equal(await checkRoute("PATCH", "/api/users/role/65a1b2c3d4e5f67890123456", managerToken), 403);
    assert.equal(await checkRoute("DELETE", "/api/users/65a1b2c3d4e5f67890123456", managerToken), 403);
    // 5. Cannot delete images
    assert.equal(await checkRoute("DELETE", "/api/upload", managerToken), 403);
    // 6. Cannot access audit log endpoints
    assert.equal(await checkRoute("GET", "/api/admin/audit-logs", managerToken), 403);
    assert.equal(await checkRoute("GET", "/api/admin/audit-logs/actions", managerToken), 403);
  });

  test("Admin request reaches audit log endpoints successfully", async () => {
    const logsStatus = await checkRoute("GET", "/api/admin/audit-logs", adminToken);
    assert.equal(logsStatus, 200);

    const actionsStatus = await checkRoute("GET", "/api/admin/audit-logs/actions", adminToken);
    assert.equal(actionsStatus, 200);
  });

  test("reports_manager is ALLOWED (not 401 and not 403) on permitted routes", async () => {
    // Reports operations
    const reportsStatsStatus = await checkRoute("GET", "/api/reports/stats", managerToken);
    assert.notEqual(reportsStatsStatus, 401);
    assert.notEqual(reportsStatsStatus, 403);

    const reportsAssigneesStatus = await checkRoute("GET", "/api/reports/assignees", managerToken);
    assert.notEqual(reportsAssigneesStatus, 401);
    assert.notEqual(reportsAssigneesStatus, 403);

    const reportsListStatus = await checkRoute("GET", "/api/reports", managerToken);
    assert.notEqual(reportsListStatus, 401);
    assert.notEqual(reportsListStatus, 403);

    // Memory moderation operations
    const memoryModStatus = await checkRoute("PATCH", "/api/memories/65a1b2c3d4e5f67890123456/moderation", managerToken);
    assert.notEqual(memoryModStatus, 401);
    assert.notEqual(memoryModStatus, 403);

    const memoryRestoreStatus = await checkRoute("PATCH", "/api/memories/65a1b2c3d4e5f67890123456/restore", managerToken);
    assert.notEqual(memoryRestoreStatus, 401);
    assert.notEqual(memoryRestoreStatus, 403);
  });
});
