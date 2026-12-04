import api from './api';

const IMAGE_UPLOAD_TIMEOUT_MS = 120_000;

// Admin-facing API methods. Every method maps directly to a secured Express
// endpoint mounted on the backend.
const adminService = {
  dashboard: {
    getStats: (range) =>
      api.get('/admin/stats', range ? { params: { range } } : {}),
  },
  audit: {
    list: (params = {}) => api.get('/admin/audit-logs', { params }),
    actions: () => api.get('/admin/audit-logs/actions'),
  },
  experiences: {
    getAll: (params = {}) => api.get('/experiences/admin', { params }),
    getById: (id) => api.get(`/experiences/admin/${encodeURIComponent(id)}`),
    create: (data) => api.post('/experiences', data),
    update: (id, data) => api.patch(`/experiences/${encodeURIComponent(id)}`, data),
    remove: (id) => api.delete(`/experiences/${encodeURIComponent(id)}`),
    toggleStatus: (id) => api.patch(`/experiences/${encodeURIComponent(id)}/status`),
  },
  uploads: {
    single: (formData) => api.post('/upload/single', formData, { timeout: IMAGE_UPLOAD_TIMEOUT_MS }),
    remove: (publicId) => api.delete('/upload', { params: { publicId } }),
  },
  memories: {
    getAll: (params = {}) => api.get('/memories/admin', { params }),
    getById: (id) => api.get(`/memories/${encodeURIComponent(id)}`),
    moderate: (id, status, notes = '') =>
      api.patch(`/memories/${encodeURIComponent(id)}/moderation`, {
        moderationStatus: status,
        notes,
      }),
    restore: (id) => api.patch(`/memories/${encodeURIComponent(id)}/restore`),
    remove: (id) => api.delete(`/memories/${encodeURIComponent(id)}`),
  },
  trips: {
    getAll: (params = {}) => api.get('/trips', { params: { ...params, all: true } }),
    getById: (id) => api.get(`/trips/${encodeURIComponent(id)}`),
    remove: (id) => api.delete(`/trips/${encodeURIComponent(id)}`),
  },
  users: {
    getAll: (params = {}) => api.get('/users', { params }),
    getSummary: (id) => api.get(`/users/${encodeURIComponent(id)}/summary`),
    deactivate: (id, reason) => api.patch(`/users/${encodeURIComponent(id)}/deactivate`, { reason }),
    reactivate: (id) => api.patch(`/users/${encodeURIComponent(id)}/reactivate`),
    updateRole: (id, role) => api.patch(`/users/role/${encodeURIComponent(id)}`, { role }),
  },
  categories: {
    getOptions: () => api.get('/admin/categories'),
    create: (data) => api.post('/admin/categories', data),
    update: (id, data) => api.patch(`/admin/categories/${encodeURIComponent(id)}`, data),
    remove: (id) => api.delete(`/admin/categories/${encodeURIComponent(id)}`),
  },
  reports: {
    getAll: (params = {}) => api.get('/reports', { params }),
    getStats: () => api.get('/reports/stats'),
    getAssignees: () => api.get('/reports/assignees'),
    update: (id, data) => api.patch(`/reports/${encodeURIComponent(id)}`, data),
    remove: (id) => api.delete(`/reports/${encodeURIComponent(id)}`),
  },
  settings: {
    get: () => api.get('/admin/settings'),
    update: (data) => api.patch('/admin/settings', data),
    getPublic: () => api.get('/settings/public'),
  },
  support: {
    getAll: (params = {}) => api.get('/support', { params }),
    update: (id, data) => api.patch(`/support/${encodeURIComponent(id)}`, data),
    remove: (id) => api.delete(`/support/${encodeURIComponent(id)}`),
  },
};

export default adminService;
