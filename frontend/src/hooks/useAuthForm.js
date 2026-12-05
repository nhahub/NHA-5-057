import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function useAuthForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, user } = useAuth();

  const [isLogin, setIsLogin] = useState(!location.pathname.includes('/register'));
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getTargetPath = (authUser) => {
    const fromPath = location.state?.from?.pathname || location.state?.from;
    if (typeof fromPath === 'string' && !fromPath.startsWith('/login') && !fromPath.startsWith('/register')) {
      return fromPath;
    }
    return authUser?.role === 'reporter' ? '/admin' : '/profile';
  };

  useEffect(() => {
    setIsLogin(!location.pathname.includes('/register'));
  }, [location.pathname]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const err = params.get('error');

    if (code) {
      if (window.history?.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
      setLoading(true);
      authApi.exchangeOAuthCode(code)
        .then((res) => {
          const authToken = res?.token;
          const authUser = res?.data?.user || res?.user;
          if (authToken && authUser) {
            login(authToken, authUser);
            navigate(getTargetPath(authUser), { replace: true });
          }
        })
        .catch((exchangeErr) => {
          setError(exchangeErr.message || 'Failed to complete Google authentication. Please try again.');
        })
        .finally(() => {
          setLoading(false);
        });
    } else if (err) {
      setError(decodeURIComponent(err));
    } else if (isAuthenticated) {
      navigate(getTargetPath(user), { replace: true });
    }
  }, [isAuthenticated, user, navigate, location.state, login]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isLogin) {
      if (!formData.name.trim() || formData.name.trim().length < 2) return setError('Please enter your full name (at least 2 characters).');
      if (formData.password.length < 8) return setError('Password must be at least 8 characters long.');
      if (formData.password !== formData.confirmPassword) return setError('Passwords do not match.');
    }

    setLoading(true);
    try {
      const payload = isLogin
        ? { email: formData.email.trim(), password: formData.password }
        : { name: formData.name.trim(), email: formData.email.trim(), password: formData.password };

      const res = isLogin ? await authApi.login(payload) : await authApi.signup(payload);
      const authUser = res?.data?.user || res?.user;
      login(res?.token, authUser);
      navigate(getTargetPath(authUser), { replace: true });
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

  const handleGoogleLogin = () => {
    const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';
    const fullAuthUrl = apiBase.startsWith('http')
      ? `${apiBase.replace(/\/$/, '')}/auth/google`
      : `${window.location.origin}${apiBase.startsWith('/') ? '' : '/'}${apiBase.replace(/\/$/, '')}/auth/google`;
    window.location.href = fullAuthUrl;
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return {
    isLogin,
    isAuthenticated,
    formData,
    loading,
    error,
    handleSubmit,
    switchTab,
    handleGoogleLogin,
    updateField,
  };
}
