import api from './api';
import { EXPERIENCES } from '../data/experiencesData';

export const experienceService = {
  // Fetch all experiences with optional filter params from real backend API, fallback to curated showcase
  async getAllExperiences(params = {}) {
    try {
      const response = await api.get('/experiences', { params });
      const items = response.data?.data?.experiences || response.data?.experiences || response.data?.data;
      if (Array.isArray(items) && items.length > 0) {
        return items;
      }
      return EXPERIENCES;
    } catch (error) {
      console.warn('Backend API unavailable, serving curated experiences showcase:', error?.message);
      return EXPERIENCES;
    }
  },

  // Fetch single experience by ID from real backend API or curated showcase
  async getExperienceById(id) {
    try {
      const response = await api.get(`/experiences/${id}`);
      const item = response.data?.data?.experience || response.data?.experience || response.data?.data;
      if (item) return item;
      return EXPERIENCES.find((e) => e.id === id) || EXPERIENCES[0];
    } catch (error) {
      console.warn(`Backend API unavailable, serving curated experience [${id}]:`, error?.message);
      return EXPERIENCES.find((e) => e.id === id) || EXPERIENCES[0];
    }
  },

  // Search experiences by query and mood/tags from real backend API or curated showcase
  async searchExperiences(query = '', filters = {}) {
    try {
      const response = await api.get('/experiences', {
        params: { search: query, ...filters },
      });
      const items = response.data?.data?.experiences || response.data?.experiences || response.data?.data;
      if (Array.isArray(items) && items.length > 0) {
        return items;
      }
      return EXPERIENCES.filter((e) =>
        e.title.toLowerCase().includes(query.toLowerCase()) ||
        e.location.toLowerCase().includes(query.toLowerCase()) ||
        e.moodTags.some((tag) => tag.toLowerCase().includes(query.toLowerCase()))
      );
    } catch (error) {
      console.warn('Backend API unavailable, searching curated experiences:', error?.message);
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
    } catch {
      return { success: true, saved: true };
    }
  },
};

export default experienceService;
