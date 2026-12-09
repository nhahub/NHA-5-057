<div align="center">

# 🏛️ ECHO EGYPT | إيكو إيجيبت

<p align="center">
  <strong>منصة سياحية تفاعلية لاستكشاف التجارب والذكريات وتخطيط الرحلات في مصر مع لوحة تحكم إدارية متكاملة</strong>
  <br />
  <em>Interactive Tourism, Curated Stays, AI Trip Curator & Memories Platform</em>
</p>

<p align="center">
  <a href="https://echo-egypt.vercel.app" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/🌐_Live_Demo-echo--egypt.vercel.app-006375?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
  </a>
</p>

[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

</div>

---

## ✨ Key Features

- **Explore Sanctuaries (`/experiences`)**: Search, unified **Curated Mood Palette**, and **FilterBar** (governorate, budget, duration, and live sorting: Featured, Price Low/High, Top Rated).
- **Stays & Places (`/stays-and-places`)**: Interactive map & grid views powered by Google Places + Wikimedia photos, with save-to-collection and add-to-trip flows.
- **AI Trip Curator (`/ai-curator`)**: Gemini-powered itinerary assistant accessible from the Navbar pill and Trips page.
- **Trips & Progress (`/trips`, `/trips/:tripId/progress`, `/trips/:tripId/archive`)**: Map-based trip planner, visited stops log, budget tracking, and trip archive.
- **Traveler Memories (`/memories`, `/memories/:id`, `/memories/create`)**: Community photo stories and reflections with moderation support.
- **Traveler Reports & Support (`/reports`, `/support`)**:
  - Field reports with optional photo evidence (`report.controller.js`) and status tracking.
  - Public **Support & Help Center** (`/support`) with topic selection, FAQ accordion, and ticket reference generation routed directly to the Admin Support Inbox.
- **Admin & Moderation Portal (`/admin`)**:
  - Role-gated access (`admin` & `reports_manager`).
  - **Support Inbox (`/admin/support`)**, **Reports Queue (`/admin/reports`)** with photo evidence preview, **Trips**, **Memories**, **Experiences**, **Categories**, **Users**, **Platform Settings**, and **Audit Log**.

---

## 🏗️ Project Structure

```text
Echo Egypt/
├── backend/
│   └── src/
│       ├── config/          # Cloudinary, CORS, MongoDB connection
│       ├── controllers/     # 14 controllers (auth, user, experience, hotel, memory, trip, report, support, ai, admin, audit, setting, upload)
│       ├── middleware/      # JWT protect / optionalAuth, restrictTo, rate-limit, maintenance guard, upload, error handler
│       ├── models/          # 11 Mongoose models (User, Experience, HotelCache, Memory, Trip, Report, SupportMessage, Category, Setting, ImageAsset, AuditLog)
│       ├── routes/          # 13 Express route groups mounted under /api/*
│       ├── services/        # Cloudinary upload service
│       ├── utils/           # Helpers, guards, audit logger, Egypt bounds/governorates
│       ├── app.js           # Express app & route mounting
│       └── server.js        # Server entry point
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── layout/      # Navbar, NavbarParts, Footer, PageEyebrow, ProtectedRoute
│       │   ├── common/      # FilterBar, MoodSelector, ExperienceCard, MemoryCard, MapPreview, SavedCards
│       │   ├── modals/      # ConciergeBookingModal, PreferencesModal, ReportModal, SignOutConfirmModal
│       │   └── ...          # Domain folders: admin/, ai/, home/, memory/, places/, profile/, trips/
│       ├── context/         # AuthContext
│       ├── data/            # Locations, governorate geometry, AI modes, hero defaults
│       ├── hooks/           # Custom hooks (useExplore, useTrips, useSaved, useReports, admin/*, places/*)
│       ├── layouts/         # MainLayout, AuthLayout, AdminLayout, AdminAccess, RoleGate
│       ├── maintenance/     # Maintenance mode shell & provider
│       ├── pages/           # 18 user pages + 13 admin pages
│       ├── services/        # api.js (Axios + JWT), admin.service.js, report.service.js, savedManager, tripManager
│       └── utils/           # Security, formatting, duration/pricing & trip helpers
├── docs/                    # Technical documentation, research PDFs & Echo_Egypt_Infographic.png
├── scripts/
│   └── wait-for-backend.js  # Waits for backend readiness before starting Vite
├── shared/                  # Shared Egypt governorates & localities JSON
└── package.json             # Root scripts (install:all, dev, start, build)
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Run in Development (Backend + Frontend)
```bash
npm run dev
```

### 3. Build Frontend for Production
```bash
npm run build
```

---

<div align="center">
  <sub>تم التطوير لمشروع <strong>ECHO Egypt</strong> 🇪🇬 • 2026</sub>
</div>
