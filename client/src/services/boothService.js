import api from './api';

export const boothService = {
  getBoothsByExpo: (expoId) => {
    return api.get(`/booths/expo/${expoId}`);
  },

  getBoothById: (id) => {
    return api.get(`/booths/${id}`);
  },

  reserveBooth: (boothId, data = {}) => {
    return api.post(`/booths/${boothId}/reserve`, data);
  },

  releaseBooth: (boothId) => {
    return api.post(`/booths/${boothId}/release`);
  },

  updateBoothStatus: (boothId, status, assignedTo = null) => {
    return api.patch(`/booths/${boothId}/status`, { status, assignedTo });
  },

  createBooth: (data) => {
    return api.post('/booths', data);
  },

  batchCreateBooths: (expoId, booths) => {
    return api.post(`/booths/batch/${expoId}`, { booths });
  },

  getFloorPlan: (expoId) => {
    return api.get(`/booths/floorplan/${expoId}`);
  },

  generateFloorPlan: (expoId, { rows, cols }) => {
    return api.post(`/booths/generate/${expoId}`, { rows, cols });
  },

  assignBooth: (boothId, data = {}) => {
    return api.patch(`/booths/${boothId}/assign`, data);
  },
};
