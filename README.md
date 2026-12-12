<div align="center">

# ECHO EGYPT

**Experience Egypt Through Real Memories.**
*An Interactive Tourism, Curated Stays, AI Trip Curator &amp; Traveler Memories Platform*

<p align="center">
  <a href="https://echo-egypt.vercel.app" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/Live_Demo-echo--egypt.vercel.app-006375?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
  </a>
</p>

[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

</div>

---

## ECHO Egypt Infographic

<p align="center">
  <img src="./Echo_Egypt_Infographic.png" alt="ECHO Egypt Platform Infographic" width="100%" />
</p>

*Turning Real Traveler Stories into Curated Egyptian Journeys.*

---

## About The Project

**ECHO Egypt** is a full-stack interactive tourism and travel discovery platform designed to connect travelers with authentic Egyptian experiences, curated stays and places, real traveler memories, and AI-powered trip planning.

Traditional travel platforms often present generic listings without local context, real community stories, or unified planning tools. ECHO Egypt brings together curated experiences across Egyptian governorates, interactive map exploration, a Gemini-powered AI Trip Curator, structured trip management, community memories, and an integrated moderation and administration portal.

---

## Project Objectives

- Connect travelers with curated Egyptian experiences, hidden sanctuaries, and local stays across all governorates.
- Enable story-driven discovery through verified traveler memories, reflections, and photo chronicles.
- Provide an intelligent, Egypt-grounded AI Trip Curator for personalized itinerary generation.
- Deliver end-to-end trip planning with interactive maps, visited stops tracking, budgets, notes, and trip archives.
- Support role-based administration, field report moderation, support ticketing, and live platform configuration.
- Offer accessible multi-language browsing across major world languages.

---

## Key Features

### Authentication & Traveler Profiles
- Email/password registration and login with JWT authentication.
- Google OAuth sign-in via Google ID token verification.
- Traveler profile management (`/profile`, `/profile/edit`) with customizable cover and avatar uploads.
- Role-based access control (`user`, `reporter`, `admin`) and protected routes.

### Experiences & Stays Discovery
- **Explore Experiences (`/experiences`, `/experiences/:id`)**: Keyword search, unified **Curated Mood Palette**, and **FilterBar** (governorate, budget, duration, and sorting by Featured, Price Low/High, or Top Rated).
- **Stays & Places (`/stays-and-places`)**: Interactive map and grid views powered by Google Places API (New), Wikimedia, and Pexels image fallbacks, with save-to-collection and add-to-trip flows.
- **Weather Integration**: Live destination weather context on experience and planning views.

### AI Trip Curator
- **AI Curator (`/ai-curator`)**: Google Gemini-powered itinerary and travel assistant accessible from the Navbar and Trips page.
- Supports curated Egypt travel modes, personalized prompt suggestions, and itinerary guidance.

### Trips & Progress Tracking
- **Trips Planner (`/trips`, `/trips/:tripId/progress`, `/trips/:tripId/archive`)**: Create and manage custom itineraries across Egypt.
- Interactive Leaflet map-based route planning and Google Maps import support.
- Stop-by-stop progress tracking, trip notes, expense tracking, reviews, and completed trip archives.

### Traveler Memories
- **Memories (`/memories`, `/memories/:id`, `/memories/create`)**: Community photo stories and reflections linked to Egyptian experiences and locations.
- Multi-image gallery uploads via Cloudinary, likes, and moderation workflows.

### Reports & Support Center
- **Field Reports (`/reports`)**: Submit field reports with optional photo evidence and track review status.
- **Support & Help Center (`/support`)**: Public support portal with topic selection, FAQ accordion, and ticket submission routed directly to the Admin Support Inbox.

### Administration & Moderation Portal
- **Admin Dashboard (`/admin`)**: Role-gated portal for `admin` and `reporter` roles.
- **Support Inbox (`/admin/support`)** and **Reports Queue (`/admin/reports`)** with photo evidence inspection.
- **Experiences**, **Categories**, **Memories**, **Trips**, and **Users** management.
- **Platform Settings (`/admin/settings`)**: Manage homepage hero slides, profile cover, announcement banner, maintenance mode, and the Team Leaderboard & LinkedIn directory.
- **Audit Log (`/admin/audit-log`)**: Track administrative actions across platform resources.

### User Experience
- Responsive layout across desktop, tablet, and mobile viewports.
- **Multi-Language Switcher**: Searchable main-language website translator in the Navbar and mobile drawer.
- **Saved Collection (`/saved`)**: Quick bookmarking and management for experiences, stays, and places.

---

## User Roles & Permissions

ECHO Egypt uses role-based authorization (`protect` and `restrictTo` middleware) to control access across user and administrative features.

| Role | Responsibilities |
| :--- | :--- |
| `user` | Browse experiences and places, use AI Curator, manage personal trips, publish memories, save items, and submit reports or support tickets. |
| `reporter` | Standard traveler capabilities plus access to the moderation portal for reviewing field reports and support workflows. |
| `admin` | Full platform administration: manage users, roles, experiences, categories, memories, trips, reports, support inbox, platform settings, maintenance mode, and audit logs. |

---

## System Architecture

ECHO Egypt separates the React SPA frontend, Express REST API backend, and shared Egyptian governorate/locality data into a clean full-stack repository.

### Project Structure

```text
Echo Egypt/
├── backend/
│   ├── api/
│   │   └── index.js             # Vercel serverless entry point
│   └── src/
│       ├── config/              # Cloudinary, CORS, MongoDB connection
│       ├── controllers/         # 14 controllers (auth, user, experience, hotel, memory, trip, report, support, ai, admin, audit, setting, upload, weather)
│       ├── middleware/          # JWT protect/optionalAuth, restrictTo, rate-limit, maintenance guard, upload, error handler
│       ├── models/              # 12 Mongoose models
│       ├── routes/              # 14 Express route groups mounted under /api/*
│       ├── services/            # Cloudinary & external service helpers
│       ├── utils/               # Helpers, guards, audit logger, Egypt bounds/governorates
│       ├── app.js               # Express app & route mounting
│       └── server.js            # Local server entry point
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── layout/          # Navbar, NavbarParts, LanguageSwitcher, Footer, PageEyebrow, ProtectedRoute
│       │   ├── common/          # FilterBar, MoodSelector, ExperienceCard, MemoryCard, MapPreview, SavedCards
│       │   ├── modals/          # ConciergeBookingModal, PreferencesModal, ReportModal, SignOutConfirmModal
│       │   └── ...              # Domain folders: admin/, ai/, home/, memory/, places/, profile/, trips/
│       ├── context/             # AuthContext
│       ├── data/                # Locations, governorate geometry, AI modes, hero defaults
│       ├── hooks/               # Custom hooks (useExplore, useTrips, useSaved, useReports, admin/*, places/*)
│       ├── layouts/             # MainLayout, AuthLayout, AdminLayout, AdminAccess, RoleGate
│       ├── maintenance/         # Maintenance mode shell & provider
│       ├── pages/               # 18 user pages + 13 admin pages
│       ├── services/            # api.js (Axios + JWT), admin.service.js, report.service.js, savedManager, tripManager
│       └── utils/               # Security, formatting, duration/pricing & trip helpers
├── docs/                        # Technical documentation, presentation & research PDFs
├── scripts/
│   └── wait-for-backend.js      # Waits for backend readiness before starting Vite
├── shared/                      # Shared Egypt governorates & localities JSON
├── Echo_Egypt_Infographic.png   # Platform overview infographic
├── package.json                 # Root scripts (install:all, dev, start, build)
└── README.md
```

### Architecture Overview

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| Frontend | React 19 &amp; Vite 8 | Single-page application, routing, and traveler/admin interfaces |
| Styling &amp; Maps | Tailwind CSS &amp; Leaflet | Responsive design system and interactive Egypt maps |
| Backend | Node.js &amp; Express 5 | REST APIs, authentication, business logic, and moderation |
| Database | MongoDB &amp; Mongoose 9 | Persistent application data and schema validation |
| AI Engine | Google Gemini API | AI Trip Curator itinerary generation |
| Places &amp; Media | Google Places, Wikimedia, Pexels &amp; Cloudinary | Stays/places discovery and image asset hosting |

---

## Technology Stack

### Frontend
- React 19
- Vite 8
- React Router
- Tailwind CSS
- Axios
- Leaflet / React Leaflet
- Lucide React

### Backend
- Node.js
- Express 5
- MongoDB &amp; Mongoose 9
- JSON Web Tokens (JWT)
- bcryptjs
- Multer
- Helmet, CORS &amp; Express Rate Limit

### External Integrations

| Service | Purpose |
| :--- | :--- |
| MongoDB | Primary database storage |
| Cloudinary | Image upload and media optimization |
| Google Gemini | AI Trip Curator itinerary generation |
| Google OAuth | Google ID token authentication |
| Google Places &amp; Pexels | Stays, places, and fallback imagery |

---

## Authentication &amp; Security

- **Authentication**: Email/password login, Google ID token verification, JWT signing with configurable expiration (`JWT_EXPIRES_IN`), and `bcryptjs` password hashing.
- **Authorization**: Route-level `protect` and `restrictTo` middleware, role-gated admin routes, and resource ownership checks.
- **Security Measures**: Environment-based secret management, `helmet` security headers, CORS origin allowlisting (`CORS_ORIGINS`), API rate limiting, file upload validation, and maintenance mode guard middleware.

---

## Database Design

ECHO Egypt uses MongoDB with Mongoose ODM across **12 models**:

| Domain | Models |
| :--- | :--- |
| Identity | `User` |
| Discovery &amp; Content | `Experience`, `Category`, `HotelCache`, `Memory` |
| Planning | `Trip` |
| Moderation &amp; Support | `Report`, `SupportMessage` |
| System &amp; Assets | `Setting`, `ImageAsset`, `AuditLog` |

---

## Installation &amp; Local Development

### Prerequisites
- Node.js (v18+)
- npm
- MongoDB (local instance or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/AbdElazizElsadany5/ECHO-Project.git
cd "Echo Egypt"
```

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Configure Environment Variables
Create `.env` files in `backend/` and `frontend/` based on `backend/.env.example` and `frontend/.env.example`.

### 4. Run in Development (Backend + Frontend)

```bash
npm run dev
```

Or run each service separately:

```bash
npm run backend
npm run frontend
```

### 5. Build Frontend for Production

```bash
npm run build
```

### 6. Access the Application

| Service | URL |
| :--- | :--- |
| Live Frontend | https://echo-egypt.vercel.app |
| Live Backend API | https://echo-egypt-api.vercel.app/api |
| Local Frontend | http://localhost:5173 |
| Local Backend API | http://localhost:5000/api |

---

## Environment Configuration

### Backend Variables (`backend/.env`)

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb://127.0.0.1:27017/echo_egypt

JWT_SECRET=
JWT_EXPIRES_IN=7d

GOOGLE_CLIENT_ID=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

FRONTEND_URL=http://localhost:5173
CORS_ORIGINS=
RATE_LIMIT_DISABLED=false

GEMINI_API_KEY=
GOOGLE_PLACES_API_KEY=
PEXELS_API_KEY=
```

### Frontend Variables (`frontend/.env`)

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=
```

**Security Notes:**
- Never commit `.env` files or API secrets to version control.
- Keep JWT secrets, database URIs, and third-party API keys strictly on the backend.

---

## Documentation

Additional project documentation is available in the `docs/` directory:

- `ECHO_Egypt_Technical_Documentation.pdf`
- `ECHO-Egypt-Presentation.pptx`
- `Requirements_Gathering.pdf`
- `Project_Planning___Management_.pdf`
- `Literature_Review.pdf`

---

## About ECHO Egypt

ECHO Egypt aims to make exploring Egypt more personal and authentic by connecting travelers with real memories, curated experiences, and intelligent trip planning tools in one unified platform.

**ECHO Egypt — Experience Egypt Through Real Memories.**
