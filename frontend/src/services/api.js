import axios from 'axios';

// Axios instance setup
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
});

// Attach auth token to request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.data instanceof FormData && config.headers) {
      if (typeof config.headers.delete === 'function') {
        config.headers.delete('Content-Type');
        config.headers.delete('content-type');
      } else {
        delete config.headers['Content-Type'];
        delete config.headers['content-type'];
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response and auth errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('echo:auth-expired'));
        }
      }

      if (
        error.response?.status === 503 &&
        error.response?.data?.code === 'MAINTENANCE_MODE'
      ) {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('echo:maintenance'));
        }
      }

      const message =
        error.response?.data?.message ||
        error.message ||
        'An unexpected error occurred while communicating with the server.';

      return Promise.reject(new Error(message));
    }
);

// Auth
export const authApi = {
  signup: (userData) => api.post('/auth/signup', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  googleLogin: (credentialOrData) => {
    const payload =
      typeof credentialOrData === 'string'
        ? { credential: credentialOrData }
        : credentialOrData;
    return api.post('/auth/google', payload);
  },
  exchangeOAuthCode: (code) => api.post('/auth/exchange-code', { code }),
  getMe: () => api.get('/auth/me'),
};

// Users
export const userApi = {
  updateProfile: (data) => api.patch('/users/me', data),
  updateProfileImage: (formData) => api.patch('/users/update-me-image', formData),
  updateProfileCover: (formData) => api.patch('/users/update-me-cover', formData, { timeout: 120_000 }),
};

// Upload
export const uploadApi = {
  uploadSingle: (formData) => api.post('/upload/single', formData),
};

// Experiences
export const experiencesApi = {
  getExperiences: (params = {}) => api.get('/experiences', { params }),
  getExperienceById: (id) => api.get(`/experiences/${id}`),
  createExperience: (data) => api.post('/experiences', data),
  updateExperience: (id, data) => api.patch(`/experiences/${id}`, data),
  deleteExperience: (id) => api.delete(`/experiences/${id}`),
  addReview: (id, data) => api.post(`/experiences/${encodeURIComponent(id)}/reviews`, data),
};

// Memories
export const memoriesApi = {
  getMemories: (params = {}) => api.get('/memories', { params }),
  getUserMemories: (userId) => api.get(`/memories/user/${userId}`),
  getMemoryById: (id) => api.get(`/memories/${id}`),
  createMemory: (data) => api.post('/memories', data),
  likeMemory: (id) => api.post(`/memories/${id}/like`),
  addComment: (id, data) => api.post(`/memories/${id}/comments`, data),
  deleteComment: (id, commentId) => api.delete(`/memories/${id}/comments/${commentId}`),
  deleteMemory: (id) => api.delete(`/memories/${id}`),
};

// Trips
export const tripsApi = {
  getTrips: (params = {}) => api.get('/trips', { params }),
  getTripById: (id) => api.get(`/trips/${id}`),
  createTrip: (tripData) => api.post('/trips', tripData),
  updateTrip: (id, tripData) => api.patch(`/trips/${id}`, tripData),
  addExperienceToTrip: (id, experienceId) => api.patch(`/trips/${id}/experiences`, { experienceId }),
  deleteTrip: (id) => api.delete(`/trips/${id}`),
};

// Admin
export const adminApi = {
  getAdminStats: () => api.get('/admin/stats'),
  getUsers: (params = {}) => api.get('/users', { params }),
  getUserById: (id) => api.get(`/users/${id}`),
  updateUserRole: (id, role) => api.patch(`/users/role/${id}`, { role }),
  deleteUser: (id) => api.delete(`/users/${id}`),
  getCategories: () => api.get('/admin/categories'),
  getReports: (params = {}) => api.get('/reports', { params }),

  // جلب إعدادات المنصة
  getSettings: () => api.get('/admin/settings'),
};

// ============================================================================
// 6.5 🚩 REPORTS & SETTINGS APIS (البلاغات والإعدادات العامة)
// ============================================================================
export const reportsApi = {
  create: (data) => api.post('/reports', data),
};

export const settingsApi = {
  getPublic: () => api.get('/settings/public'),
};

// Weather
export const weatherApi = {
  getWeather: (params = {}) => api.get('/weather', { params }),
};

// AI
export const aiApi = {
  curateTrip: (data) => api.post('/ai/curate-trip', data, { timeout: 60_000 }),
  craftStory: (data) => api.post('/ai/craft-story', data, { timeout: 60_000 }),
  exploreVisual: (data) => api.post('/ai/explore-visual', data, { timeout: 60_000 }),
};

// Hotels (Google Places API New)
export const hotelsApi = {
  getHotels: (params = {}) => api.get('/hotels', { params }),
};

// Place Images (Multi-source resolution & refresh)
export const placesApi = {
  getImages: (placeId, params = {}) => api.get(`/places/${encodeURIComponent(placeId)}/images`, { params }),
  refreshImages: (placeId, data = {}) => api.post(`/places/${encodeURIComponent(placeId)}/images/refresh`, data),
};

// Support
export const supportApi = {
  submit: (data) => api.post('/support', data),
};

export default api;
