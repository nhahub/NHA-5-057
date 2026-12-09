import React, { Suspense, useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';

// Main Pages (Home, Login, Profile eager for instant auth transitions; secondary routes lazy-loaded)
import Home from './pages/Home';
import Login from './pages/Login';
import Profile from './pages/Profile';
import MaintenanceShell from './maintenance/MaintenanceShell';

const EditProfile = React.lazy(() => import('./pages/EditProfile'));
const Memories = React.lazy(() => import('./pages/Memories'));
const MemoryDetails = React.lazy(() => import('./pages/MemoryDetails'));
const CreateMemory = React.lazy(() => import('./pages/CreateMemory'));
const Trips = React.lazy(() => import('./pages/Trips'));
const Saved = React.lazy(() => import('./pages/Saved'));
const AiCurator = React.lazy(() => import('./pages/AiCurator'));
const StaysAndPlaces = React.lazy(() => import('./pages/StaysAndPlaces'));

// Experiences & Exploration Pages
const Explore = React.lazy(() => import('./pages/Explore'));
const ExperienceDetails = React.lazy(() => import('./pages/ExperienceDetails'));
const SearchResults = React.lazy(() => import('./pages/SearchResults'));
const TripProgress = React.lazy(() => import('./pages/TripProgress'));
const TripArchive = React.lazy(() => import('./pages/TripArchive'));
const UserReports = React.lazy(() => import('./pages/Reports'));
const About = React.lazy(() => import('./pages/About'));
const Support = React.lazy(() => import('./pages/Support'));

// Admin Pages & Layouts (Code-split with React.lazy)
import { useAuth } from './context/AuthContext';
const AdminAccess = React.lazy(() => import('./layouts/AdminAccess'));
const AdminLayout = React.lazy(() => import('./layouts/AdminLayout'));
const RoleGate = React.lazy(() => import('./layouts/RoleGate'));
const Dashboard = React.lazy(() => import('./pages/admin/Dashboard'));
const SupportDashboard = React.lazy(() => import('./pages/admin/SupportDashboard'));
const Experiences = React.lazy(() => import('./pages/admin/Experiences'));
const CreateExperience = React.lazy(() => import('./pages/admin/CreateExperience'));
const EditExperience = React.lazy(() => import('./pages/admin/EditExperience'));
const AdminMemories = React.lazy(() => import('./pages/admin/Memories'));
const Users = React.lazy(() => import('./pages/admin/Users'));
const AdminTrips = React.lazy(() => import('./pages/admin/Trips'));
const Categories = React.lazy(() => import('./pages/admin/Categories'));
const Reports = React.lazy(() => import('./pages/admin/Reports'));
const SupportMessages = React.lazy(() => import('./pages/admin/SupportMessages'));
const SettingsPage = React.lazy(() => import('./pages/admin/Settings'));
const AuditLog = React.lazy(() => import('./pages/admin/AuditLog'));

function AdminIndexRoute() {
  const { isReporter } = useAuth();
  return isReporter ? <SupportDashboard /> : <Dashboard />;
}

function AdminLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface">
      <div className="flex flex-col items-center gap-3">
        <div className="size-9 rounded-full border-3 border-line border-t-nile-blue animate-spin" />
        <span className="text-xs font-bold text-muted tracking-widest uppercase">
          ECHO Admin Portal…
        </span>
      </div>
    </div>
  );
}

// Protected Route Component
import ProtectedRoute from './components/layout/ProtectedRoute';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <MaintenanceShell>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[#FFF9EE]">
              <div className="w-8 h-8 border-2 border-[#006375] border-t-transparent rounded-full animate-spin" />
            </div>
          }
        >
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<Home />} />
          <Route path="/stays-and-places" element={<StaysAndPlaces />} />
          <Route path="/hotels" element={<Navigate to="/stays-and-places" replace />} />
          <Route path="/experiences" element={<Explore />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/experiences/:id" element={<ExperienceDetails />} />
          <Route path="/memories" element={<Memories />} />
          <Route path="/memories/:id" element={<MemoryDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/support" element={<Support />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Login />} />

          {/* Protected User Routes */}
          <Route path="/saved" element={<ProtectedRoute><Saved /></ProtectedRoute>} />
          <Route path="/trips" element={<ProtectedRoute><Trips /></ProtectedRoute>} />
          <Route path="/trips/:tripId/progress" element={<ProtectedRoute><TripProgress /></ProtectedRoute>} />
          <Route path="/trips/:tripId/archive" element={<ProtectedRoute><TripArchive /></ProtectedRoute>} />
          <Route path="/trips/:tripId" element={<ProtectedRoute><TripProgress /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute><UserReports /></ProtectedRoute>} />
          <Route path="/reports/new" element={<ProtectedRoute><UserReports /></ProtectedRoute>} />
          <Route path="/reports/:reportId" element={<ProtectedRoute><UserReports /></ProtectedRoute>} />
          <Route path="/ai-curator" element={<ProtectedRoute><AiCurator /></ProtectedRoute>} />

          {/* Protected User Routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/edit"
            element={
              <ProtectedRoute>
                <EditProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/edit-profile"
            element={
              <ProtectedRoute>
                <EditProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/memories/create"
            element={
              <ProtectedRoute>
                <CreateMemory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-memory"
            element={
              <ProtectedRoute>
                <CreateMemory />
              </ProtectedRoute>
            }
          />

          {/* Admin Dashboard Routes */}
          <Route
            path="/admin"
            element={
              <React.Suspense fallback={<AdminLoadingFallback />}>
                <AdminAccess>
                  <AdminLayout />
                </AdminAccess>
              </React.Suspense>
            }
          >
            <Route index element={<AdminIndexRoute />} />
            <Route
              path="experiences"
              element={
                <RoleGate allow={['admin']}>
                  <Experiences />
                </RoleGate>
              }
            />
            <Route
              path="experiences/new"
              element={
                <RoleGate allow={['admin']}>
                  <CreateExperience />
                </RoleGate>
              }
            />
            <Route
              path="experiences/:id/edit"
              element={
                <RoleGate allow={['admin']}>
                  <EditExperience />
                </RoleGate>
              }
            />
            <Route path="memories" element={<AdminMemories />} />
            <Route
              path="users"
              element={
                <RoleGate allow={['admin']}>
                  <Users />
                </RoleGate>
              }
            />
            <Route
              path="trips"
              element={
                <RoleGate allow={['admin']}>
                  <AdminTrips />
                </RoleGate>
              }
            />
            <Route
              path="categories"
              element={
                <RoleGate allow={['admin']}>
                  <Categories />
                </RoleGate>
              }
            />
            <Route path="reports" element={<Reports />} />
            <Route path="support" element={<SupportMessages />} />
            <Route
              path="settings"
              element={
                <RoleGate allow={['admin']}>
                  <SettingsPage />
                </RoleGate>
              }
            />
            <Route
              path="audit"
              element={
                <RoleGate allow={['admin']}>
                  <AuditLog />
                </RoleGate>
              }
            />
          </Route>
          {/* 404 Fallback */}
          <Route
            path="*"
            element={
              <div className="flex flex-col items-center justify-center min-h-screen bg-[#FFF9EE] text-[#1D1C15]">
                <h1 className="text-4xl font-serif mb-2">404</h1>
                <p className="text-gray-500 mb-4">Page not found</p>
                <a href="/home" className="text-[#006375] underline font-medium">
                  Return to Home
                </a>
              </div>
            }
          />
        </Routes>
        </Suspense>
      </MaintenanceShell>
    </Router>
  );
}
