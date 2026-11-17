import { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import AdminAccess from './layouts/AdminAccess';
import AdminLayout from './layouts/AdminLayout';
import Categories from './pages/admin/Categories';
import CreateExperience from './pages/admin/CreateExperience';
import Dashboard from './pages/admin/Dashboard';
import EditExperience from './pages/admin/EditExperience';
import Experiences from './pages/admin/Experiences';
import Memories from './pages/admin/Memories';
import Reports from './pages/admin/Reports';
import SettingsPage from './pages/admin/Settings';
import Trips from './pages/admin/Trips';
import Users from './pages/admin/Users';
import ExperienceDetails from './pages/ExperienceDetails';
import Explore from './pages/Explore';
import Login from './pages/Login';
import Profile from './pages/Profile';
import SearchResults from './pages/SearchResults';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/dashboard" element={<Profile />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/experiences/:id" element={<ExperienceDetails />} />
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
          <Route path="memories" element={<Memories />} />
          <Route path="users" element={<Users />} />
          <Route path="trips" element={<Trips />} />
          <Route path="categories" element={<Categories />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
