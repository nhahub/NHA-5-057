require("dotenv").config();
const mongoose = require("mongoose");
const http = require("http");
const app = require("./src/app");
const User = require("./src/models/user.model");
const Experience = require("./src/models/experience.model");
const Memory = require("./src/models/memory.model");
const Setting = require("./src/models/setting.model");
const Report = require("./src/models/report.model");

const green = (t) => `\x1b[32m${t}\x1b[0m`;
const red = (t) => `\x1b[31m${t}\x1b[0m`;
const blue = (t) => `\x1b[34m${t}\x1b[0m`;
const bold = (t) => `\x1b[1m${t}\x1b[0m`;

let passed = 0;
let failed = 0;

function assert(cond, name, detail = "") {
  if (cond) {
    console.log(`  ${green("✔ PASS:")} ${name}`);
    passed++;
  } else {
    console.error(`  ${red("✖ FAIL:")} ${name} ${detail ? `(${detail})` : ""}`);
    failed++;
  }
}

async function run() {
  console.log(bold("\n======================================================="));
  console.log(bold("   ECHO EGYPT ADMIN & MODERATION TEST SUITE"));
  console.log(bold("=======================================================\n"));

  const dbUri = process.env.MONGODB_URI || process.env.DATABASE_URL || process.env.MONGO_URI;
  if (!dbUri) throw new Error("Database URI is not configured");
  await mongoose.connect(dbUri);
  console.log(blue("📦 Connected to MongoDB successfully."));

  const server = app.listen(0);
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api`;
  console.log(blue(`🌐 Test Server running on port ${port}\n`));

  async function api(path, method = "GET", body = null, token = null) {
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const opts = { method, headers };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(`${baseUrl}${path}`, opts);
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    return { status: res.status, data };
  }

  try {
    // 1. Create a regular user and an admin user
    const stamp = Date.now();
    const touristEmail = `test_tourist_${stamp}@echo.test`;
    const adminEmail = `test_admin_${stamp}@echo.test`;

    const touristReg = await api("/auth/signup", "POST", {
      name: "Tourist Tester",
      email: touristEmail,
      password: "Password123!",
    });
    assert(touristReg.status === 201, "Tourist registration succeeds");
    const touristToken = touristReg.data?.token;
    const touristId = touristReg.data?.data?.user?._id;

    const adminReg = await api("/auth/signup", "POST", {
      name: "Admin Tester",
      email: adminEmail,
      password: "Password123!",
    });
    assert(adminReg.status === 201, "Admin registration succeeds");
    const adminId = adminReg.data?.data?.user?._id;
    // Elevate admin directly in database
    await User.findByIdAndUpdate(adminId, { role: "admin" });

    // Login admin to get valid JWT with role: admin
    const adminLogin = await api("/auth/login", "POST", {
      email: adminEmail,
      password: "Password123!",
    });
    const adminToken = adminLogin.data?.token;
    assert(adminLogin.data?.data?.user?.role === "admin", "Admin login returns admin role");

    // 2. Test Platform Settings
    console.log(bold("\n--- 1. PLATFORM SETTINGS TESTS ---"));
    const pubSettings = await api("/settings/public");
    assert(pubSettings.status === 200, "Public settings endpoint returns 200");
    assert(pubSettings.data?.data?.platformName === "ECHO Egypt", "Public settings exposes platform name");
    assert(pubSettings.data?.data?.jwtSecret === undefined, "Public settings does NOT expose server secrets");

    // Non-admin blocked from admin settings
    const forbiddenSettings = await api("/admin/settings", "GET", null, touristToken);
    assert(forbiddenSettings.status === 403, "Non-admin user blocked from GET /api/admin/settings with 403");

    // Admin can fetch full settings
    const adminSettingsGet = await api("/admin/settings", "GET", null, adminToken);
    assert(adminSettingsGet.status === 200, "Admin can access GET /api/admin/settings");

    // Admin updates settings
    const patchSettings = await api(
      "/admin/settings",
      "PATCH",
      {
        announcementBanner: {
          enabled: true,
          text: "Special Luxor Night Tours - 20% Off",
          type: "promotion",
        },
      },
      adminToken
    );
    assert(patchSettings.status === 200, "Admin can update settings via PATCH /api/admin/settings");

    // Verify public settings updated
    const pubSettingsAfter = await api("/settings/public");
    assert(
      pubSettingsAfter.data?.data?.announcementBanner?.text === "Special Luxor Night Tours - 20% Off",
      "Public settings reflects updated announcement banner"
    );

    // 3. Test Security Controls on Users
    console.log(bold("\n--- 2. USER SECURITY CONTROLS ---"));
    // Self-demotion protection
    const selfDemote = await api(`/users/role/${adminId}`, "PATCH", { role: "user" }, adminToken);
    assert(selfDemote.status === 400, "Admin cannot remove own admin privileges (400 Bad Request)");

    // Self-deletion protection
    const selfDelete = await api(`/users/${adminId}`, "DELETE", null, adminToken);
    assert(selfDelete.status === 400, "Admin cannot delete own account via dashboard (400 Bad Request)");

    // Mass assignment prevention
    const massAssign = await api(`/users/${touristId}`, "PATCH", { role: "admin", bio: "New Bio" }, adminToken);
    const touristDoc = await User.findById(touristId);
    assert(touristDoc.role === "user", "Mass assignment cannot elevate user role through updateUser endpoint");
    assert(touristDoc.bio === "New Bio", "Whitelisted field (bio) updated successfully");

    // 4. Test Hybrid Memory Moderation
    console.log(bold("\n--- 3. HYBRID MEMORY MODERATION & REPORTS TESTS ---"));
    // Create an experience for memory attribution
    const testExp = await Experience.create({
      name: `Karnak Temple Discovery ${stamp}`,
      description: "Magnificent temple complex",
      images: ["https://images.unsplash.com/photo-1539650116574-8efeb43e2750"],
      price: 450,
      duration: 3,
      location: "Luxor, Egypt",
      moods: ["History"],
      category: "Historical",
    });

    // Tourist creates a memory
    const createMem = await api(
      "/memories",
      "POST",
      {
        experience: testExp._id.toString(),
        title: "Sunset over Karnak Columns",
        description: "An unforgettable golden hour moment.",
        images: ["https://images.unsplash.com/photo-1539650116574-8efeb43e2750"],
        rating: 5,
      },
      touristToken
    );
    assert(createMem.status === 201, "Tourist creates memory successfully");
    const memId = createMem.data?.data?.memory?._id;

    // Verify memory is approved by default (Policy C: immediate public visibility)
    const memDoc = await Memory.findById(memId);
    assert(memDoc.moderationStatus === "approved", "New memory defaults to 'approved' moderation status");

    // Tourist reports the memory
    const reportRes = await api(
      "/reports",
      "POST",
      {
        targetType: "memory",
        targetId: memId,
        reason: "spam",
        details: "Looks like commercial advertising.",
      },
      touristToken
    );
    assert(reportRes.status === 201, "User can report memory via POST /api/reports");
    const reportId = reportRes.data?.data?.report?._id;

    // Hybrid moderation check: memory is flagged, but NOT hidden from public feed
    const memAfterReport = await Memory.findById(memId);
    assert(memAfterReport.moderationStatus === "flagged", "Reported memory status transitions to 'flagged'");
    assert(memAfterReport.reportCount === 1, "Reported memory reportCount increments to 1");

    const publicMemories = await api("/memories");
    const foundInPublic = publicMemories.data?.data?.memories?.some((m) => m._id === memId);
    assert(foundInPublic === true, "Flagged memory remains visible in public feed (Hybrid Policy C)");

    // Admin reviews report and takes action: hide content
    const resolveReport = await api(
      `/reports/${reportId}`,
      "PATCH",
      {
        status: "resolved",
        resolutionAction: "content_hidden",
        resolutionNotes: "Confirmed spam advertisement. Hidden from public view.",
      },
      adminToken
    );
    assert(resolveReport.status === 200, "Admin resolves report with action 'content_hidden'");

    // Memory is now hidden
    const memAfterHide = await Memory.findById(memId);
    assert(memAfterHide.moderationStatus === "hidden", "Memory moderationStatus updated to 'hidden'");

    const publicMemoriesAfterHide = await api("/memories");
    const foundAfterHide = publicMemoriesAfterHide.data?.data?.memories?.some((m) => m._id === memId);
    assert(foundAfterHide === false, "Hidden memory is successfully excluded from public feed");

    // Admin restores memory
    const restoreRes = await api(`/memories/${memId}/restore`, "PATCH", null, adminToken);
    assert(restoreRes.status === 200, "Admin can restore memory via PATCH /api/memories/:id/restore");

    const memAfterRestore = await Memory.findById(memId);
    assert(memAfterRestore.moderationStatus === "approved", "Restored memory has 'approved' status");

    // Cleanup test data
    console.log(bold("\n--- 4. CLEANUP TEST DATA ---"));
    await User.deleteMany({ _id: { $in: [touristId, adminId] } });
    await Experience.findByIdAndDelete(testExp._id);
    await Memory.findByIdAndDelete(memId);
    await Report.findByIdAndDelete(reportId);
    console.log(green("✔ Test records cleaned up safely."));

  } catch (err) {
    console.error(red(`\nTest Suite Error: ${err.message}`));
    console.error(err.stack);
    failed++;
  } finally {
    server.close();
    await mongoose.disconnect();
  }

  console.log(bold("\n======================================================="));
  console.log(`TOTAL: ${passed + failed} | ${green(`PASSED: ${passed}`)} | ${failed ? red(`FAILED: ${failed}`) : green("FAILED: 0")}`);
  console.log(bold("=======================================================\n"));

  if (failed > 0) process.exit(1);
}

run();
