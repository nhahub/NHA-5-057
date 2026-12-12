<div align="center">

# ECHO EGYPT

**Experience Egypt Through Real Memories.**
<br />
*An Interactive Tourism, Curated Stays, AI Trip Curator, and Traveler Memories Platform*

<p align="center">
  <a href="https://echo-egypt.vercel.app" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/Live_Demo-echo--egypt.vercel.app-006375?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
  </a>
</p>

[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

<br />

<img src="./Echo_Egypt_Infographic.png" alt="ECHO Egypt Platform Infographic" width="100%" />

*Discover Egypt through real memories, meaningful experiences, and stories from travelers who lived them.*

</div>

---

## About The Project

**ECHO Egypt** is a full-stack interactive tourism and travel discovery platform built to help travelers explore Egypt beyond generic checklists.

Many travelers struggle with fragmented travel information, unverified place recommendations, and disconnected itinerary tools. ECHO Egypt brings together curated Egyptian experiences, live stays and places discovery, AI-powered trip planning, community traveler memories, and a role-gated moderation and administration portal in one unified platform.

The platform connects travelers with authentic local stories while equipping administrators and moderators with full operational visibility, configurable platform settings, and audit logging.

---

## Project Objectives

- Connect travelers with curated, authentic experiences across Egyptian governorates.
- Simplify place and accommodation discovery with interactive maps and real imagery.
- Provide AI-assisted trip curation and personalized itinerary building.
- Empower travelers to plan trips, track visited stops, manage budgets, and archive journeys.
- Enable community-driven traveler memories with moderation and reporting workflows.
- Support role-based administration, platform maintenance controls, and full auditability.

---

## Key Features

### Experiences & Discovery
- Browse and search curated experiences (`/experiences`, `/experiences/:id`).
- Unified **Curated Mood Palette** and **FilterBar** (governorate, budget, duration, and live sorting: Featured, Price Low/High, Top Rated).
- Detailed experience pages with itinerary stops, interactive map previews, narrative sections, concierge booking flow, and related experiences.
- Global search across experiences, stays, and memories (`/search`).

### Stays & Places
- Interactive map and grid views (`/stays-and-places`) powered by Google Places and Wikimedia/Pexels image fallbacks with server-side caching (`HotelCache`).
- Filter by governorate, category, and place style.
- Save places to personal collections or add them directly into active trips.

### AI Trip Curator
- Gemini-powered conversational trip assistant (`/ai-curator`) accessible from the Navbar and Trips page.
- Generates personalized Egypt itineraries based on travel mood, duration, and interests.

### Trips, Progress & Archive
- Create and manage multi-stop trips (`/trips`).
- Track live trip progress (`/trips/:tripId/progress`) with visited stops, trip notes, expense tracking, and stop reviews.
- Review completed journeys in the Trip Archive (`/trips/:tripId/archive`).

### Traveler Memories
- Browse community travel stories and photo reflections (`/memories`, `/memories/:id`).
- Publish new memories with multi-image uploads (`/memories/create`).
- Like, reflect, and moderate community stories.

### Reports & Support Center
- Submit field reports with optional photo evidence (`/reports`) and track review status.
- Public **Support & Help Center** (`/support`) with topic selection, FAQ accordion, and ticket reference generation routed directly to the Admin Support Inbox.

### Administration & Moderation Portal
- Role-gated portal (`/admin`) with dedicated views for `admin` and `reporter` roles.
- **Dashboard (`/admin`)**: Platform metrics, activity overview, and quick operational widgets.
- **Support Inbox (`/admin/support`)**: Manage and respond to user support tickets.
- **Reports Queue (`/admin/reports`)**: Review traveler field reports with photo evidence previews.
- **Content Management**: Manage Experiences, Categories, Memories, Trips, and Users.
- **Platform Settings (`/admin/settings`)**: Configure announcement banners, homepage hero slides, profile cover, team leaderboard & LinkedIn directory, maintenance mode, currency, and booking toggles.
- **Audit Log (`/admin/audit-log`)**: Track administrative and moderation actions.

### User Experience & Localization
- Responsive layout across desktop, tablet, and mobile viewports.
- Searchable main-language website switcher in the Navbar and mobile drawer supporting 16 major world languages.
- Interactive Leaflet maps with custom markers and governorate boundaries.
- Saved collection management (`/saved`) and traveler profiles (`/profile`, `/profile/edit`).

---

## User Roles & Permissions

ECHO Egypt uses JWT authentication and role-based access control (`protect`, `restrictTo`) to manage access across user and administrative features.

| Role | Responsibilities |
| :--- | :--- |
| **User (Traveler)** | Explore experiences and places, use AI Trip Curator, plan and track trips, publish memories, save items, submit reports, and contact support. |
| **Reporter** | Access moderation views for reports and support workflows as permitted by role-gated admin routes and maintenance bypass rules. |
| **Admin** | Full platform administration: manage users, roles, experiences, categories, memories, trips, reports, support inbox, platform settings, maintenance mode, and audit logs. |

---

## System Architecture

ECHO Egypt separates the client SPA, REST API server, and shared geographical data within a unified repository.

### Project Structure

```text
Echo Egypt/
├── backend/
│   ├── api/
│   │   └── index.js         # Vercel serverless entry point
│   ├── src/
│   │   ├── config/          # Cloudinary, CORS, MongoDB connection
│   │   ├── controllers/     # 14 controllers (auth, user, experience, hotel, memory, trip, report, support, ai, admin, audit, setting, upload, weather)
│   │   ├── middleware/      # JWT protect / optionalAuth, restrictTo, rate-limit, maintenance guard, upload, error handler
│   │   ├── models/          # 12 Mongoose models
│   │   ├── routes/          # 14 Express route groups mounted under /api/*
│   │   ├── services/        # Cloudinary upload & external service helpers
│   │   ├── utils/           # Helpers, guards, audit logger, Egypt bounds/governorates
│   │   ├── app.js           # Express app & route mounting
│   │   └── server.js        # Local HTTP server entry point
│   ├── vercel.json
│   └── package.json
├── frontend/
│   ├── public/              # Static assets, logo, hero images
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/      # Navbar, NavbarParts, LanguageSwitcher, Footer, PageEyebrow, ProtectedRoute
│   │   │   ├── common/      # FilterBar, MoodSelector, ExperienceCard, MemoryCard, MapPreview, SavedCards
│   │   │   ├── modals/      # ConciergeBookingModal, PreferencesModal, ReportModal, SignOutConfirmModal
│   │   │   └── ...          # Domain folders: admin/, ai/, experience/, home/, memory/, places/, profile/, reports/, trips/
│   │   ├── context/         # AuthContext
│   │   ├── data/            # Locations, governorate geometry, AI modes, hero defaults
│   │   ├── hooks/           # Custom hooks (useExplore, useTrips, useSaved, useReports, admin/*, places/*)
│   │   ├── layouts/         # MainLayout, AuthLayout, AdminLayout, AdminAccess, RoleGate
│   │   ├── maintenance/     # Maintenance mode shell & provider
│   │   ├── pages/           # User pages & Admin pages
│   │   ├── services/        # api.js (Axios + JWT), admin.service.js, report.service.js, savedManager, tripManager
│   │   └── utils/           # Security, formatting, duration/pricing & trip helpers
│   ├── index.html
│   ├── vite.config.js
│   ├── vercel.json
│   └── package.json
├── docs/                    # Technical documentation, presentation & research PDFs
├── shared/                  # Shared Egypt governorates & localities JSON
├── Echo_Egypt_Infographic.png
├── package.json             # Root scripts (install:all, dev, start, build)
└── README.md
```

### Architecture Overview

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| **Frontend** | React 19 & Vite 8 | Single-page application, routing, interactive UI, and state management |
| **Styling** | Tailwind CSS 4 | Responsive design system, warm cream/gold/nile-blue theme |
| **Maps** | Leaflet & React-Leaflet | Interactive maps for places, experiences, and trip planning |
| **Backend** | Node.js & Express 5 | RESTful APIs, validation, RBAC, and business logic |
| **Database** | MongoDB & Mongoose 9 | Persistent application data and schema modeling |
| **Media Storage** | Cloudinary & Multer | Image uploads, storage, and asset management |
| **AI & Places** | Google Gemini & Google Places | AI itinerary curation and live place/stay discovery |
| **Deployment** | Vercel | Serverless API hosting (`echo-egypt-api`) and SPA hosting (`echo-egypt`) |

---

## Technology Stack

### Frontend
- React 19
- Vite 8
- React Router DOM 7
- Tailwind CSS 4
- Axios
- Leaflet & React-Leaflet
- Lucide React

### Backend
- Node.js (18+)
- Express 5
- MongoDB & Mongoose 9
- JSON Web Tokens (`jsonwebtoken`, `express-jwt`)
- `bcrypt`
- Multer & Cloudinary
- Nodemailer
- Morgan & CORS

### External Integrations
- **MongoDB** — Primary database
- **Cloudinary** — Image and media asset hosting
- **Google Gemini API** — AI Trip Curator itinerary generation
- **Google Places API & Pexels** — Stays and places discovery with image fallback
- **Google Auth (`googleapis`)** — Google OAuth ID token verification
- **Google Translate** — Client-side multi-language switching

---

## Authentication & Security

- **Authentication**: Email/password registration and login, Google Sign-In ID token verification, JWT token issuance and verification, and password hashing with `bcrypt`.
- **Authorization**: Route-level protection (`protect`, `optionalAuth`), role-based restriction (`restrictTo`), resource ownership checks, and maintenance-mode guard middleware.
- **Security Measures**: API rate limiting, strict CORS origin configuration, centralized error handling, environment-based secret management, and admin audit logging.

---

## Core Workflows

### 1. Experience & Place Discovery
1. A traveler browses `/experiences` or `/stays-and-places` using mood, governorate, budget, and duration filters.
2. Places queries check `HotelCache` in MongoDB before calling external Google Places / fallback image APIs.
3. Travelers can save items to their collection or inspect full itineraries and maps.

### 2. Trip Planning & Progress
1. A traveler creates a trip (manually, from saved places, or via the AI Trip Curator).
2. During the trip (`/trips/:tripId/progress`), the traveler logs visited stops, expenses, notes, and reviews.
3. Completed trips can be moved to and reviewed in `/trips/:tripId/archive`.

### 3. Moderation, Support & Maintenance
1. Travelers submit field reports with optional photo evidence or support tickets via `/support`.
2. Staff review queues in `/admin/reports` and `/admin/support`, with actions recorded in `AuditLog`.
3. Admins can toggle platform maintenance mode, announcement banners, hero slides, and the homepage Team Leaderboard from `/admin/settings`.

---

## Database Design

ECHO Egypt uses MongoDB with **12 Mongoose models** in `backend/src/models/`:

| Domain | Models |
| :--- | :--- |
| **Identity & Access** | `User` |
| **Experiences & Categories** | `Experience`, `Category` |
| **Places & Media** | `HotelCache`, `ImageAsset` |
| **Trips & Memories** | `Trip`, `Memory` |
| **Moderation & Support** | `Report`, `SupportMessage` |
| **Platform & Auditing** | `Setting`, `AuditLog` |
| **Analytics / Weather** | Additional model definitions in `backend/src/models/` |

---

## Installation & Local Development

### Prerequisites
- Node.js 18+
- npm
- MongoDB instance (local or Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/AbdElazizElsadany5/ECHO-Project.git
cd "Echo Egypt"
```

### 2. Install Dependencies

Install root, backend, and frontend dependencies in one command:

```bash
npm run install:all
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` inside both `backend/` and `frontend/`, then fill in your credentials (see **Environment Configuration** below).

### 4. Run in Development

Starts both the Express backend (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

### 5. Build Frontend for Production

```bash
npm run build
```

---

## Environment Configuration

### Backend (`backend/.env`)

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb://127.0.0.1:27017/echo_egypt

JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d

GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

FRONTEND_URL=http://localhost:5173
CORS_ORIGINS=
RATE_LIMIT_DISABLED=false

GEMINI_API_KEY=your_gemini_api_key_here
GOOGLE_PLACES_API_KEY=your_google_places_api_key_here
PEXELS_API_KEY=your_pexels_api_key_here
```

### Frontend (`frontend/.env`)

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

**Security Notes:**
- Never commit `.env` files or API secrets.
- Keep `JWT_SECRET`, `GEMINI_API_KEY`, `CLOUDINARY_API_SECRET`, and database URIs strictly server-side.

---

## Documentation

Additional project documentation and academic deliverables are available inside the `docs/` directory:

- `docs/ECHO_Egypt_Technical_Documentation.pdf`
- `docs/ECHO-Egypt-Presentation.pptx`
- `docs/Requirements_Gathering.pdf`
- `docs/Project_Planning___Management_.pdf`
- `docs/Literature_Review.pdf`

---

<div align="center">
  <strong>ECHO Egypt</strong> — Experience Egypt Through Real Memories.
  <br />
  <sub>Built for travelers, storytellers, and explorers &bull; 2026</sub>
</div>
