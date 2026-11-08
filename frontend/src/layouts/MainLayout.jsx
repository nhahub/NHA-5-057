import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans text-[#1D1C15] selection:bg-[#006375] selection:text-white">
      <Navbar />
      <main className="flex-1 w-full flex flex-col">
        {children || <Outlet />}
      </main>
      <Footer />
    </div>
  );
}

