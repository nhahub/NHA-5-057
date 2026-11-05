import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Profile from './pages/Profile';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/dashboard" element={<Profile />} />
        <Route 
          path="*" 
          element={
            <div className="flex flex-col items-center justify-center min-h-screen bg-[#FFF9EE] text-[#1D1C15]">
              <h1 className="text-4xl font-serif mb-2">404</h1>
              <p className="text-gray-500 mb-4">Page not found</p>
              <a href="/login" className="text-[#006375] underline font-medium">
                Go to Login / Register
              </a>
            </div>
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;
