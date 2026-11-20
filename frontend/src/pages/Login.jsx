import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../layouts/AuthLayout';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();

  const [isLogin, setIsLogin] = useState(!location.pathname.includes('/register'));
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setIsLogin(!location.pathname.includes('/register'));
  }, [location.pathname]);

  // If already authenticated and not handling error, redirect to profile
  useEffect(() => {
    const errorParam = new URLSearchParams(window.location.search).get('error');
    if (errorParam) {
      setError(decodeURIComponent(errorParam));
    } else if (isAuthenticated) {
      const destination = location.state?.from?.pathname || '/profile';
      navigate(destination, { replace: true });
    }
  }, [isAuthenticated, navigate, location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isLogin) {
      if (!formData.name.trim() || formData.name.trim().length < 2) {
        return setError('Please enter your full name (at least 2 characters).');
      }
      if (formData.password.length < 8) {
        return setError('Password must be at least 8 characters long.');
      }
      if (formData.password !== formData.confirmPassword) {
        return setError('Passwords do not match.');
      }
    }

    setLoading(true);

    try {
      const payload = isLogin
        ? { email: formData.email.trim(), password: formData.password }
        : { name: formData.name.trim(), email: formData.email.trim(), password: formData.password };

      const res = isLogin ? await authApi.login(payload) : await authApi.signup(payload);
      const token = res?.token;
      const user = res?.data?.user || res?.user;

      login(token, user);
      const destination = location.state?.from?.pathname || '/profile';
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || 'An error occurred during authentication. Please try again.');
      setLoading(false);
    }
  };

  const switchTab = (toLogin) => {
    setIsLogin(toLogin);
    setError('');
    window.history.replaceState(null, '', toLogin ? '/login' : '/register');
  };

  const inputClass = "w-full h-10 px-3.5 bg-[#F9F3E8] rounded-xl text-xs sm:text-sm text-[#1D1C15] placeholder-[#8A857C] focus:outline-none focus:ring-2 focus:ring-[#006375] transition-all border-none";
  const labelClass = "block text-xs font-medium text-[#1D1C15] mb-1";

  return (
    <AuthLayout
      eyebrow="FROM MEMORY TO EXPERIENCE"
      title="Welcome to ECHO Egypt"
      subtitle="Sign in to save your stories, or create an account to find your Travel DNA."
    >
      {/* Tabs */}
      <div className="flex items-center gap-1.5 mb-3.5">
        <button
          type="button"
          onClick={() => switchTab(true)}
          className={`h-9 px-4 text-xs sm:text-sm font-medium rounded-full transition-all cursor-pointer ${
            isLogin ? 'bg-[#006375] text-white shadow-xs font-semibold' : 'bg-white text-[#1D1C15] hover:bg-white/80 border border-[#E7E2D7]'
          }`}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => switchTab(false)}
          className={`h-9 px-5 text-xs sm:text-sm font-medium rounded-full transition-all cursor-pointer ${
            !isLogin ? 'bg-[#006375] text-white shadow-xs font-semibold' : 'bg-white text-[#1D1C15] hover:bg-white/80 border border-[#E7E2D7]'
          }`}
        >
          Sign Up
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-3.5 p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-100 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        {!isLogin && (
          <div>
            <label className={labelClass}>Full Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Layla Hassan"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={inputClass}
            />
          </div>
        )}

        <div>
          <label className={labelClass}>Email Address</label>
          <input
            type="email"
            required
            placeholder="voyager@echoegypt.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Password</label>
          <input
            type="password"
            required
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className={inputClass}
          />
        </div>

        {!isLogin && (
          <div>
            <label className={labelClass}>Confirm Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              className={inputClass}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full h-10 bg-[#006375] hover:bg-[#004f5e] text-white rounded-xl font-semibold text-xs sm:text-sm transition-all shadow-xs cursor-pointer flex items-center justify-center disabled:opacity-50 mt-3.5"
        >
          {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
        </button>
      </form>

      {/* Divider */}
      <div className="relative my-3 flex items-center justify-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E7E2D7]"></div>
        </div>
        <span className="relative px-2.5 bg-[#FFF9EE] text-[10px] sm:text-[11px] text-[#3E484C] font-medium uppercase tracking-wider">
          or
        </span>
      </div>

      {/* Continue with Google */}
      <button
        type="button"
        onClick={() => { window.location.href = 'http://localhost:5000/api/auth/google'; }}
        className="w-full h-10 bg-white border border-[#E7E2D7] hover:bg-[#FAF8F5] text-[#1D1C15] text-xs sm:text-sm font-medium rounded-xl flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-xs"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z" />
          <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z" />
          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
        </svg>
        <span>Continue with Google</span>
      </button>

      {/* Bottom Link */}
      <Link
        to="/explore"
        className="mt-3.5 pt-2.5 border-t border-[#EFE8DA] flex items-center justify-between text-xs text-[#3E484C] hover:text-[#006375] transition-colors group cursor-pointer"
      >
        <span className="font-medium">Browse authentic Egyptian sanctuaries</span>
        <div className="w-5 h-5 rounded-full bg-[#F3EDE2] group-hover:bg-[#EBE3D5] flex items-center justify-center text-[#006375] transition-colors">
          <ArrowRight size={12} strokeWidth={2.2} className="group-hover:translate-x-0.5 transition-transform" />
        </div>
      </Link>
    </AuthLayout>
  );
}
