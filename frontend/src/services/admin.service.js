import api from './api';

/**
 * Admin-facing API methods. Every method maps to an endpoint mounted by the
 * Express application; resources with no backend API are intentionally absent.
 */
const adminService = {
  dashboard: {
    getStats: () => api.get('/admin/stats'),
  },
  experiences: {
    getAll: (params = {}) => api.get('/experiences/admin', { params }),
    getById: (id) => api.get(`/experiences/admin/${encodeURIComponent(id)}`),
    create: (data) => api.post('/experiences', data),
    update: (id, data) => api.patch(`/experiences/${encodeURIComponent(id)}`, data),
    remove: (id) => api.delete(`/experiences/${encodeURIComponent(id)}`),
    toggleStatus: (id) => api.patch(`/experiences/${encodeURIComponent(id)}/status`),
  },
  memories: {
    getAll: (params = {}) => api.get('/memories', { params }),
    getById: (id) => api.get(`/memories/${encodeURIComponent(id)}`),
    remove: (id) => api.delete(`/memories/${encodeURIComponent(id)}`),
  },
  trips: {
    getAll: (params = {}) => api.get('/trips', { params: { ...params, all: true } }),
    getById: (id) => api.get(`/trips/${encodeURIComponent(id)}`),
    remove: (id) => api.delete(`/trips/${encodeURIComponent(id)}`),
  },
  users: {
    getAll: (params = {}) => api.get('/users', { params }),
    getById: (id) => api.get(`/users/${encodeURIComponent(id)}`),
    updateRole: (id, role) => api.patch(`/users/role/${encodeURIComponent(id)}`, { role }),
    remove: (id) => api.delete(`/users/${encodeURIComponent(id)}`),
  },
  categories: {
    getOptions: () => api.get('/admin/categories'),
    create: (data) => api.post('/admin/categories', data),
    update: (id, data) => api.patch(`/admin/categories/${encodeURIComponent(id)}`, data),
    remove: (id) => api.delete(`/admin/categories/${encodeURIComponent(id)}`),
  },
};

export default adminService;
