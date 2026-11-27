import api from './api';

export const messageService = {
  getConversations: () => {
    return api.get('/messages/conversations');
  },

  getMessages: (userId) => {
    return api.get(`/messages/${userId}`);
  },

  sendMessage: (recipientId, content) => {
    return api.post('/messages', { recipientId, content });
  },

  markAsRead: (senderId) => {
    return api.put(`/messages/read/${senderId}`);
  },
};
