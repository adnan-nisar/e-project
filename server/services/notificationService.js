const Notification = require('../models/Notification');

let ioInstance = null;

const setNotificationIO = (io) => {
  ioInstance = io;
};

const getIO = () => ioInstance;

/**
 * Create a new notification, persist it to DB, and emit in real-time via Socket.IO
 * @param {object} params
 * @param {string} params.userId
 * @param {string} params.type
 * @param {string} params.title
 * @param {string} params.body
 * @param {object} [params.data]
 * @param {string} [params.link]
 * @returns {Promise<Notification>}
 */
const createNotification = async ({ userId, type, title, body, data = {}, link = '' }) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      body,
      data,
      link
    });

    if (ioInstance) {
      ioInstance.to(`user:${userId}`).emit('notification:new', notification);
    }

    return notification;
  } catch (error) {
    console.error(`[NotificationService] Error creating notification for user ${userId}:`, error.message);
    return null;
  }
};

module.exports = {
  setNotificationIO,
  getIO,
  createNotification
};
