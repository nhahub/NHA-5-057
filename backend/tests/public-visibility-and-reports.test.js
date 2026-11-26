const { test, describe, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const express = require("express");
const http = require("node:http");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const User = require("../src/models/user.model");
const Memory = require("../src/models/memory.model");
const Report = require("../src/models/report.model");
const memoryRoutes = require("../src/routes/memory.routes");
const reportRoutes = require("../src/routes/report.routes");
const {
  buildMemoryListFilter,
  canViewMemory,
  isMemoryStaff,
} = require("../src/utils/memory-visibility");
const {
  getDisplayStatus,
  toPublicReportView,
} = require("../src/utils/report-helpers");

process.env.JWT_SECRET = process.env.JWT_SECRET || "echo-egypt-public-api-tests-secret-32chars";

const userIds = {
  admin: "65a1b2c3d4e5f67890123401",
  manager: "65a1b2c3d4e5f67890123402",
  userA: "65a1b2c3d4e5f67890123403",
  userB: "65a1b2c3d4e5f67890123404",
  disabledManager: "65a1b2c3d4e5f67890123405",
};
const hiddenMemoryId = "65a1b2c3d4e5f67890123501";
const reportId = "65a1b2c3d4e5f67890123601";

const users = Object.fromEntries(Object.entries(userIds).map(([role, id]) => [id, {
  _id: id,
  id,
  role: role === "manager" || role === "disabledManager" ? "reports_manager" : role === "admin" ? "admin" : "user",
  isActive: role !== "disabledManager",
}]));

function tokenFor(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1h" });
}

function query(value) {
  const chain = {
    select() { return chain; },
    populate() { return chain; },
    sort() { return chain; },
    skip() { return chain; },
    limit() { return chain; },
    lean() { return Promise.resolve(value); },
    then(resolve, reject) { return Promise.resolve(value).then(resolve, reject); },
  };
  return chain;
}

function createTestServer(routes) {
  const app = express();
  app.use(express.json());
  for (const [path, router] of routes) app.use(path, router);
  app.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({
      status: err.status || "error",
      message: err.message,
      ...(err.code && { code: err.code }),
    });
  });
  const server = http.createServer(app);
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => {
    resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
  }));
}

function authHeaders(id) {
  return { Authorization: `Bearer ${tokenFor(id)}` };
}

describe("Memory visibility rules", () => {
  test("staff roles and the moderation list are explicit", () => {
    assert.equal(isMemoryStaff("admin"), true);
    assert.equal(isMemoryStaff("reports_manager"), true);
    assert.equal(isMemoryStaff("user"), false);
    assert.deepEqual(buildMemoryListFilter("user"), {
      isActive: true,
      moderationStatus: { $ne: "hidden" },
    });
    assert.deepEqual(buildMemoryListFilter("admin", true), { isActive: true });
    assert.deepEqual(buildMemoryListFilter("admin", true, true), {});
  });

  test("hidden memories are invisible to users, including their owner, but visible to staff", () => {
    const hidden = { isActive: true, moderationStatus: "hidden" };
    assert.equal(canViewMemory(hidden, "user"), false);
    assert.equal(canViewMemory(hidden, "admin"), true);
    assert.equal(canViewMemory(hidden, "reports_manager"), true);
    assert.equal(canViewMemory({ ...hidden, isActive: false }, "admin"), false);
  });
});

describe("Public memory routes with optional authentication", () => {
  let server;
  let baseUrl;
  let originalUserFindById;
  let originalMemoryFind;
  let originalMemoryFindOne;
  let originalMemoryCount;
  let lastMemoryFilter;

  before(async () => {
    originalUserFindById = User.findById;
    originalMemoryFind = Memory.find;
    originalMemoryFindOne = Memory.findOne;
    originalMemoryCount = Memory.countDocuments;

    User.findById = (id) => query(users[String(id)] || null);
    Memory.find = (filter) => {
      lastMemoryFilter = filter;
      return query([]);
    };
    Memory.countDocuments = (filter) => {
      lastMemoryFilter = filter;
      return Promise.resolve(0);
    };
    Memory.findOne = (filter) => {
      const hidden = String(filter?._id) === hiddenMemoryId;
      return query(hidden ? {
        _id: hiddenMemoryId,
        isActive: true,
        moderationStatus: "hidden",
        likes: [],
        comments: [],
        save: async () => {},
        populate: async () => {},
      } : null);
    };

    ({ server, baseUrl } = await createTestServer([["/api/memories", memoryRoutes]]));
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    User.findById = originalUserFindById;
    Memory.find = originalMemoryFind;
    Memory.findOne = originalMemoryFindOne;
    Memory.countDocuments = originalMemoryCount;
  });

  test("anonymous and regular users receive the same 404 for a hidden ID", async () => {
    const anonymous = await fetch(`${baseUrl}/api/memories/${hiddenMemoryId}`);
    const regular = await fetch(`${baseUrl}/api/memories/${hiddenMemoryId}`, { headers: authHeaders(userIds.userA) });
    assert.equal(anonymous.status, 404);
    assert.equal(regular.status, 404);
    assert.equal((await anonymous.json()).message, (await regular.json()).message);
  });

  test("admin and reports_manager can read active hidden memories by ID", async () => {
    for (const id of [userIds.admin, userIds.manager]) {
      const response = await fetch(`${baseUrl}/api/memories/${hiddenMemoryId}`, { headers: authHeaders(id) });
      assert.equal(response.status, 200);
    }
  });

  test("the public list excludes hidden and inactive records even if a user asks for hidden", async () => {
    const response = await fetch(`${baseUrl}/api/memories?moderationStatus=hidden`);
    assert.equal(response.status, 200);
    assert.deepEqual(lastMemoryFilter, { isActive: true, moderationStatus: { $ne: "hidden" } });
  });

  test("public all=true remains active-only while retaining staff hidden-status filtering", async () => {
    const response = await fetch(`${baseUrl}/api/memories?all=true`, { headers: authHeaders(userIds.admin) });
    assert.equal(response.status, 200);
    assert.deepEqual(lastMemoryFilter, { isActive: true });
  });

  test("admin moderation list stays available only through its protected route", async () => {
    const anonymous = await fetch(`${baseUrl}/api/memories/admin`);
    const staff = await fetch(`${baseUrl}/api/memories/admin`, { headers: authHeaders(userIds.admin) });
    assert.equal(anonymous.status, 401);
    assert.equal(staff.status, 200);
    assert.deepEqual(lastMemoryFilter, {});
  });

  test("user memory listing excludes hidden records and retains the owner filter", async () => {
    const response = await fetch(`${baseUrl}/api/memories/user/${userIds.userA}`);
    assert.equal(response.status, 200);
    assert.deepEqual(lastMemoryFilter, {
      user: userIds.userA,
      isActive: true,
      moderationStatus: { $ne: "hidden" },
    });
  });

  test("invalid tokens and deactivated staff are treated as anonymous", async () => {
    const invalid = await fetch(`${baseUrl}/api/memories/${hiddenMemoryId}`, {
      headers: { Authorization: "Bearer invalid-token" },
    });
    const disabled = await fetch(`${baseUrl}/api/memories/${hiddenMemoryId}`, {
      headers: authHeaders(userIds.disabledManager),
    });
    assert.equal(invalid.status, 404);
    assert.equal(disabled.status, 404);
  });

  test("regular users cannot like or comment on a hidden memory", async () => {
    const headers = { ...authHeaders(userIds.userA), "Content-Type": "application/json" };
    const like = await fetch(`${baseUrl}/api/memories/${hiddenMemoryId}/like`, { method: "POST", headers });
    const comment = await fetch(`${baseUrl}/api/memories/${hiddenMemoryId}/comments`, {
      method: "POST",
      headers,
      body: JSON.stringify({ text: "A valid comment" }),
    });
    assert.equal(like.status, 404);
    assert.equal(comment.status, 404);
  });
});

describe("Public report view allowlist and status display", () => {
  test("only public fields and a redacted timeline are serialized", () => {
    const result = toPublicReportView({
      _id: reportId,
      targetType: "place",
      category: "safety",
      reason: "other",
      details: "A public report description",
      place: {
        name: "Test Gate",
        governorate: "Luxor",
        coordinates: { lat: 25.7, lng: 32.6, privateField: "x" },
        experience: "65a1b2c3d4e5f67890123701",
        stopId: "65a1b2c3d4e5f67890123702",
        internal: "no",
      },
      photo: { url: "https://example.com/p.jpg", publicId: "echo-egypt/reports/p", secret: "no" },
      status: "pending",
      publicReply: "We received your report",
      reporter: { email: "private@example.com" },
      internalNotes: [{ note: "private note" }],
      assignedTo: { email: "staff@example.com" },
      priority: "urgent",
      resolutionNotes: "private resolution",
      resolutionAction: "content_hidden",
      resolvedBy: "staff-id",
      statusHistory: [{
        status: "pending",
        changedAt: "2026-01-01T00:00:00.000Z",
        changedBy: "staff-id",
        note: "private status note",
      }],
    });
    const serialized = JSON.stringify(result);
    const forbidden = ["internalNotes", "assignedTo", "resolutionNotes", "resolutionAction", "changedBy", "resolvedBy", "email", "private note", "private status note"];
    for (const value of forbidden) assert.equal(serialized.includes(value), false, `${value} leaked`);
    assert.equal(result.reportCode, "REP-123601");
    assert.equal(result.displayStatus, "Received");
    assert.equal(result.description, "A public report description");
    assert.equal(result.place.governorate, "Luxor");
    assert.deepEqual(Object.keys(result.timeline[0]).sort(), ["changedAt", "displayStatus", "status"]);
    assert.equal(getDisplayStatus("pending"), "Received");
  });
});

describe("Reporter-only report tracking routes", () => {
  let server;
  let baseUrl;
  let originalUserFindById;
  let originalReportFind;
  let originalReportFindOne;
  let originalReportCount;
  let lastReportFilter;

  before(async () => {
    originalUserFindById = User.findById;
    originalReportFind = Report.find;
    originalReportFindOne = Report.findOne;
    originalReportCount = Report.countDocuments;
    User.findById = (id) => query(users[String(id)] || null);
    Report.find = (filter) => {
      lastReportFilter = filter;
      return query([{
        _id: reportId,
        reporter: filter.reporter,
        targetType: "place",
        category: "safety",
        details: "A public description",
        status: "pending",
        internalNotes: [{ note: "staff only" }],
        assignedTo: "staff-only",
        statusHistory: [{ status: "pending", changedBy: "staff", note: "private" }],
      }]);
    };
    Report.findOne = (filter) => {
      lastReportFilter = filter;
      const found = String(filter.reporter) === userIds.userA;
      return query(found ? {
        _id: reportId,
        targetType: "memory",
        reason: "other",
        details: "My report",
        status: "pending",
        statusHistory: [],
      } : null);
    };
    Report.countDocuments = (filter) => {
      lastReportFilter = filter;
      return Promise.resolve(1);
    };
    ({ server, baseUrl } = await createTestServer([["/api/reports", reportRoutes]]));
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    User.findById = originalUserFindById;
    Report.find = originalReportFind;
    Report.findOne = originalReportFindOne;
    Report.countDocuments = originalReportCount;
  });

  test("anonymous users cannot access the report tracking list", async () => {
    const response = await fetch(`${baseUrl}/api/reports/my-reports`);
    assert.equal(response.status, 401);
  });

  test("the user gets a paginated list filtered by their reporter ID and not captured by /:id", async () => {
    const response = await fetch(`${baseUrl}/api/reports/my-reports?page=1&limit=100`, {
      headers: authHeaders(userIds.userA),
    });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(lastReportFilter.reporter, userIds.userA);
    assert.equal(body.data.reports[0].description, "A public description");
    assert.equal(body.limit, 50);
    assert.equal(body.results, 1);
    const serialized = JSON.stringify(body);
    assert.equal(serialized.includes("staff only"), false);
    assert.equal(serialized.includes("staff-only"), false);
    assert.equal(serialized.includes("changedBy"), false);
  });

  test("a report owned by another user is indistinguishable from missing", async () => {
    const response = await fetch(`${baseUrl}/api/reports/my-reports/${reportId}`, {
      headers: authHeaders(userIds.userB),
    });
    assert.equal(response.status, 404);
    assert.equal(lastReportFilter._id, reportId);
    assert.equal(lastReportFilter.reporter, userIds.userB);
  });

  test("the owner can read their own detail and status values are validated", async () => {
    const own = await fetch(`${baseUrl}/api/reports/my-reports/${reportId}`, {
      headers: authHeaders(userIds.userA),
    });
    assert.equal(own.status, 200);
    assert.equal((await own.json()).data.report.displayStatus, "Received");
    const invalid = await fetch(`${baseUrl}/api/reports/my-reports?status=not-a-status`, {
      headers: authHeaders(userIds.userA),
    });
    assert.equal(invalid.status, 400);
  });

  test("normal users remain blocked from staff report routes", async () => {
    for (const path of ["/stats", "/assignees", "/"]) {
      const response = await fetch(`${baseUrl}/api/reports${path}`, { headers: authHeaders(userIds.userA) });
      assert.equal(response.status, 403, path);
    }
  });
});

test("place.governorate is optional, trimmed, and limited to 80 characters", async () => {
  const valid = new Report({
    reporter: new mongoose.Types.ObjectId(),
    targetType: "place",
    place: { name: "Temple entrance", governorate: "  Luxor  " },
    category: "safety",
  });
  await valid.validate();
  assert.equal(valid.place.governorate, "Luxor");

  const invalid = new Report({
    reporter: new mongoose.Types.ObjectId(),
    targetType: "place",
    place: { name: "Temple entrance", governorate: "x".repeat(81) },
    category: "safety",
  });
  await assert.rejects(() => invalid.validate(), (err) => Boolean(err.errors?.["place.governorate"]));
});

test("admin upload deletion sends slash-containing publicId as a query parameter", () => {
  const servicePath = path.join(__dirname, "../../frontend/src/services/admin.service.js");
  const serviceSource = fs.readFileSync(servicePath, "utf8");
  assert.match(serviceSource, /remove:\s*\(publicId\)\s*=>\s*api\.delete\('\/upload',\s*\{\s*params:\s*\{\s*publicId\s*\}\s*\}\)/);
});
