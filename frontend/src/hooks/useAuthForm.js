import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function useAuthForm() {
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

  useEffect(() => {
    const err = new URLSearchParams(window.location.search).get('error');
    if (err) setError(decodeURIComponent(err));
    else if (isAuthenticated) navigate(location.state?.from?.pathname || '/profile', { replace: true });
  }, [isAuthenticated, navigate, location.state]);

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
      login(res?.token, res?.data?.user || res?.user);
      navigate(location.state?.from?.pathname || '/profile', { replace: true });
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
    window.location.href = 'http://localhost:5000/api/auth/google';
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return {
    isLogin,
    formData,
    loading,
    error,
    handleSubmit,
    switchTab,
    handleGoogleLogin,
    updateField,
  };
}
