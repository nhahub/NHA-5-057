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

// Experiences & Exploration Pages
import Explore from './pages/Explore';
import ExperienceDetails from './pages/ExperienceDetails';
import SearchResults from './pages/SearchResults';
import TripProgress from './pages/TripProgress';
import UserReports from './pages/Reports';

// Admin Pages & Layouts
import AdminAccess from './layouts/AdminAccess';
import AdminLayout from './layouts/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import Experiences from './pages/admin/Experiences';
import CreateExperience from './pages/admin/CreateExperience';
import EditExperience from './pages/admin/EditExperience';
import AdminMemories from './pages/admin/Memories';
import Users from './pages/admin/Users';
import AdminTrips from './pages/admin/Trips';
import Categories from './pages/admin/Categories';
import Reports from './pages/admin/Reports';
import SettingsPage from './pages/admin/Settings';

// Protected Route Component
import ProtectedRoute from './components/ProtectedRoute';

// Authentication Context Provider
import { AuthProvider } from './context/AuthContext';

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
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Login />} />
        <Route path="/search" element={<SearchResults />} />

        {/* Protected Travel & Community Routes */}
        <Route
          path="/explore"
          element={
            <ProtectedRoute>
              <Explore />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiences"
          element={
            <ProtectedRoute>
              <Explore />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiences/:id"
          element={
            <ProtectedRoute>
              <ExperienceDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/memories"
          element={
            <ProtectedRoute>
              <Memories />
            </ProtectedRoute>
          }
        />
        <Route
          path="/memories/:id"
          element={
            <ProtectedRoute>
              <MemoryDetails />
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
        <Route
          path="/trips"
          element={
            <ProtectedRoute>
              <Trips />
            </ProtectedRoute>
          }
        />
        <Route
          path="/trips/:tripId/progress"
          element={
            <ProtectedRoute>
              <TripProgress />
            </ProtectedRoute>
          }
        />
        <Route
          path="/trips/:tripId"
          element={
            <ProtectedRoute>
              <TripProgress />
            </ProtectedRoute>
          }
        />
        <Route
          path="/saved"
          element={
            <ProtectedRoute>
              <Saved />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <UserReports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports/new"
          element={
            <ProtectedRoute>
              <UserReports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports/:reportId"
          element={
            <ProtectedRoute>
              <UserReports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai-curator"
          element={
            <ProtectedRoute>
              <AiCurator />
            </ProtectedRoute>
          }
        />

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
            <AdminAccess>
              <AdminLayout />
            </AdminAccess>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="experiences" element={<Experiences />} />
          <Route path="experiences/new" element={<CreateExperience />} />
          <Route path="experiences/:id/edit" element={<EditExperience />} />
          <Route path="memories" element={<AdminMemories />} />
          <Route path="users" element={<Users />} />
          <Route path="trips" element={<AdminTrips />} />
          <Route path="categories" element={<Categories />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* 404 Fallback */}
        <Route
          path="*"
          element={
            <div className="flex flex-col items-center justify-center min-h-screen bg-[#FFF9EE] text-[#1D1C15]">
              <h1 className="text-4xl font-serif mb-2">404</h1>
              <p className="text-gray-500 mb-4">Page not found</p>
              <a href="/" className="text-[#006375] underline font-medium">
                Return to Home
              </a>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}
