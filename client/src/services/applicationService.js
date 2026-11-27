import api from './api';

export const applicationService = {
  getAllApplications: (params = {}) => {
    const searchParams = new URLSearchParams(params);
    return api.get(`/applications?${searchParams.toString()}`);
  },

  getMyApplications: () => {
    return api.get('/applications/my');
  },

  submitApplication: (data) => {
    return api.post('/applications', data);
  },

  updateApplicationStatus: (id, status, notes = '') => {
    return api.patch(`/applications/${id}/status`, { status, notes });
  },

  getApplicationById: (id) => {
    return api.get(`/applications/${id}`);
  },

  approveApplication: (id, data = {}) => {
    return api.patch(`/applications/${id}/approve`, data);
  },

  rejectApplication: (id, reason = '') => {
    return api.patch(`/applications/${id}/reject`, { reason });
  },
};
