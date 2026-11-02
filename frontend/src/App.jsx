import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './layouts/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import Experiences from './pages/admin/Experiences';
import CreateExperience from './pages/admin/CreateExperience';
import EditExperience from './pages/admin/EditExperience';
import Memories from './pages/admin/Memories';
import Users from './pages/admin/Users';
import Trips from './pages/admin/Trips';
import Categories from './pages/admin/Categories';
import Reports from './pages/admin/Reports';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="experiences" element={<Experiences />} />
          <Route path="experiences/new" element={<CreateExperience />} />
          <Route path="experiences/:id/edit" element={<EditExperience />} />
          <Route path="memories" element={<Memories />} />
          <Route path="users" element={<Users />} />
          <Route path="trips" element={<Trips />} />
          <Route path="categories" element={<Categories />} />
          <Route path="reports" element={<Reports />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
