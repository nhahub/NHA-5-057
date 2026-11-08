import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Capture initial token and user synchronously from OAuth URL if present
  const [token, setToken] = useState(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get('token');
    const urlUser = params.get('user');

    if (urlToken) {
      localStorage.setItem('token', urlToken);
      if (urlUser) {
        try {
          const decoded = decodeURIComponent(urlUser);
          localStorage.setItem('user', decoded);
        } catch {
          localStorage.setItem('user', urlUser);
        }
      }
      // Clean query parameters from URL without reloading
      if (window.history?.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
      return urlToken;
    }
    return localStorage.getItem('token');
  });

  const [user, setUser] = useState(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem('user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  // Sync / verify user session with backend
  const refreshUser = useCallback(async () => {
    const currentToken = localStorage.getItem('token');
    if (!currentToken) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const res = await authApi.getMe();
      const dbUser = res?.data?.user || res?.user || res?.data;
      if (dbUser) {
        setUser(dbUser);
        localStorage.setItem('user', JSON.stringify(dbUser));
        return dbUser;
      }
    } catch (err) {
      console.warn('[AuthContext] Verification failed:', err?.message);
      // If unauthorized, wipe stale credentials
      if (err?.message?.includes('401') || err?.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
    return null;
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback((newToken, newUser) => {
    if (newToken) {
      localStorage.setItem('token', newToken);
      setToken(newToken);
    }
    if (newUser) {
      localStorage.setItem('user', JSON.stringify(newUser));
      setUser(newUser);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      const merged = { ...prev, ...updates };
      localStorage.setItem('user', JSON.stringify(merged));
      return merged;
    });
  }, []);

  const isAuthenticated = Boolean(token);
  const isAdmin = user?.role === 'admin';

  const value = {
    user,
    token,
    isAuthenticated,
    isAdmin,
    loading,
    login,
    logout,
    updateUser,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;

