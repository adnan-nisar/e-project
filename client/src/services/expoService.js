import api from './api';

export const expoService = {
  getAllExpos: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        searchParams.append(key, val);
      }
    });
    const queryString = searchParams.toString();
    return api.get(`/expos${queryString ? `?${queryString}` : ''}`);
  },

  getFeaturedExpos: (limit = 6) => {
    return api.get(`/expos/featured?limit=${limit}`);
  },

  getCategories: () => {
    return api.get('/expos/categories');
  },

  getExpoByIdOrSlug: (idOrSlug) => {
    return api.get(`/expos/${idOrSlug}`);
  },

  createExpo: (data) => {
    return api.post('/expos', data);
  },

  updateExpo: (id, data) => {
    return api.put(`/expos/${id}`, data);
  },

  deleteExpo: (id) => {
    return api.delete(`/expos/${id}`);
  },
};
