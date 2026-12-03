import api from './api';

function getUserId() {
  try {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed._id || parsed.id || null;
  } catch {
    return null;
  }
}

function getSavedExpKey() {
  const uid = getUserId();
  return uid ? `echo_saved_experiences_${uid}` : 'echo_saved_experiences_guest';
}

function getSavedMemKey() {
  const uid = getUserId();
  return uid ? `echo_saved_memories_${uid}` : 'echo_saved_memories_guest';
}

function getSavedPlacesKey() {
  const uid = getUserId();
  return uid ? `echo_saved_places_${uid}` : 'echo_saved_places_guest';
}

// 💾 Manages saved experiences & memories with seamless localStorage persistence
export const savedManager = {
  // --- Experiences ---
  getSavedExperiences() {
    try {
      const key = getSavedExpKey();
      let data = localStorage.getItem(key);
      if (!data && key.endsWith('_guest')) {
        const legacy = localStorage.getItem('echo_saved_experiences');
        if (legacy) data = legacy;
      }
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  isExperienceSaved(id) {
    if (!id) return false;
    const list = this.getSavedExperiences();
    return list.some((item) => String(item._id || item.id) === String(id));
  },

  toggleSaveExperience(experience) {
    if (!experience) return { saved: false, total: 0 };
    const id = experience._id || experience.id;
    const list = this.getSavedExperiences();
    const index = list.findIndex((item) => String(item._id || item.id) === String(id));
    let saved;

    if (index > -1) {
      list.splice(index, 1);
      saved = false;
    } else {
      // Normalize object shape for reliable rendering
      const normalized = {
        _id: id,
        id: id,
        name: experience.name || experience.title || 'Egyptian Sanctuary',
        title: experience.name || experience.title || 'Egyptian Sanctuary',
        description: experience.description || experience.subtitle || '',
        price: experience.price || 0,
        duration: experience.duration || 1,
        durationDays: experience.durationDays,
        durationUnit: experience.durationUnit,
        location: experience.location || 'Egypt',
        category: experience.category || 'Curated',
        moods: experience.moods || experience.moodTags || [],
        images: experience.images?.length ? experience.images : [experience.image || 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=800&q=80'],
        image: experience.images?.[0] || experience.image || 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=800&q=80',
        rating: experience.rating || 4.9,
        savedAt: new Date().toISOString(),
      };
      list.unshift(normalized);
      saved = true;
    }

    try {
      localStorage.setItem(getSavedExpKey(), JSON.stringify(list));
      localStorage.removeItem('echo_saved_experiences');
    } catch (e) {
      console.warn('LocalStorage error saving experience:', e);
    }

    // Sync with backend if logged in
    const token = localStorage.getItem('token');
    if (token && id) {
      api.post(`/experiences/${id}/save`).catch(() => {});
    }

    // Dispatch global event for instant reactive UI updates
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('echo:saved-changed', {
        detail: { type: 'experience', id, saved, totalCount: this.getTotalCount() }
      }));
    }

    return { saved, total: list.length };
  },

  removeSavedExperience(id) {
    const list = this.getSavedExperiences().filter((item) => String(item._id || item.id) !== String(id));
    try {
      localStorage.setItem(getSavedExpKey(), JSON.stringify(list));
      localStorage.removeItem('echo_saved_experiences');
    } catch (e) {
      void e;
    }

    const token = localStorage.getItem('token');
    if (token && id) {
      api.post(`/experiences/${id}/save`).catch(() => {});
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('echo:saved-changed', {
        detail: { type: 'experience', id, saved: false, totalCount: this.getTotalCount() }
      }));
    }
    return list;
  },

  // --- Memories ---
  getSavedMemories() {
    try {
      const key = getSavedMemKey();
      let data = localStorage.getItem(key);
      if (!data && key.endsWith('_guest')) {
        const legacy = localStorage.getItem('echo_saved_memories');
        if (legacy) data = legacy;
      }
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  isMemorySaved(id) {
    if (!id) return false;
    const list = this.getSavedMemories();
    return list.some((item) => String(item._id || item.id) === String(id));
  },

  toggleSaveMemory(memory) {
    if (!memory) return { saved: false, total: 0 };
    const id = memory._id || memory.id;
    const list = this.getSavedMemories();
    const index = list.findIndex((item) => String(item._id || item.id) === String(id));
    let saved;

    if (index > -1) {
      list.splice(index, 1);
      saved = false;
    } else {
      const normalized = {
        _id: id,
        id: id,
        title: memory.title || 'Sacred Memory',
        description: memory.description || memory.quote || '',
        quote: memory.quote || memory.description || '',
        location: memory.location || memory.experience?.location || 'Egypt',
        author: memory.author || memory.user?.name || 'Explorer',
        authorLocation: memory.authorLocation || 'Egypt',
        images: memory.images?.length ? memory.images : [memory.image || 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80'],
        image: memory.images?.[0] || memory.image || 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80',
        savedAt: new Date().toISOString(),
      };
      list.unshift(normalized);
      saved = true;
    }

    try {
      localStorage.setItem(getSavedMemKey(), JSON.stringify(list));
      localStorage.removeItem('echo_saved_memories');
    } catch (e) {
      void e;
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('echo:saved-changed', {
        detail: { type: 'memory', id, saved, totalCount: this.getTotalCount() }
      }));
    }

    return { saved, total: list.length };
  },

  removeSavedMemory(id) {
    const list = this.getSavedMemories().filter((item) => String(item._id || item.id) !== String(id));
    try {
      localStorage.setItem(getSavedMemKey(), JSON.stringify(list));
      localStorage.removeItem('echo_saved_memories');
    } catch (e) {
      void e;
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('echo:saved-changed', {
        detail: { type: 'memory', id, saved: false, totalCount: this.getTotalCount() }
      }));
    }
    return list;
  },

  getSavedPlaces() {
    try {
      const data = localStorage.getItem(getSavedPlacesKey());
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  isPlaceSaved(placeId) {
    if (!placeId) return false;
    return this.getSavedPlaces().some((item) => String(item.placeId || item.id) === String(placeId));
  },

  toggleSavePlace(place, section = 'hotels') {
    if (!place) return { saved: false, total: 0 };
    const id = place.placeId || place.id;
    const list = this.getSavedPlaces();
    const index = list.findIndex((item) => String(item.placeId || item.id) === String(id));
    let saved;

    if (index > -1) {
      list.splice(index, 1);
      saved = false;
    } else {
      const normalized = {
        id,
        placeId: id,
        name: place.name || 'Saved Place',
        section: place.section || section,
        governorate: place.governorate || 'Egypt',
        address: place.address || '',
        summary: place.summary || '',
        rating: place.rating || 0,
        userRatingCount: place.userRatingCount || 0,
        priceLevel: place.priceLevel || null,
        photoName: place.photoName || '',
        imageUrl: place.imageUrl || '',
        websiteUri: place.websiteUri || '',
        googleMapsUri: place.googleMapsUri || '',
        location: place.location || null,
        savedAt: new Date().toISOString(),
      };
      list.unshift(normalized);
      saved = true;
    }

    try {
      localStorage.setItem(getSavedPlacesKey(), JSON.stringify(list));
    } catch (e) {
      console.warn('LocalStorage error saving place:', e);
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('echo:saved-changed', {
        detail: { type: 'place', id, saved, totalCount: this.getTotalCount() }
      }));
    }

    return { saved, total: list.length };
  },

  removeSavedPlace(placeId) {
    const list = this.getSavedPlaces().filter((item) => String(item.placeId || item.id) !== String(placeId));
    try {
      localStorage.setItem(getSavedPlacesKey(), JSON.stringify(list));
    } catch (e) {
      void e;
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('echo:saved-changed', {
        detail: { type: 'place', id: placeId, saved: false, totalCount: this.getTotalCount() }
      }));
    }
    return list;
  },

  getTotalCount() {
    return this.getSavedExperiences().length + this.getSavedMemories().length + this.getSavedPlaces().length;
  },
};

export default savedManager;
