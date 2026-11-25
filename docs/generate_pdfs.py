import os
import subprocess
import json

DOCS_DIR = os.path.abspath(r"d:\Echo Egypt\docs")
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

CSS_STYLES = """
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

@page {
    size: A4;
    margin: 14mm 14mm 14mm 14mm;
    @bottom-right {
        content: counter(page);
    }
}

* {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
}

body {
    font-family: 'Plus Jakarta Sans', 'Cairo', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #1D1C15;
    background: #FFFFFF;
    line-height: 1.6;
    font-size: 13px;
    margin: 0;
    padding: 0;
}

.header-banner {
    background: linear-gradient(135deg, #004D5A 0%, #006375 100%);
    color: #FFFFFF;
    padding: 24px 28px;
    border-radius: 12px;
    margin-bottom: 24px;
    border-bottom: 4px solid #FFDEA6;
}

.brand-tag {
    display: inline-block;
    background: rgba(255, 222, 166, 0.2);
    color: #FFDEA6;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    margin-bottom: 8px;
    border: 1px solid rgba(255, 222, 166, 0.4);
}

h1 {
    font-size: 22px;
    font-weight: 800;
    margin: 4px 0 8px 0;
    color: #FFFFFF;
}

.subtitle {
    font-size: 13px;
    color: #E2F3F5;
    margin: 0;
    line-height: 1.5;
}

h2 {
    font-size: 16px;
    font-weight: 700;
    color: #006375;
    border-bottom: 2px solid #E7E2D7;
    padding-bottom: 6px;
    margin-top: 24px;
    margin-bottom: 12px;
    display: flex;
    align-items: center;
    gap: 8px;
}

h3 {
    font-size: 14px;
    font-weight: 700;
    color: #1D1C15;
    margin-top: 16px;
    margin-bottom: 8px;
}

p {
    margin: 6px 0 10px 0;
    color: #3B3931;
}

ul, ol {
    margin: 6px 0 12px 20px;
    padding: 0;
    color: #3B3931;
}

li {
    margin-bottom: 4px;
}

table {
    width: 100%;
    border-collapse: collapse;
    margin: 14px 0 20px 0;
    font-size: 12px;
    background: #FFFFFF;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid #E7E2D7;
}

th {
    background: #F6F0E2;
    color: #004D5A;
    font-weight: 700;
    text-align: left;
    padding: 8px 12px;
    border-bottom: 2px solid #D4C7B4;
}

td {
    padding: 8px 12px;
    border-bottom: 1px solid #EFEAE0;
    vertical-align: top;
}

tr:nth-child(even) td {
    background: #FAF7F0;
}

code {
    font-family: 'JetBrains Mono', Consolas, Monaco, monospace;
    font-size: 11px;
    background: #F4EFE6;
    color: #006375;
    padding: 2px 5px;
    border-radius: 4px;
    border: 1px solid #E5DDCF;
}

pre {
    background: #1D1C15;
    color: #FFF9EE;
    padding: 12px 14px;
    border-radius: 8px;
    overflow-x: auto;
    font-family: 'JetBrains Mono', Consolas, Monaco, monospace;
    font-size: 11px;
    line-height: 1.5;
    margin: 10px 0 14px 0;
    border-left: 4px solid #FFDEA6;
}

.badge {
    display: inline-block;
    padding: 2px 7px;
    border-radius: 4px;
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
}

.badge-get { background: #E0F2FE; color: #0369A1; }
.badge-post { background: #DCFCE7; color: #15803D; }
.badge-put { background: #FEF3C7; color: #B45309; }
.badge-delete { background: #FEE2E2; color: #B91C1C; }

.callout {
    background: #F6F9FA;
    border-left: 4px solid #006375;
    padding: 10px 14px;
    border-radius: 6px;
    margin: 12px 0;
    font-size: 12px;
}

.page-break {
    page-break-before: always;
}

.footer-info {
    margin-top: 30px;
    padding-top: 10px;
    border-top: 1px solid #E7E2D7;
    font-size: 11px;
    color: #8C887B;
    display: flex;
    justify-content: space-between;
}
"""

DOCS = [
    {
        "filename": "BACKEND_STRUCTURE",
        "title": "Backend Architecture & Key Functions Documentation",
        "arabic_title": "توثيق استراكشر الباك إند وأهم الدوال البرمجية وخصائصها",
        "subtitle": "Node.js, Express, MongoDB Atlas, Cloudinary & Gemini AI Integration",
        "content_html": """
        <h2>1. Overview & Architectural Pattern</h2>
        <p>The backend of <strong>Echo Egypt</strong> follows a robust Layered Architecture built on <strong>Node.js</strong> and <strong>Express</strong>. It connects to <strong>MongoDB Atlas</strong> via Mongoose ODM and utilizes Cloudinary for image optimization and storage.</p>
        
        <div class="callout">
            <strong>Key Architecture Principles:</strong> Strict separation of concerns (Routes → Controllers → Models), centralized error handling via AppError & catchAsync, stateless JWT authentication, and high-performance Gemini API integration with model fallback.
        </div>

        <h2>2. Detailed Functions Breakdown & Specifications</h2>
        <p>This section details the critical functions across the backend, explaining their location, parameters, outputs, and internal operational logic.</p>

        <table>
            <thead>
                <tr>
                    <th style="width: 22%;">Function & Signature</th>
                    <th style="width: 20%;">Location (File)</th>
                    <th style="width: 28%;">Purpose & Logic</th>
                    <th style="width: 30%;">Key Features & Characteristics</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td><code>register(req, res, next)</code></td>
                    <td><code>controllers/auth.controller.js</code></td>
                    <td>Handles new traveler onboarding. Validates username, email, and password. Hashes password with bcrypt (salt 12).</td>
                    <td>• Issues HTTP-only JWT cookie.<br>• Prevents duplicate emails.<br>• Strips password hash before returning user object.</td>
                </tr>
                <tr>
                    <td><code>login(req, res, next)</code></td>
                    <td><code>controllers/auth.controller.js</code></td>
                    <td>Authenticates returning travelers. Queries user with <code>.select('+password')</code> and runs bcrypt comparison.</td>
                    <td>• Constant-time comparison prevents timing attacks.<br>• Sets token in cookie and JSON payload.</td>
                </tr>
                <tr>
                    <td><code>protect(req, res, next)</code></td>
                    <td><code>middleware/auth.middleware.js</code></td>
                    <td>Route guard verifying JWT from <code>Authorization: Bearer</code> header or session cookie.</td>
                    <td>• Verifies token signature.<br>• Checks if user still exists or if password changed after token issuance.<br>• Attaches <code>req.user</code>.</td>
                </tr>
                <tr>
                    <td><code>restrictTo(...roles)</code></td>
                    <td><code>middleware/auth.middleware.js</code></td>
                    <td>Role-Based Access Control (RBAC) middleware verifying traveler privileges.</td>
                    <td>• Accepts variable role list (e.g. <code>'admin'</code>, <code>'curator'</code>).<br>• Yields 403 Forbidden with <code>AppError</code> on mismatch.</td>
                </tr>
                <tr>
                    <td><code>getExperiences(req, res, next)</code></td>
                    <td><code>controllers/experience.controller.js</code></td>
                    <td>Advanced query handler for living sanctuaries. Supports keyword regex search, mood category, and price range.</td>
                    <td>• Implements pagination (<code>limit</code>, <code>page</code>).<br>• Populates creator details.<br>• Lean queries for maximum throughput.</td>
                </tr>
                <tr>
                    <td><code>createExperience(req, res, next)</code></td>
                    <td><code>controllers/experience.controller.js</code></td>
                    <td>Curates and publishes new sanctuaries with high-res media.</td>
                    <td>• Validates EGP pricing and coordinates.<br>• Multi-image Cloudinary upload.<br>• Categorizes by mood tags.</td>
                </tr>
                <tr>
                    <td><code>callGemini(contents, config)</code></td>
                    <td><code>controllers/ai.controller.js</code></td>
                    <td>Direct REST communication with Google Gemini Generative AI endpoints.</td>
                    <td>• <strong>Fallback Chain:</strong> <code>gemini-3.5-flash-lite</code> → <code>gemini-flash-lite-latest</code> → <code>gemini-3.5-flash</code>.<br>• Sub-second latency.</td>
                </tr>
                <tr>
                    <td><code>curateTrip(req, res, next)</code></td>
                    <td><code>controllers/ai.controller.js</code></td>
                    <td>Generates personalized multi-day slow travel itineraries based on traveler preferences.</td>
                    <td>• <strong>Language Fidelity:</strong> 100% Arabic or English matching user prompt.<br>• Injects active database sanctuaries into prompt.</td>
                </tr>
                <tr>
                    <td><code>exploreVisual(req, res, next)</code></td>
                    <td><code>controllers/ai.controller.js</code></td>
                    <td>Multimodal endpoint accepting uploaded photo of Egyptian monument/landscape.</td>
                    <td>• Identifies landmark, historical significance.<br>• Matches living sanctuaries from database.<br>• Returns EGP pricing.</td>
                </tr>
                <tr>
                    <td><code>globalErrorHandler(err, req, res, next)</code></td>
                    <td><code>middleware/error.middleware.js</code></td>
                    <td>Centralized error dispatcher intercepting operational and unexpected exceptions.</td>
                    <td>• Formats Mongoose CastError, ValidationError, and JWT errors.<br>• Hides sensitive stack traces in production.</td>
                </tr>
            </tbody>
        </table>

        <h2>3. REST API Endpoints Reference</h2>
        <table>
            <thead>
                <tr>
                    <th>Method</th>
                    <th>Route</th>
                    <th>Access</th>
                    <th>Description</th>
                </tr>
            </thead>
            <tbody>
                <tr><td><span class="badge badge-post">POST</span></td><td><code>/api/auth/register</code></td><td>Public</td><td>Register new traveler account</td></tr>
                <tr><td><span class="badge badge-post">POST</span></td><td><code>/api/auth/login</code></td><td>Public</td><td>Authenticate and receive JWT token</td></tr>
                <tr><td><span class="badge badge-get">GET</span></td><td><code>/api/auth/me</code></td><td>Protected</td><td>Retrieve current traveler profile</td></tr>
                <tr><td><span class="badge badge-get">GET</span></td><td><code>/api/experiences</code></td><td>Public</td><td>Fetch experiences with mood & search filters</td></tr>
                <tr><td><span class="badge badge-post">POST</span></td><td><code>/api/experiences</code></td><td>Admin / Curator</td><td>Publish new living sanctuary</td></tr>
                <tr><td><span class="badge badge-post">POST</span></td><td><code>/api/ai/curate</code></td><td>Public</td><td>Generate AI curated slow travel itinerary</td></tr>
                <tr><td><span class="badge badge-post">POST</span></td><td><code>/api/ai/visual</code></td><td>Public</td><td>Multimodal image analysis & sanctuary matching</td></tr>
                <tr><td><span class="badge badge-get">GET</span></td><td><code>/api/memories</code></td><td>Public</td><td>Retrieve traveler reflections & photos</td></tr>
                <tr><td><span class="badge badge-post">POST</span></td><td><code>/api/trips</code></td><td>Protected</td><td>Add sanctuary to expedition logbook</td></tr>
            </tbody>
        </table>
        """
    },
    {
        "filename": "FRONTEND_STRUCTURE",
        "title": "Frontend Architecture & Core Functions Documentation",
        "arabic_title": "توثيق استراكشر الفرونت إند ودوال الحالة والخدمات",
        "subtitle": "Vite, React 19, Tailwind CSS, CARTO Voyager Maps & Responsive Architecture",
        "content_html": """
        <h2>1. Architecture & Design System</h2>
        <p>The frontend of <strong>Echo Egypt</strong> is engineered with <strong>Vite</strong> and <strong>React 19</strong>, prioritizing instant rendering, fluid client-side navigation, and an evocative desert sand & teal visual aesthetic (`#FFF9EE`, `#006375`, `#FFDEA6`).</p>

        <div class="callout">
            <strong>Key Highlights:</strong> Centralized Axios interceptors for automatic JWT transmission, zero-lag CARTO Voyager map tiles, lazy-loaded administrative routes to keep main bundle under 250 kB gzipped, and custom responsive layouts.
        </div>

        <h2>2. Key Functions & State Logic Specifications</h2>
        <table>
            <thead>
                <tr>
                    <th style="width: 22%;">Function & Signature</th>
                    <th style="width: 20%;">Location (File)</th>
                    <th style="width: 28%;">Purpose & Logic</th>
                    <th style="width: 30%;">Key Features & Characteristics</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td><code>login(credentials)</code></td>
                    <td><code>context/AuthContext.jsx</code></td>
                    <td>Dispatches login request to <code>/api/auth/login</code>. Stores token and user object in local storage and state.</td>
                    <td>• Sets Axios default authorization header.<br>• Handles redirect to previous route.</td>
                </tr>
                <tr>
                    <td><code>fetchCurrentUser()</code></td>
                    <td><code>context/AuthContext.jsx</code></td>
                    <td>Verifies active session upon page refresh by querying <code>/api/auth/me</code>.</td>
                    <td>• Silent authentication check.<br>• Cleans expired tokens on 401 response.</td>
                </tr>
                <tr>
                    <td><code>addExperienceToTrip(exp)</code></td>
                    <td><code>services/tripManager.js</code></td>
                    <td>Adds selected sanctuary to user's active expedition logbook.</td>
                    <td>• Verifies authentication status.<br>• Prompts sign-in toast if anonymous.<br>• Prevents duplicate additions.</td>
                </tr>
                <tr>
                    <td><code>request(config) [Interceptor]</code></td>
                    <td><code>services/api.js</code></td>
                    <td>Axios request interceptor injecting authorization token on every outgoing request.</td>
                    <td>• Automatically injects <code>Authorization: Bearer &lt;token&gt;</code>.<br>• Handles multipart form data for uploads.</td>
                </tr>
                <tr>
                    <td><code>response(err) [Interceptor]</code></td>
                    <td><code>services/api.js</code></td>
                    <td>Axios response interceptor catching 401 Unauthorized responses.</td>
                    <td>• Clears invalid tokens.<br>• Redirects unauthenticated visitors to login.</td>
                </tr>
                <tr>
                    <td><code>ProtectedRoute({ children })</code></td>
                    <td><code>components/ProtectedRoute.jsx</code></td>
                    <td>Route wrapper guarding private traveler views (Profile, Trips, Saved).</td>
                    <td>• Preserves intended target URL in <code>location.state.from</code>.<br>• Shows subtle loading spinner during auth checks.</td>
                </tr>
                <tr>
                    <td><code>RoleGate({ role, children })</code></td>
                    <td><code>components/admin/RoleGate.jsx</code></td>
                    <td>Restricts administrative tools to users with matching administrative privileges.</td>
                    <td>• Prevents unauthorized viewing of analytics and database management tools.</td>
                </tr>
            </tbody>
        </table>

        <h2>3. Component Routing & Layout Architecture</h2>
        <pre>
frontend/src/
├── App.jsx                     # Router config with Suspense & Lazy routing
├── layouts/
│   ├── MainLayout.jsx          # Public navbar, main content, footer
│   └── AdminLayout.jsx         # Isolated admin dashboard sidebar & topbar
├── context/
│   └── AuthContext.jsx         # Global user session & auth dispatchers
├── services/
│   ├── api.js                  # Unified Axios instance with interceptors
│   └── tripManager.js          # Expedition logbook business logic
└── pages/
    ├── Home.jsx                # Main landing experience
    ├── AiCurator.jsx           # AI travel curator chat interface
    ├── Experiences.jsx         # Catalog search & interactive map
    ├── Profile.jsx             # User dashboard & journey logbook
    └── admin/                  # Lazy-loaded administration bundle
        </pre>
        """
    },
    {
        "filename": "PROFILE_DOCUMENTATION",
        "title": "Profile Module & Function Specifications",
        "arabic_title": "توثيق بروفايل المستخدم والمكونات والدوال البرمجية",
        "subtitle": "User Journeys, Expedition Logbook, Memories Management & Avatar Uploads",
        "content_html": """
        <h2>1. Overview of Profile Experience</h2>
        <p>The <strong>Profile Module</strong> is the traveler's personal sanctuary and digital logbook. It organizes their ongoing and completed journeys, preserved memories, and bookmarked sanctuaries, while providing smooth profile customization tools.</p>

        <h2>2. Detailed Functions Breakdown & Specifications</h2>
        <table>
            <thead>
                <tr>
                    <th style="width: 22%;">Function & Signature</th>
                    <th style="width: 20%;">Location (File)</th>
                    <th style="width: 28%;">Purpose & Logic</th>
                    <th style="width: 30%;">Key Features & Characteristics</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td><code>calculateStats(trips, mems)</code></td>
                    <td><code>components/profile/ProfileHero.jsx</code></td>
                    <td>Calculates traveler milestones: total expeditions completed, memories preserved, and saved sanctuaries.</td>
                    <td>• Recomputes reactively on state updates.<br>• Renders elegant counter pills with icons.</td>
                </tr>
                <tr>
                    <td><code>handleFileChange(e)</code></td>
                    <td><code>components/EditProfileModal.jsx</code></td>
                    <td>Processes avatar image file selection from traveler's local device.</td>
                    <td>• Generates instant preview via <code>URL.createObjectURL</code>.<br>• Validates file type (JPEG, PNG, WebP) and size.</td>
                </tr>
                <tr>
                    <td><code>handleSubmit(e)</code></td>
                    <td><code>components/EditProfileModal.jsx</code></td>
                    <td>Encapsulates bio, name, and new avatar into <code>FormData</code> and dispatches update to backend.</td>
                    <td>• Dispatches <code>userApi.updateProfile()</code>.<br>• Synchronizes updated user state in <code>AuthContext</code>.<br>• Triggers success toast notification.</td>
                </tr>
                <tr>
                    <td><code>handleCancelTrip(tripId)</code></td>
                    <td><code>components/profile/ProfileTrips.jsx</code></td>
                    <td>Allows travelers to cancel an upcoming journey from their logbook.</td>
                    <td>• Displays confirmation modal before executing.<br>• Calls backend trip cancellation endpoint.<br>• Optimistically updates local trips list.</td>
                </tr>
                <tr>
                    <td><code>handleDeleteMemory(id)</code></td>
                    <td><code>components/profile/ProfileMemories.jsx</code></td>
                    <td>Deletes a personal memory reflection and photo from the traveler's journal.</td>
                    <td>• Soft or permanent deletion on backend.<br>• Updates memory count in hero card.</td>
                </tr>
                <tr>
                    <td><code>handleRemoveSaved(expId)</code></td>
                    <td><code>components/profile/ProfileSaved.jsx</code></td>
                    <td>Removes a bookmarked sanctuary from the traveler's saved collection.</td>
                    <td>• Updates bookmarks without full page reload.</td>
                </tr>
                <tr>
                    <td><code>getProfile(req, res, next)</code></td>
                    <td><code>backend/controllers/user.controller.js</code></td>
                    <td>Fetches comprehensive profile data including populated user trips and memories.</td>
                    <td>• Sanitizes output (excludes password & internal flags).</td>
                </tr>
                <tr>
                    <td><code>updateProfile(req, res, next)</code></td>
                    <td><code>backend/controllers/user.controller.js</code></td>
                    <td>Updates user bio, display name, and avatar image via Cloudinary upload.</td>
                    <td>• Automatically uploads photo to Cloudinary.<br>• Updates MongoDB user document.</td>
                </tr>
            </tbody>
        </table>

        <h2>3. Component Architecture & Tabs</h2>
        <ul>
            <li><strong>ProfileHero:</strong> Avatar presentation, traveler badge, account creation date, and milestone statistics.</li>
            <li><strong>ProfileTabs:</strong> Tab navigation between Expeditions (<code>trips</code>), Memories (<code>memories</code>), and Bookmarks (<code>saved</code>).</li>
            <li><strong>EditProfileModal:</strong> Frosted glass modal with live photo preview and form validation.</li>
        </ul>
        """
    },
    {
        "filename": "HOME_DOCUMENTATION",
        "title": "Home Page Architecture & Functions Documentation",
        "arabic_title": "توثيق الصفحة الرئيسية (Home Page) وأهم الدوال البرمجية",
        "subtitle": "Search Engine, Mood Selector, Living Memories Engine & Sanctuary Catalog",
        "content_html": """
        <h2>1. Home Page Philosophy & Flow</h2>
        <p>The Home page welcomes travelers with an atmospheric and serene presentation of Egypt's hidden wonders. It avoids commercial clutter, offering intuitive mood-based filtering, narrative storytelling, and instantaneous search.</p>

        <h2>2. Key Functions & Hook Specifications (`useHomeData.js`)</h2>
        <table>
            <thead>
                <tr>
                    <th style="width: 22%;">Function & Signature</th>
                    <th style="width: 20%;">Location (File)</th>
                    <th style="width: 28%;">Purpose & Logic</th>
                    <th style="width: 30%;">Key Features & Characteristics</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td><code>triggerToast(msg, type)</code></td>
                    <td><code>hooks/useHomeData.js</code></td>
                    <td>Displays floating bottom toast feedback pill for actions like adding to trip or sharing links.</td>
                    <td>• Automatically clears after 3200ms.<br>• Supports visual variants (<code>'trip'</code>, <code>'share'</code>).</td>
                </tr>
                <tr>
                    <td><code>handleAddToTrip(exp)</code></td>
                    <td><code>hooks/useHomeData.js</code></td>
                    <td>Connects experience card bookmark button directly to <code>tripManager</code>.</td>
                    <td>• Checks if traveler is logged in.<br>• If unauthenticated, displays informative toast and guides to login.<br>• Triggers instant confirmation toast.</td>
                </tr>
                <tr>
                    <td><code>handleShare()</code></td>
                    <td><code>hooks/useHomeData.js</code></td>
                    <td>Copies current URL or story link to user clipboard using <code>navigator.clipboard.writeText</code>.</td>
                    <td>• Cross-browser clipboard support.<br>• Emits emerald toast confirmation.</td>
                </tr>
                <tr>
                    <td><code>filteredExperiences [Memo]</code></td>
                    <td><code>hooks/useHomeData.js</code></td>
                    <td>High-performance memoized filter scanning title, description, location, category, and mood tags.</td>
                    <td>• Matches against search query and active mood.<br>• Reactive to user typing without UI freeze.</td>
                </tr>
                <tr>
                    <td><code>scrollTo(sectionId)</code></td>
                    <td><code>hooks/useHomeData.js</code></td>
                    <td>Smoothly animates viewport scroll to specific page anchor (e.g. <code>'curated-experiences'</code>).</td>
                    <td>• Uses native <code>scrollIntoView({ behavior: 'smooth' })</code>.<br>• Handles offset for sticky navbar.</td>
                </tr>
                <tr>
                    <td><code>onSelectMood(mood)</code></td>
                    <td><code>components/MoodSelector.jsx</code></td>
                    <td>Toggles active mood chip from the 11 curated slow-travel themes.</td>
                    <td>• Clicking active mood resets to 'All'.<br>• Clears search query to display mood collection.</td>
                </tr>
                <tr>
                    <td><code>toggleAudio()</code></td>
                    <td><code>components/home/HomeStoryEngine.jsx</code></td>
                    <td>Controls playback of ambient background nature audio (Nile ripples, desert breeze).</td>
                    <td>• Toggles HTML5 Audio element with subtle volume fading.</td>
                </tr>
            </tbody>
        </table>

        <h2>3. The 11 Curated Mood Chips</h2>
        <p>MoodSelector provides 11 curated moods structured with responsive <code>flex-wrap</code>:</p>
        <div style="display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 16px 0;">
            <code>Sunset</code> <code>Beach</code> <code>Photography</code> <code>Adventure</code> 
            <code>Nature</code> <code>Relaxation</code> <code>History</code> <code>Golden Hour</code> 
            <code>Quiet Corners</code> <code>Slow Travel</code> <code>Food</code>
        </div>
        """
    },
    {
        "filename": "AI_CURATOR_DOCUMENTATION",
        "title": "AI Curator System & Functions Documentation",
        "arabic_title": "توثيق نظام الذكاء الاصطناعي (AI Curator) وأهم الدوال البرمجية",
        "subtitle": "Google Gemini Integration, Multimodal Visual Search, Day Itinerary Formatter & CSS Wave Engine",
        "content_html": """
        <h2>1. System Persona & Core Capabilities</h2>
        <p>The <strong>Echo AI Curator</strong> embodies the persona of the <em>Memory Museum Curator & Slow Travel Guide (أمين متحف الذاكرة والسفر الهادئ)</em>. It combines natural language itinerary planning with multimodal photographic exploration and live database sanctuary matching with EGP pricing.</p>

        <h2>2. Key Functions Breakdown & Specifications</h2>
        <table>
            <thead>
                <tr>
                    <th style="width: 22%;">Function & Signature</th>
                    <th style="width: 20%;">Location (File)</th>
                    <th style="width: 28%;">Purpose & Logic</th>
                    <th style="width: 30%;">Key Features & Characteristics</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td><code>callGemini(contents, config)</code></td>
                    <td><code>backend/controllers/ai.controller.js</code></td>
                    <td>Core communication engine querying Google Gemini API endpoints.</td>
                    <td>• <strong>Model Fallback Priority:</strong> <code>gemini-3.5-flash-lite</code> → <code>gemini-flash-lite-latest</code> → <code>gemini-3.5-flash</code>.<br>• Resilient error catching and timeout fallback.</td>
                </tr>
                <tr>
                    <td><code>curateTrip(req, res, next)</code></td>
                    <td><code>backend/controllers/ai.controller.js</code></td>
                    <td>Curates multi-day bespoke itineraries matching budget, duration, and pace.</td>
                    <td>• <strong>Strict Language Detection:</strong> Guarantees 100% Arabic or English output based on prompt language.<br>• Injects active database sanctuaries.</td>
                </tr>
                <tr>
                    <td><code>exploreVisual(req, res, next)</code></td>
                    <td><code>backend/controllers/ai.controller.js</code></td>
                    <td>Multimodal endpoint analyzing traveler's uploaded monument or landscape photograph.</td>
                    <td>• Recognizes architectural styles & geographical features.<br>• Recommends living sanctuaries with live EGP prices.</td>
                </tr>
                <tr>
                    <td><code>craftStory(req, res, next)</code></td>
                    <td><code>backend/controllers/ai.controller.js</code></td>
                    <td>Transforms raw traveler notes into poetic literary reflections for the memory museum.</td>
                    <td>• Formats title, narrative story, and slow-travel quote.</td>
                </tr>
                <tr>
                    <td><code>handleSend(customPrompt)</code></td>
                    <td><code>frontend/src/hooks/useAiChat.js</code></td>
                    <td>Dispatches user input to appropriate route based on active mode (curate, story, or visual).</td>
                    <td>• Handles multimodal FormData when image is attached.<br>• Optimistically updates chat messages.<br>• Auto-scrolls to latest bubble.</td>
                </tr>
                <tr>
                    <td><code>handleImageSelect(e)</code></td>
                    <td><code>frontend/src/hooks/useAiChat.js</code></td>
                    <td>Processes photo selection from floating input dock.</td>
                    <td>• Creates thumbnail object URL.<br>• Automatically switches active mode to <code>'visual'</code>.</td>
                </tr>
                <tr>
                    <td><code>cleanAsterisks(text)</code></td>
                    <td><code>components/ai/AiMessageFormatter.jsx</code></td>
                    <td>Eliminates unformatted raw double asterisks (<code>**</code>) from markdown text.</td>
                    <td>• Guarantees crisp visual presentation without unsightly raw syntax.</td>
                </tr>
                <tr>
                    <td><code>formatDayCards(content)</code></td>
                    <td><code>components/ai/AiMessageFormatter.jsx</code></td>
                    <td>Parses day headers (e.g., <code>Day 1:</code>, <code>اليوم الأول:</code>) into elevated itinerary cards.</td>
                    <td>• Adds golden calendar icon.<br>• Splits Morning/Afternoon/Evening onto separate lines.</td>
                </tr>
            </tbody>
        </table>

        <h2>3. Custom CSS Wave & Animation Engine</h2>
        <pre>
/* Animated Nile River Flow */
@keyframes nileFlow {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}
.animate-nile { animation: nileFlow 5.5s linear infinite; }
.animate-nile-delayed { animation: nileFlow 4.2s linear infinite reverse; }

/* Celestial Bobbing Animation */
@keyframes artFloat {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}
.animate-art-float { animation: artFloat 4s ease-in-out infinite; }
        </pre>
        """
    }
]

def generate_html_file(doc):
    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{doc['title']} — Echo Egypt</title>
    <style>{CSS_STYLES}</style>
</head>
<body>
    <div class="header-banner">
        <div class="brand-tag">Echo Egypt Documentation & Architecture</div>
        <h1>{doc['title']}</h1>
        <div style="font-size: 14px; font-weight: 700; color: #FFDEA6; margin-bottom: 4px;">{doc['arabic_title']}</div>
        <p class="subtitle">{doc['subtitle']}</p>
    </div>

    {doc['content_html']}

    <div class="footer-info">
        <div><strong>Echo Egypt (إيكو إيجبت)</strong> — Technical Documentation Suite</div>
        <div>Generated: November 2026 | Verified Production Spec</div>
    </div>
</body>
</html>"""
    
    html_path = os.path.join(DOCS_DIR, f"{doc['filename']}.html")
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(html_content)
    return html_path

def convert_to_pdf(html_path, pdf_path):
    file_url = "file:///" + html_path.replace("\\", "/")
    cmd = [
        CHROME_PATH,
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--run-all-compositor-stages-before-draw",
        f"--print-to-pdf={pdf_path}",
        file_url
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    return os.path.exists(pdf_path) and os.path.getsize(pdf_path) > 0

def main():
    print("Generating comprehensive documentation HTML and PDF files...")
    results = []
    for doc in DOCS:
        html_file = generate_html_file(doc)
        pdf_file = os.path.join(DOCS_DIR, f"{doc['filename']}.pdf")
        success = convert_to_pdf(html_file, pdf_file)
        size_kb = round(os.path.getsize(pdf_file) / 1024, 1) if success else 0
        results.append({
            "name": doc['filename'],
            "success": success,
            "size_kb": size_kb,
            "pdf_path": pdf_file
        })
        print(f"-> {doc['filename']}.pdf: {'SUCCESS' if success else 'FAILED'} ({size_kb} KB)")
        # Clean up temp HTML
        if os.path.exists(html_file):
            os.remove(html_file)

    print("\nSummary:")
    print(json.dumps(results, indent=2))

if __name__ == "__main__":
    main()
