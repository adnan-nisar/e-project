import api from './api';

export const registrationService = {
  registerForExpo: (expoId, data = {}) => {
    return api.post(`/registrations/expo/${expoId}`, data);
  },

  getMyRegistrations: () => {
    return api.get('/registrations/my');
  },

  cancelRegistration: (registrationId) => {
    return api.delete(`/registrations/${registrationId}`);
  },

  getAttendeesByExpo: (expoId, params = {}) => {
    const searchParams = new URLSearchParams(params);
    return api.get(`/registrations/expo/${expoId}/attendees?${searchParams.toString()}`);
  },
};
