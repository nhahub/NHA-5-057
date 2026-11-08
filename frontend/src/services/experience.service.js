import api from './api';

export const experienceService = {
  // Fetch all experiences with optional filter params directly from MongoDB
  async getAllExperiences(params = {}) {
    try {
      const response = await api.get('/experiences', { params });
      return response.data?.data?.experiences || response.data?.experiences || response.data?.data || [];
    } catch (error) {
      console.warn('Backend API error fetching experiences:', error?.message);
      return [];
    }
  },

  // Fetch single experience by ID directly from MongoDB
  async getExperienceById(id) {
    try {
      const response = await api.get(`/experiences/${id}`);
      return response.data?.data?.experience || response.data?.experience || response.data?.data || null;
    } catch (error) {
      console.warn(`Backend API error fetching experience [${id}]:`, error?.message);
      return null;
    }
  },

  // Search experiences by query and mood/tags directly from MongoDB
  async searchExperiences(query = '', filters = {}) {
    try {
      const response = await api.get('/experiences', {
        params: { search: query, ...filters },
      });
      return response.data?.data?.experiences || response.data?.experiences || response.data?.data || [];
    } catch (error) {
      console.warn('Backend API error searching experiences:', error?.message);
      return [];
    }
  },

  // Save / Bookmark experience
  async toggleSaveExperience(id) {
    try {
      const response = await api.post(`/experiences/${id}/save`);
      return response.data;
    } catch {
      return { success: true, saved: true };
    }
  },
};

export default experienceService;
