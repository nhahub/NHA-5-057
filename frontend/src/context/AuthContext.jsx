import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';
import { tripManager } from '../services/tripManager';

const defaultAuth = {
  user: null,
  token: null,
  role: 'user',
  isAuthenticated: false,
  isAdmin: false,
  isReportsManager: false,
  isStaff: false,
  loading: false,
  login: () => { },
  logout: () => { },
  updateUser: () => { },
  refreshUser: async () => null,
};

const AuthContext = createContext(defaultAuth);

export function AuthProvider({ children }) {
  // Capture initial token and user synchronously from OAuth URL if present
  const [token, setToken] = useState(() => {
    if (typeof window === 'undefined') return null;
    try {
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
        if (window.history?.replaceState) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
        return urlToken;
      }
      return localStorage.getItem('token');
    } catch {
      return null;
    }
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

  const login = useCallback((newToken, newUser) => {
    if (newToken) {
      localStorage.setItem('token', newToken);
      setToken(newToken);
    }
    if (newUser) {
      localStorage.setItem('user', JSON.stringify(newUser));
      setUser(newUser);
    }
    // Clean legacy/guest state and sync user-specific trips
    localStorage.removeItem('echo_trip_exp_ids_guest');
    localStorage.removeItem('echo_trip_exp_ids');
    tripManager.syncUserTrips();
    window.dispatchEvent(new CustomEvent('echo:saved-changed'));
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('echo_trip_exp_ids_guest');
    localStorage.removeItem('echo_trip_exp_ids');
    setToken(null);
    setUser(null);
    window.dispatchEvent(new CustomEvent('echo:trip-changed'));
    window.dispatchEvent(new CustomEvent('echo:saved-changed'));
  }, []);

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      const merged = { ...prev, ...updates };
      localStorage.setItem('user', JSON.stringify(merged));
      return merged;
    });
  }, []);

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
        tripManager.syncUserTrips();
        return dbUser;
      }
    } catch (err) {
      console.warn('[AuthContext] Verification failed:', err?.message);
      if (err?.message?.includes('401') || err?.response?.status === 401) {
        logout();
      }
    } finally {
      setLoading(false);
    }
    return null;
}, [logout]);

useEffect(() => {
  refreshUser();

const handleAuthExpired = () => {
  logout();
};
window.addEventListener('echo:auth-expired', handleAuthExpired);
return () => window.removeEventListener('echo:auth-expired', handleAuthExpired);
  }, [refreshUser, logout]);

// Handle secure single-use OAuth code exchange if present in URL
useEffect(() => {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  if (code) {
    if (window.history?.replaceState) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    authApi.exchangeOAuthCode(code)
      .then((res) => {
        const receivedToken = res?.token;
        const receivedUser = res?.data?.user || res?.user;
        if (receivedToken && receivedUser) {
          login(receivedToken, receivedUser);
        }
      })
      .catch((err) => {
        console.error('[AuthContext] OAuth exchange error:', err?.message);
      });
  }
}, [login]);

const role = user?.role || 'user';
const isAuthenticated = Boolean(token);
const isAdmin = role === 'admin';
const isReportsManager = role === 'reports_manager';
const isStaff = isAdmin || isReportsManager;

const value = {
  user,
  token,
  role,
  isAuthenticated,
  isAdmin,
  isReportsManager,
  isStaff,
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
  if (!context || context === defaultAuth) {
    // Resilient fallback: read directly from storage to prevent crashes during HMR reloads
    try {
      const rawUser = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
      const parsedUser = rawUser ? JSON.parse(rawUser) : null;
      const currentToken = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const role = parsedUser?.role || 'user';
      return {
        ...defaultAuth,
        user: parsedUser,
        token: currentToken,
        role,
        isAuthenticated: Boolean(currentToken),
        isAdmin: role === 'admin',
        isReportsManager: role === 'reports_manager',
        isStaff: role === 'admin' || role === 'reports_manager',
      };
    } catch {
      return defaultAuth;
    }
  }
  return context;
}

export default AuthContext;
