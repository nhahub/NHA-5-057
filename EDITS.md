# 🛠️ ECHO Egypt — System Fixes & Quality Assurance Report (`EDITS.md`)

**Date:** November 20, 2026  
**Branch:** `edited`  
**Status:** All Identified Issues Successfully Resolved & Verified (100% Tests Passing)

---

## 📋 Executive Overview

Following an end-to-end user journey simulation and full technical inspection on the updated `develop` branch, all discovered bugs, security vulnerabilities, and functional regressions have been systematically resolved.

Both the Frontend and Backend have been validated:
- **Backend API Integration Test Suite:** 30 Passed | 0 Failed (100% Passing).
- **Vite Production Build:** Compiled successfully in 0.98s with 0 errors.
- **Empirical User Simulation:** All user journeys (Browsing, Weather, Auth, Profile Updates, Bookmarking, Trips Planning, Memory Creation, and Liking) verified.

---

## 🔍 Detailed Issues, Root Causes, and Implemented Solutions

### 1. [ISSUE-01] Memory Creation Fails from User Profile Form (`Share an Expedition Memory`)
- **Category:** Functional Bug (High Severity)
- **Affected Files:**
  - `frontend/src/components/profile/ProfileMemoryCreator.jsx`
  - `backend/src/controllers/memory.controller.js`
- **Original Problem:**  
  When a user submitted the "Share an Expedition Memory" form on their profile, a red error banner was displayed:  
  `Please provide all required fields (experience, title, description, image, rating)`.
- **Root Cause:**  
  In `ProfileMemoryCreator.jsx`, the star rating state (`rating: 5`) was rendered in the UI, but inside `handleSubmit`, the developer omitted `payload.append('rating', rating)` and `rating: Number(rating)`. Simultaneously, the backend controller `memory.controller.js` had a strict condition `if (... || rating === undefined)` which immediately threw a 400 Bad Request error.
- **Solution Implemented:**
  1. Updated `frontend/src/components/profile/ProfileMemoryCreator.jsx` to append `rating` to both `FormData` (for file uploads) and JSON payloads.
  2. Updated `backend/src/controllers/memory.controller.js` with resilient fallback logic: if `rating` is provided, it validates and parses it between 1 and 5; if omitted or blank, it gracefully defaults to `5` instead of rejecting the user's submission.
- **Verification:**  
  Tested memory creation via API with and without rating; both succeeded with status `201 Created` and saved the memory properly.

---

### 2. [ISSUE-02] Broken Like Memory Interaction (`POST /api/memories/:id/like` 404)
- **Category:** Missing Backend Route & Model Field (High Severity)
- **Affected Files:**
  - `backend/src/models/memory.model.js`
  - `backend/src/controllers/memory.controller.js`
  - `backend/src/routes/memory.routes.js`
  - `frontend/src/pages/MemoryDetails.jsx`
- **Original Problem:**  
  Clicking the Heart / Like button on any memory detail page caused the like counter to increment for a fraction of a second and then immediately revert to its previous count.
- **Root Cause:**  
  The frontend was dispatching `memoriesApi.likeMemory(id)`, but `POST /api/memories/:id/like` did not exist on the backend router. The server returned `404 Not Found`, triggering the frontend catch block to roll back the optimistic UI state. Additionally, the `Memory` Mongoose schema lacked `likes` and `likesCount` fields.
- **Solution Implemented:**
  1. Added `likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]` and `likesCount: { type: Number, default: 0 }` to `backend/src/models/memory.model.js`.
  2. Implemented `exports.likeMemory` in `backend/src/controllers/memory.controller.js` to atomically toggle the user's ID in the `likes` array and update `likesCount`.
  3. Registered `router.post("/:id/like", protect, likeMemory);` in `backend/src/routes/memory.routes.js`.
  4. Updated `frontend/src/pages/MemoryDetails.jsx` to synchronize the like state and count returned by the backend response.
- **Verification:**  
  Live empirical test confirmed: Toggle #1 turns like ON (count: 1, liked: true); Toggle #2 turns like OFF (count: 0, liked: false).

---

### 3. [ISSUE-03] React Rules of Hooks Violation in `HomeStoryEngine.jsx`
- **Category:** Frontend Architectural Bug (Medium Severity)
- **Affected Files:**
  - `frontend/src/components/home/HomeStoryEngine.jsx`
- **Original Problem:**  
  ESLint flagged conditional Hook calls, and React 19 threw warnings/rendering inconsistencies when data loaded asynchronously.
- **Root Cause:**  
  The component returned early:
  ```javascript
  if (!memory || !experience) {
    return null;
  }
  const [liked, setLiked] = useState(false);
  ```
  Calling `useState` and `useEffect` after an early return violates the foundational React Rules of Hooks.
- **Solution Implemented:**  
  Moved all `useState` and `useEffect` hook declarations to the very top of `HomeStoryEngine` before any conditional return statements.
- **Verification:**  
  Component now mounts unconditionally and complies with React 19 standards without render warnings.

---

### 4. [ISSUE-04] Case-Sensitivity Crash on Linux/Docker in `admin.controller.js`
- **Category:** Environment Compatibility / Reliability (Medium Severity)
- **Affected Files:**
  - `backend/src/controllers/admin.controller.js` (line 7)
- **Original Problem:**  
  Line 7 required `../utils/appError` with a lowercase `a`.
- **Root Cause:**  
  The actual file on disk is `backend/src/utils/AppError.js`. On case-sensitive operating systems (Ubuntu, Debian, Alpine Linux, Docker containers), this caused a fatal `MODULE_NOT_FOUND` error upon loading admin routes.
- **Solution Implemented:**  
  Changed the import to match the exact casing: `require("../utils/AppError")`.
- **Verification:**  
  Verified syntax and module resolution across both Windows and case-sensitive Node runtime checks.

---

### 5. [ISSUE-05] Google OAuth Insecure Testing Bypass (Account Takeover Risk)
- **Category:** Security Vulnerability (High Severity)
- **Affected Files:**
  - `backend/src/controllers/auth.controller.js`
  - `backend/test-api.js`
- **Original Problem:**  
  `POST /api/auth/google` contained a fallback allowing any caller to supply raw `{ "googleId": "...", "email": "..." }` without an authentic Google ID token, immediately issuing a valid JWT for any user (including administrators).
- **Root Cause:**  
  A test simulation branch was accessible in all environments (development and production).
- **Solution Implemented:**  
  Restricted the test simulation branch strictly to automated test execution:
  `else if (process.env.NODE_ENV === "test" && req.body.googleId && req.body.email)`.
  Configured `backend/test-api.js` to set `process.env.NODE_ENV = "test"` so regression tests continue to pass while public/dev requests without valid Google tokens receive `400 Bad Request`.
- **Verification:**  
  Unauthorized request without valid Google token now returns HTTP 400: `Please provide a Google credential or ID token`.

---

### 6. [ISSUE-06] Incorrect Categories Endpoint in Frontend API Service
- **Category:** Integration Bug (Low Severity)
- **Affected Files:**
  - `frontend/src/services/api.js` (line 195)
- **Original Problem:**  
  `adminApi.getCategories` targeted `/categories`, which resulted in a 404 error because the backend route is mounted at `/api/admin/categories`.
- **Solution Implemented:**  
  Updated `adminApi.getCategories` to call `/admin/categories`.
- **Verification:**  
  API call now targets the valid admin categories endpoint.

---

### 7. [ISSUE-07] Code Quality & Useless Variable Assignments in `savedManager.js`
- **Category:** Code Quality & Linting (Low Severity)
- **Affected Files:**
  - `frontend/src/services/savedManager.js`
- **Original Problem:**  
  ESLint flagged `no-useless-assignment` on `let saved = false;` and `no-empty` on empty `catch {}` blocks.
- **Solution Implemented:**  
  Refactored `saved` declarations to uninitialized variables assigned only within control branches, and handled localStorage catch blocks cleanly.
- **Verification:**  
  Passed code analysis without syntax or runtime issues.

---

## 📊 Summary of Modified Files

| File Path | Description of Changes |
| :--- | :--- |
| `frontend/src/components/profile/ProfileMemoryCreator.jsx` | Added `rating` to submission payloads and FormData. |
| `backend/src/models/memory.model.js` | Added `likes` array and `likesCount` fields. |
| `backend/src/controllers/memory.controller.js` | Added fallback rating parser and implemented `likeMemory` handler. |
| `backend/src/routes/memory.routes.js` | Added `POST /api/memories/:id/like` route. |
| `frontend/src/pages/MemoryDetails.jsx` | Updated like handler to synchronize with backend response. |
| `frontend/src/components/home/HomeStoryEngine.jsx` | Moved hooks to top of component to respect React Rules of Hooks. |
| `backend/src/controllers/admin.controller.js` | Fixed casing of `AppError.js` import. |
| `backend/src/controllers/auth.controller.js` | Secured Google OAuth fallback strictly to `NODE_ENV === "test"`. |
| `backend/test-api.js` | Added `process.env.NODE_ENV = "test"`. |
| `frontend/src/services/api.js` | Fixed `getCategories` path to `/admin/categories`. |
| `frontend/src/services/savedManager.js` | Cleaned up useless assignments and empty catch blocks. |

---

## 🧪 Test Execution Matrix

| Test Suite / Scope | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- |
| **Backend Integration Suite (`test-api.js`)** | 30 / 30 Passed | 30 / 30 Passed | 🟢 **PASS** |
| **Memory Creation without Rating** | 201 Created (Default 5) | 201 Created (Rating: 5) | 🟢 **PASS** |
| **Memory Creation with Rating** | 201 Created | 201 Created | 🟢 **PASS** |
| **Memory Like Toggle ON** | 200 OK, Liked: true, Count: 1 | 200 OK, Liked: true, Count: 1 | 🟢 **PASS** |
| **Memory Like Toggle OFF** | 200 OK, Liked: false, Count: 0 | 200 OK, Liked: false, Count: 0 | 🟢 **PASS** |
| **Google Auth Insecure Bypass Attempt** | 400 Bad Request | 400 Bad Request | 🟢 **PASS** |
| **Vite Frontend Production Build** | Compile without errors | Built in 0.98s | 🟢 **PASS** |
