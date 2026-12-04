import React, { useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';

// Main Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import Memories from './pages/Memories';
import MemoryDetails from './pages/MemoryDetails';
import CreateMemory from './pages/CreateMemory';
import Trips from './pages/Trips';
import Saved from './pages/Saved';
import AiCurator from './pages/AiCurator';
import StaysAndPlaces from './pages/StaysAndPlaces';

// Experiences & Exploration Pages
import Explore from './pages/Explore';
import ExperienceDetails from './pages/ExperienceDetails';
import SearchResults from './pages/SearchResults';
import TripProgress from './pages/TripProgress';
import TripArchive from './pages/TripArchive';
import UserReports from './pages/Reports';
import Support from './pages/Support';
import MaintenanceShell from './maintenance/MaintenanceShell';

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
  const { isReportsManager } = useAuth();
  return isReportsManager ? <SupportDashboard /> : <Dashboard />;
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
      </MaintenanceShell>
    </Router>
  );
}
