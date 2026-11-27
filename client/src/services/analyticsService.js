import api from './api';

export const analyticsService = {
  getAdminOverview: () => {
    return api.get('/analytics/overview');
  },

  getRegistrationTrends: (range = '30d') => {
    return api.get(`/analytics/registrations?range=${range}`);
  },

  getBoothOccupancy: () => {
    return api.get('/analytics/booths');
  },

  getExpoCategoryDistribution: () => {
    return api.get('/analytics/categories');
  },
};
