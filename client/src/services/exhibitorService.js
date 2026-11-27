import api from './api';

export const exhibitorService = {
  getAllExhibitors: (params = {}) => {
    const searchParams = new URLSearchParams(params);
    return api.get(`/exhibitors?${searchParams.toString()}`);
  },

  getExhibitorById: (id) => {
    return api.get(`/exhibitors/${id}`);
  },

  getMyProfile: () => {
    return api.get('/exhibitors/profile/me');
  },

  updateMyProfile: (data) => {
    return api.put('/exhibitors/profile/me', data);
  },

  getProducts: (exhibitorId) => {
    return api.get(`/exhibitors/${exhibitorId}/products`);
  },

  getMyProducts: () => {
    return api.get('/exhibitors/products/my');
  },

  createProduct: (data) => {
    return api.post('/exhibitors/products', data);
  },

  updateProduct: (id, data) => {
    return api.put(`/exhibitors/products/${id}`, data);
  },

  deleteProduct: (id) => {
    return api.delete(`/exhibitors/products/${id}`);
  },

  getStaff: () => {
    return api.get('/exhibitors/staff');
  },

  addStaff: (data) => {
    return api.post('/exhibitors/staff', data);
  },

  removeStaff: (id) => {
    return api.delete(`/exhibitors/staff/${id}`);
  },
};
