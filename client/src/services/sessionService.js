import api from './api';

export const sessionService = {
  getSessionsByExpo: (expoId) => {
    return api.get(`/sessions/expo/${expoId}`);
  },

  getSessionsByExpoId: (expoId) => {
    return api.get(`/sessions?expoId=${expoId}`);
  },

  createSession: (data) => {
    return api.post('/sessions', data);
  },

  updateSession: (id, data) => {
    return api.put(`/sessions/${id}`, data);
  },

  deleteSession: (id) => {
    return api.delete(`/sessions/${id}`);
  },

  bookmarkSession: (sessionId) => {
    return api.post(`/sessions/${sessionId}/bookmark`);
  },

  unbookmarkSession: (sessionId) => {
    return api.delete(`/sessions/${sessionId}/bookmark`);
  },

  getBookmarkedSessions: () => {
    return api.get('/sessions/bookmarked');
  },
};
