import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Explore from './pages/Explore';
import SearchResults from './pages/SearchResults';
import ExperienceDetails from './pages/ExperienceDetails';

// SPA Navigation Helper: Auto-resets scroll position to top on every route transition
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
      <div className="min-h-screen bg-[#fff9ee]">
        {/* Note: Navbar is managed by the navigation/header team */}

        <main>
          <Routes>
            <Route path="/" element={<Navigate to="/explore" replace />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/experiences/:id" element={<ExperienceDetails />} />
            <Route path="*" element={<Navigate to="/explore" replace />} />
          </Routes>
        </main>

        {/* Note: Footer is managed by the footer team */}
      </div>
    </BrowserRouter>
  );
}
