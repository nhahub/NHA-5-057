import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10s timeout to prevent hanging requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// Security: Token format validator to prevent Header Injection attacks
const isValidJwtToken = (token) => {
  if (typeof token !== 'string' || !token) return false;
  // JWT standard format check (header.payload.signature)
  return /^[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$/.test(token.trim());
};

// Request Interceptor: Inject validated JWT Bearer Token
api.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem('token');
      if (token && isValidJwtToken(token)) {
        config.headers.Authorization = `Bearer ${token.trim()}`;
      }
    } catch {
      // In private browsing or restricted environments, localStorage may throw
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Graceful 401 Unauthorized & Token Expiration handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      try {
        localStorage.removeItem('token');
      } catch {
        // Ignore storage errors
      }
    }
    return Promise.reject(error);
  }
);

export default api;
