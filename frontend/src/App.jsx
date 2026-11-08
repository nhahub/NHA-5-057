import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import Memories from './pages/Memories';
import CreateMemory from './pages/CreateMemory';
import Trips from './pages/Trips';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes (Accessible without account) */}
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Login />} />

        {/* Protected Routes (Require authenticated account & JWT token) */}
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
          path="/memories" 
          element={
            <ProtectedRoute>
              <Memories />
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
        <Route 
          path="/trips" 
          element={
            <ProtectedRoute>
              <Trips />
            </ProtectedRoute>
          } 
        />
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
