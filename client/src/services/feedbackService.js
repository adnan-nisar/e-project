import api from './api';

export const feedbackService = {
  submitContact: (data) => {
    return api.post('/feedback/contact', data);
  },

  submitFeedback: (data) => {
    return api.post('/feedback', data);
  },

  getAllFeedback: (params = {}) => {
    const searchParams = new URLSearchParams(params);
    return api.get(`/feedback?${searchParams.toString()}`);
  },

  getExpoFeedback: (expoId) => {
    return api.get(`/feedback/expo/${expoId}`);
  },
};
