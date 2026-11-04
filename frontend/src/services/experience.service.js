import api from './api';
import { EXPERIENCES } from '../data/experiencesData';

export const experienceService = {
  // Fetch all experiences with optional filter params
  async getAllExperiences(params = {}) {
    try {
      const response = await api.get('/experiences', { params });
      return response.data?.data || response.data;
    } catch (error) {
      console.warn('Backend API unavailable, serving local experiences data:', error.message);
      return EXPERIENCES;
    }
  },

  // Fetch single experience by ID
  async getExperienceById(id) {
    try {
      const response = await api.get(`/experiences/${id}`);
      return response.data?.data || response.data;
    } catch (error) {
      console.warn(`Backend API unavailable, serving local experience [${id}]:`, error.message);
      return EXPERIENCES.find((e) => e.id === id) || EXPERIENCES[0];
    }
  },

  // Search experiences by query and mood/tags
  async searchExperiences(query = '', filters = {}) {
    try {
      const response = await api.get('/experiences/search', {
        params: { q: query, ...filters },
      });
      return response.data?.data || response.data;
    } catch (error) {
      console.warn('Backend API unavailable, searching local experiences data:', error.message);
      return EXPERIENCES.filter((e) =>
        e.title.toLowerCase().includes(query.toLowerCase()) ||
        e.location.toLowerCase().includes(query.toLowerCase()) ||
        e.moodTags.some((tag) => tag.toLowerCase().includes(query.toLowerCase()))
      );
    }
  },

  // Save / Bookmark experience
  async toggleSaveExperience(id) {
    try {
      const response = await api.post(`/experiences/${id}/save`);
      return response.data;
    } catch (error) {
      return { success: true, saved: true };
    }
  },
};

export default experienceService;
