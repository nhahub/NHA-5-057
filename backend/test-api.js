process.env.NODE_ENV = "test";
require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./src/app");
const User = require("./src/models/user.model");
const Experience = require("./src/models/experience.model");
const Memory = require("./src/models/memory.model");
const Trip = require("./src/models/trip.model");

// ANSI color helpers
const green = (text) => `\x1b[32m${text}\x1b[0m`;
const red = (text) => `\x1b[31m${text}\x1b[0m`;
const blue = (text) => `\x1b[34m${text}\x1b[0m`;
const bold = (text) => `\x1b[1m${text}\x1b[0m`;

let passedCount = 0;
let failedCount = 0;

function assert(condition, testName, details = "") {
  if (condition) {
    console.log(`  ${green("✔ PASS:")} ${testName}`);
    passedCount++;
  } else {
    console.error(`  ${red("✖ FAIL:")} ${testName} ${details ? `(${details})` : ""}`);
    failedCount++;
  }
}

async function runTests() {
  console.log(bold("\n🚀 ========================================================="));
  console.log(bold("   STARTING ECHO EGYPT FULL API INTEGRATION TEST SUITE"));
  console.log(bold("=========================================================\n"));

  // 1. Connect to MongoDB
  const databaseUrl = process.env.MONGODB_URI || process.env.DATABASE_URL || process.env.MONGO_URI;
  if (!databaseUrl) throw new Error("MONGODB_URI (or the legacy DATABASE_URL) is not set");
  await mongoose.connect(databaseUrl);
  console.log(blue("📦 Connected to MongoDB successfully."));

  // 2. Start HTTP server on random free port
  const server = app.listen(0);
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api`;
  console.log(blue(`🌐 Test Server running at: ${baseUrl}\n`));

  // Clean previous test data
  const testEmail1 = `tourist_${Date.now()}@echo.test`;
  const testEmail2 = `hacker_${Date.now()}@echo.test`;
  const adminEmail = `admin_${Date.now()}@echo.test`;
  let googleEmailNew = "";

  let token1 = "";
  let user1Id = "";
  let token2 = "";
  let user2Id = "";
  let adminToken = "";
  let createdExperienceId = "";
  let createdExperienceId2 = "";
  let createdMemoryId = "";
  let createdTripId = "";

  try {
    // -------------------------------------------------------------
    // SECTION 1: AUTHENTICATION & SECURITY
    // -------------------------------------------------------------
    console.log(bold("1️⃣  Testing Authentication & Security (`/api/auth`)"));

    // 1.1 Signup User 1
    const resSignup1 = await fetch(`${baseUrl}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Tourist Ahmed",
        email: testEmail1,
        password: "Password123!",
      }),
    });
    const dataSignup1 = await resSignup1.json();
    assert(resSignup1.status === 201 && dataSignup1.token, "POST /api/auth/signup - Creates new user & returns JWT");
    token1 = dataSignup1.token;
    user1Id = dataSignup1.data?.user?._id;

    // 1.2 Duplicate Email Signup (Error handling test)
    const resDup = await fetch(`${baseUrl}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Duplicate User",
        email: testEmail1,
        password: "Password123!",
      }),
    });
    assert(resDup.status === 400, "POST /api/auth/signup - Prevents duplicate email (400 Bad Request)");

    // 1.3 Signup User 2 (for authorization cross-check)
    const resSignup2 = await fetch(`${baseUrl}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "User Two",
        email: testEmail2,
        password: "Password123!",
      }),
    });
    const dataSignup2 = await resSignup2.json();
    token2 = dataSignup2.token;
    user2Id = dataSignup2.data?.user?._id;

    // 1.4 Create Admin User
    const adminUser = await User.create({
      name: "Super Admin",
      email: adminEmail,
      password: "Password123!",
      role: "admin",
    });
    const resLoginAdmin = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminEmail, password: "Password123!" }),
    });
    const dataLoginAdmin = await resLoginAdmin.json();
    adminToken = dataLoginAdmin.token;
    assert(dataLoginAdmin.data?.user?.role === "admin", "Admin Login - Authenticates admin & verifies role");

    // 1.5 Get Current User (Protected)
    const resMe = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${token1}` },
    });
    const dataMe = await resMe.json();
    assert(resMe.status === 200 && dataMe.data?.user?.email === testEmail1, "GET /api/auth/me - Retrieves current authenticated user");

    // 1.6 Unauthorized access test
    const resNoToken = await fetch(`${baseUrl}/auth/me`);
    assert(resNoToken.status === 401, "GET /api/auth/me - Blocks requests without token (401 Unauthorized)");

    // 1.7 Google Login - Create brand new user via Google
    googleEmailNew = `google_user_${Date.now()}@echo.test`;
    const resGoogleNew = await fetch(`${baseUrl}/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        googleId: `gid_${Date.now()}`,
        email: googleEmailNew,
        name: "Google Traveler",
        image: "https://lh3.googleusercontent.com/test-photo.jpg",
      }),
    });
    const dataGoogleNew = await resGoogleNew.json();
    assert(
      resGoogleNew.status === 200 && dataGoogleNew.token && dataGoogleNew.data?.user?.email === googleEmailNew,
      "POST /api/auth/google - Authenticates/registers new user via Google & returns JWT"
    );

    // 1.8 Google Login - Link existing email account with Google
    const resGoogleLink = await fetch(`${baseUrl}/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        googleId: `gid_linked_${Date.now()}`,
        email: testEmail1, // Existing user created in 1.1
        name: "Tourist Ahmed Linked",
      }),
    });
    const dataGoogleLink = await resGoogleLink.json();
    assert(
      resGoogleLink.status === 200 && dataGoogleLink.token && dataGoogleLink.data?.user?._id === user1Id,
      "POST /api/auth/google - Automatically links Google to existing email account"
    );

    // 1.9 Google Login - Rejects empty payload
    const resGoogleEmpty = await fetch(`${baseUrl}/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert(resGoogleEmpty.status === 400, "POST /api/auth/google - Returns 400 when credential or google info is missing");

    // -------------------------------------------------------------
    // SECTION 2: EXPERIENCES & FILTERING
    // -------------------------------------------------------------
    console.log(bold("\n2️⃣  Testing Experiences & Advanced Filtering (`/api/experiences`)"));

    // 2.1 Non-admin cannot create experience
    const resFailExp = await fetch(`${baseUrl}/experiences`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token1}` },
      body: JSON.stringify({ name: "Unauthorized Place" }),
    });
    assert(resFailExp.status === 403, "POST /api/experiences - Blocks regular users (403 Forbidden)");

    // 2.2 Admin creates experience
    const resCreateExp = await fetch(`${baseUrl}/experiences`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        name: "Giza Pyramids Guided Tour",
        description: "Explore the ancient wonders of the world with an expert guide.",
        images: ["https://images.unsplash.com/photo-1503177119275-0aa32b3a9368"],
        price: 350,
        duration: 4,
        location: "Giza",
        moods: ["History", "Adventure"],
        category: "Historical",
      }),
    });
    const dataCreateExp = await resCreateExp.json();
    createdExperienceId = dataCreateExp.data?.experience?._id;
    assert(resCreateExp.status === 201 && createdExperienceId, "POST /api/experiences - Admin creates experience successfully");

    // 2.2a Admin catalog includes protected pagination/search metadata
    const resAdminExperienceList = await fetch(`${baseUrl}/experiences/admin?page=1&limit=5&search=Giza`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const dataAdminExperienceList = await resAdminExperienceList.json();
    assert(
      resAdminExperienceList.status === 200 &&
        dataAdminExperienceList.data?.experiences?.some((experience) => experience._id === createdExperienceId) &&
        dataAdminExperienceList.totalPages >= 1,
      "GET /api/experiences/admin - Admin receives filtered paginated catalog"
    );

    const resUnauthorizedExperienceList = await fetch(`${baseUrl}/experiences/admin`);
    assert(resUnauthorizedExperienceList.status === 401, "GET /api/experiences/admin - Rejects requests without a token");

    // 2.3 Create second experience for filtering tests
    const exp2 = await Experience.create({
      name: "Red Sea Snorkeling Safari",
      description: "Dive into colorful coral reefs and marine life.",
      images: ["https://images.unsplash.com/photo-1544551763-46a013bb70d5"],
      price: 600,
      duration: 6,
      location: "Hurghada",
      moods: ["Beach", "Nature"],
      category: "Adventure",
    });
    createdExperienceId2 = exp2._id;

    // 2.4 Filter by Location
    const resFilterLoc = await fetch(`${baseUrl}/experiences?location=Giza`);
    const dataFilterLoc = await resFilterLoc.json();
    assert(dataFilterLoc.data?.experiences?.some((e) => e.location === "Giza"), "GET /api/experiences?location=Giza - Filters by location");

    // 2.5 Filter by Mood
    const resFilterMood = await fetch(`${baseUrl}/experiences?mood=Beach`);
    const dataFilterMood = await resFilterMood.json();
    assert(dataFilterMood.data?.experiences?.some((e) => e.moods.includes("Beach")), "GET /api/experiences?mood=Beach - Filters by mood");

    // 2.6 Filter by Budget
    const resFilterBudget = await fetch(`${baseUrl}/experiences?budget=400`);
    const dataFilterBudget = await resFilterBudget.json();
    assert(
      dataFilterBudget.data?.experiences?.every((e) => e.price <= 400),
      "GET /api/experiences?budget=400 - Filters by maximum budget (price <= 400)"
    );

    // 2.7 Filter by Search keyword
    const resSearch = await fetch(`${baseUrl}/experiences?search=Snorkeling`);
    const dataSearch = await resSearch.json();
    assert(dataSearch.data?.experiences?.some((e) => e.name.includes("Snorkeling")), "GET /api/experiences?search=Snorkeling - Keyword text search");

    // 2.8 Invalid ID CastError handling
    const resCastError = await fetch(`${baseUrl}/experiences/invalid_mongo_id_123`);
    assert(resCastError.status === 400, "GET /api/experiences/:invalidId - Returns 400 Bad Request via CastError handler");

    // -------------------------------------------------------------
    // SECTION 3: MEMORIES & DATA PROTECTION
    // -------------------------------------------------------------
    console.log(bold("\n3️⃣  Testing Memories & Social Feed (`/api/memories`)"));

    // 3.1 User 1 creates memory
    const resCreateMem = await fetch(`${baseUrl}/memories`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token1}` },
      body: JSON.stringify({
        experience: createdExperienceId,
        title: "Unforgettable Sunset at Pyramids",
        description: "The golden hour view was magnificent!",
        images: ["https://images.unsplash.com/photo-1503177119275-0aa32b3a9368"],
        rating: 5,
      }),
    });
    const dataCreateMem = await resCreateMem.json();
    createdMemoryId = dataCreateMem.data?.memory?._id;
    assert(resCreateMem.status === 201 && createdMemoryId, "POST /api/memories - User 1 shares memory");

    // 3.2 Data Protection: User 2 tries to edit User 1's memory
    const resHackMem = await fetch(`${baseUrl}/memories/${createdMemoryId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token2}` },
      body: JSON.stringify({ title: "Hacked by User 2" }),
    });
    assert(resHackMem.status === 404 || resHackMem.status === 403, "PATCH /api/memories/:id - Prevents user from editing another user's memory (404/403)");

    // 3.3 Public Memories Feed
    const resMemoriesFeed = await fetch(`${baseUrl}/memories`);
    const dataMemoriesFeed = await resMemoriesFeed.json();
    assert(resMemoriesFeed.status === 200 && dataMemoriesFeed.data?.memories?.length > 0, "GET /api/memories - Public feed returns memories with populated author");

    const resMemorySearch = await fetch(`${baseUrl}/memories?page=1&limit=5&search=Unforgettable`);
    const dataMemorySearch = await resMemorySearch.json();
    assert(
      resMemorySearch.status === 200 &&
        dataMemorySearch.data?.memories?.some((memory) => memory._id === createdMemoryId) &&
        dataMemorySearch.totalPages >= 1,
      "GET /api/memories?search= - Searches memory records with pagination metadata"
    );

    // -------------------------------------------------------------
    // SECTION 4: TRIPS & OWNER RESTRICTIONS
    // -------------------------------------------------------------
    console.log(bold("\n4️⃣  Testing Trips Planning & Privacy (`/api/trips`)"));

    // 4.1 User 1 creates a trip
    const resCreateTrip = await fetch(`${baseUrl}/trips`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token1}` },
      body: JSON.stringify({
        title: "Winter Cairo Trip",
        destination: "Cairo",
        startDate: new Date(Date.now() + 86400000).toISOString(),
        endDate: new Date(Date.now() + 86400000 * 4).toISOString(),
        budget: 5000,
        experiences: [createdExperienceId],
        notes: "Remember camera and sunscreen",
      }),
    });
    const dataCreateTrip = await resCreateTrip.json();
    createdTripId = dataCreateTrip.data?.trip?._id;
    assert(resCreateTrip.status === 201 && createdTripId, "POST /api/trips - User 1 plans and creates trip");

    // 4.2 User 1 views their trips
    const resMyTrips = await fetch(`${baseUrl}/trips`, {
      headers: { Authorization: `Bearer ${token1}` },
    });
    const dataMyTrips = await resMyTrips.json();
    assert(dataMyTrips.data?.trips?.some((t) => t._id === createdTripId), "GET /api/trips - Retrieves user's own scheduled trips");

    const resAdminTrips = await fetch(`${baseUrl}/trips?all=true&page=1&limit=5`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const dataAdminTrips = await resAdminTrips.json();
    assert(
      resAdminTrips.status === 200 &&
        dataAdminTrips.data?.trips?.some((trip) => trip._id === createdTripId) &&
        dataAdminTrips.totalPages >= 1,
      "GET /api/trips?all=true - Admin trip list includes pagination metadata"
    );

    // 4.3 Data Protection: User 2 tries to view User 1's private trip
    const resHackTrip = await fetch(`${baseUrl}/trips/${createdTripId}`, {
      headers: { Authorization: `Bearer ${token2}` },
    });
    assert(resHackTrip.status === 404, "GET /api/trips/:id - Prevents User 2 from inspecting User 1's private trip (404 Not Found)");

    // 4.4 Data Protection: User 2 tries to update User 1's trip
    const resHackTripUpdate = await fetch(`${baseUrl}/trips/${createdTripId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token2}` },
      body: JSON.stringify({ title: "Stolen Trip" }),
    });
    assert(resHackTripUpdate.status === 404, "PATCH /api/trips/:id - Prevents User 2 from modifying User 1's trip (404 Not Found)");

    // -------------------------------------------------------------
    // SECTION 5: ADMIN DASHBOARD STATS
    // -------------------------------------------------------------
    console.log(bold("\n5️⃣  Testing Admin Dashboard (`/api/admin`)"));

    // 5.1 Admin fetches dashboard stats
    const resAdminStats = await fetch(`${baseUrl}/admin/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const dataAdminStats = await resAdminStats.json();
    assert(
      resAdminStats.status === 200 &&
        dataAdminStats.data?.stats?.totalUsers >= 2 &&
        dataAdminStats.data?.stats?.totalExperiences >= 2,
      "GET /api/admin/stats - Admin successfully fetches live platform KPI stats"
    );

    const resUsersPage = await fetch(`${baseUrl}/users?page=1&limit=2&search=Tourist`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const dataUsersPage = await resUsersPage.json();
    assert(
      resUsersPage.status === 200 &&
        dataUsersPage.data?.users?.length <= 2 &&
        dataUsersPage.totalPages >= 1 &&
        !Object.hasOwn(dataUsersPage.data?.users?.[0] || {}, "password"),
      "GET /api/users?page=&limit=&search= - Paginates users and omits password fields"
    );

    // 5.2 Regular user blocked from admin stats
    const resUserBlocked = await fetch(`${baseUrl}/admin/stats`, {
      headers: { Authorization: `Bearer ${token1}` },
    });
    assert(resUserBlocked.status === 403, "GET /api/admin/stats - Blocks non-admin users (403 Forbidden)");

    // -------------------------------------------------------------
    // SECTION 6: 404 HANDLER
    // -------------------------------------------------------------
    console.log(bold("\n6️⃣  Testing Global Error Handling & 404"));
    const res404 = await fetch(`${baseUrl}/nonexistent-route-xyz`);
    const data404 = await res404.json();
    assert(res404.status === 404 && data404.status === "fail", "GET /api/unknown - Standardized 404 JSON error response");

  } catch (err) {
    console.error(red("Unexpected Test Suite Exception:"), err);
    failedCount++;
  } finally {
    // Cleanup test records
    console.log(blue("\n🧹 Cleaning up test database records..."));
    await User.deleteMany({ email: { $in: [testEmail1, testEmail2, adminEmail, googleEmailNew] } });
    if (createdExperienceId) await Experience.findByIdAndDelete(createdExperienceId);
    if (createdExperienceId2) await Experience.findByIdAndDelete(createdExperienceId2);
    if (createdMemoryId) await Memory.findByIdAndDelete(createdMemoryId);
    if (createdTripId) await Trip.findByIdAndDelete(createdTripId);

    // Close server and DB
    server.close();
    await mongoose.connection.close();
    console.log(blue("🔒 Server & Database closed cleanly."));

    // Print summary
    console.log(bold("\n========================================================="));
    console.log(bold(`   TEST RESULTS: ${green(`${passedCount} PASSED`)} | ${failedCount > 0 ? red(`${failedCount} FAILED`) : "0 FAILED"}`));
    console.log(bold("=========================================================\n"));

    if (failedCount === 0) {
      console.log(green("🎉 ALL TESTS PASSED SUCCESSFULLY! 100% HEALTHY API."));
      process.exit(0);
    } else {
      console.log(red("❌ SOME TESTS FAILED. PLEASE REVIEW LOGS."));
      process.exit(1);
    }
  }
}

runTests();

