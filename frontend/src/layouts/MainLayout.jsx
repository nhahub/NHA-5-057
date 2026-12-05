import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen w-full min-w-0 overflow-x-clip bg-[#FFF9EE] flex flex-col justify-between font-sans text-[#1D1C15] selection:bg-[#006375] selection:text-white">
      <Navbar />
      <main className="flex-1 w-full min-w-0 flex flex-col">
        {children || <Outlet />}
      </main>
      <Footer />
    </div>
  );
}

