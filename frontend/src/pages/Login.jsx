const clsx = (...classes) => classes.filter(Boolean).join(' ');
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { authApi } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(!location.pathname.includes('/register'));
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    setIsLogin(!location.pathname.includes('/register'));
  }, [location.pathname]);

  // معالجة الـ Token في حال العودة من Google OAuth Redirect
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const userParam = params.get('user');
    const errorParam = params.get('error');

    if (token) {
      localStorage.setItem('token', token);
      if (userParam) {
        try { localStorage.setItem('user', decodeURIComponent(userParam)); }
        catch { localStorage.setItem('user', userParam); }
      }
      setSuccessMessage('✨ تم تسجيل الدخول بواسطة Google بنجاح!');
      setTimeout(() => navigate('/dashboard'), 800);
      return;
    }
    if (errorParam) setError(decodeURIComponent(errorParam));
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!isLogin) {
      if (!formData.name.trim() || formData.name.trim().length < 2) {
        return setError('يرجى إدخال الاسم بالكامل (حرفين على الأقل).');
      }
      if (formData.password.length < 8) {
        return setError('كلمة المرور يجب أن تكون 8 أحرف على الأقل.');
      }
      if (formData.password !== formData.confirmPassword) {
        return setError('كلمتا المرور غير متطابقتين.');
      }
    }

    setLoading(true);

    try {
      if (!isLogin) {
        // 1. تسجيل الحساب الجديد في الباك إند
        await authApi.signup({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
        });

        // 2. التحويل التلقائي لتاب اللوجن مع رسالة نجاح
        switchTab(true);
        setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
        setSuccessMessage('🎉 تم إنشاء حسابك بنجاح! يمكنك الآن تسجيل الدخول مباشرة.');
        setLoading(false);
      } else {
        // 1. تسجيل الدخول
        const res = await authApi.login({
          email: formData.email.trim(),
          password: formData.password,
        });

        if (res?.token) localStorage.setItem('token', res.token);
        if (res?.data?.user) localStorage.setItem('user', JSON.stringify(res.data.user));

        // 2. عرض رسالة النجاح والتحويل للداشبورد
        setSuccessMessage('✨ تم تسجيل الدخول بنجاح! جاري تحويلك إلى لوحة التحكم...');
        setTimeout(() => {
          navigate('/dashboard');
        }, 900);
      }
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء المحاولة، يرجى إعادة المحاولة.');
      setLoading(false);
    }
  };

  const switchTab = (toLogin) => {
    setIsLogin(toLogin);
    setError('');
    setSuccessMessage('');
    window.history.replaceState(null, '', toLogin ? '/login' : '/register');
  };

  const inputClass = "w-full h-10 px-3.5 bg-[#F9F3E8] rounded-xl text-xs sm:text-sm text-[#1D1C15] placeholder-[#8A857C] focus:outline-none focus:ring-2 focus:ring-[#006375] transition-all border-none";
  const labelClass = "block text-xs font-medium text-[#1D1C15] mb-1";

  return (
    <>
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-5 sm:py-7 bg-[#FFF9EE]">
        {/* Hero Header */}
        <div className="text-center mb-4 max-w-xl">
          <div className="inline-flex items-center gap-2 mb-1">
            <span className="w-5 h-[1.5px] bg-[#765400]"></span>
            <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] text-[#765400] uppercase">
              FROM MEMORY TO EXPERIENCE
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif text-[#1D1C15] tracking-tight mb-1">
            Welcome to ECHO Egypt
          </h1>
          <p className="text-xs sm:text-sm text-[#3E484C] max-w-md mx-auto leading-relaxed">
            Sign in to save your stories, or create an account to find your Travel DNA.
          </p>
        </div>

        {/* Modal Card */}
        <section className="w-full max-w-[480px] bg-[#FFF9EE] rounded-2xl sm:rounded-[22px] shadow-[0_10px_35px_rgba(29,28,21,0.06)] p-5 sm:p-7 border border-[#EFE8DA]">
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

          {/* Heading */}
          <div className="mb-3.5">
            <h2 className="text-lg sm:text-xl font-bold text-[#1D1C15] tracking-tight mb-0.5">
              {isLogin ? 'Welcome back to ECHO' : 'Create your ECHO account'}
            </h2>
            <p className="text-xs text-[#3E484C] leading-relaxed">
              {isLogin ? 'Sign in to access your saved trips and memories.' : 'Join a community built around real stories and intentional travel.'}
            </p>
          </div>

          {/* Success Message Banner */}
          {successMessage && (
            <div className="mb-3.5 p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl border border-emerald-200 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span className="font-medium leading-relaxed">{successMessage}</span>
              </div>
              <button 
                type="button" 
                onClick={() => setSuccessMessage('')} 
                className="text-emerald-500 hover:text-emerald-800 font-bold ml-2 text-base leading-none cursor-pointer"
              >
                ×
              </button>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-3 p-2.5 bg-red-50 text-red-600 text-xs rounded-lg border border-red-200 flex items-center justify-between">
              <span>{error}</span>
              <button type="button" onClick={() => setError('')} className="text-red-400 hover:text-red-700 font-bold ml-2">×</button>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-2.5">
            {!isLogin && (
              <div>
                <label className={labelClass}>Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ahmed Ali"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <label className={labelClass}>Email address</label>
              <input
                type="email"
                required
                placeholder="you@example.com"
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
                placeholder={isLogin ? "••••••••" : "•••••••• (min 8 characters)"}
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
            to="/travel-dna"
            className="mt-3.5 pt-2.5 border-t border-[#EFE8DA] flex items-center justify-between text-xs text-[#3E484C] hover:text-[#006375] transition-colors group cursor-pointer"
          >
            <span className="font-medium">Next: discover your Travel DNA</span>
            <div className="w-5 h-5 rounded-full bg-[#F3EDE2] group-hover:bg-[#EBE3D5] flex items-center justify-center text-[#006375] transition-colors">
              <ArrowRight size={12} strokeWidth={2.2} className="group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default Login;
