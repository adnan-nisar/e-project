const jwt = require('jsonwebtoken');
const cookie = require('cookie');
const User = require('../models/User');
const Message = require('../models/Message');
const { setNotificationIO, createNotification } = require('../services/notificationService');

const setupSocketIO = (io) => {
  setNotificationIO(io);

  // Authentication Middleware for Socket.IO
  io.use(async (socket, next) => {
    try {
      let token = null;

      // Check auth header / handshake query
      if (socket.handshake.auth && socket.handshake.auth.token) {
        token = socket.handshake.auth.token;
      } else if (socket.handshake.query && socket.handshake.query.token) {
        token = socket.handshake.query.token;
      } else if (socket.handshake.headers.cookie) {
        const parsedCookies = cookie.parse(socket.handshake.headers.cookie);
        token = parsedCookies.accessToken || parsedCookies.token;
      }

      if (!token) {
        return next(new Error('Authentication error: Token required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'eventsphere_super_secret_jwt_key_default');
      const user = await User.findById(decoded.id).select('-password');
      if (!user || !user.isActive) {
        return next(new Error('Authentication error: User invalid or inactive'));
      }

      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication error: ' + err.message));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    console.log(`[Socket] User connected: ${socket.user.name} (${userId})`);

    // Join personal user room for direct notifications and messages
    socket.join(`user:${userId}`);
    socket.join(`user-${userId}`);

    // Join expo-wide room for real-time booth updates or live agenda changes
    socket.on('expo:join', (expoId) => {
      socket.join(`expo:${expoId}`);
      socket.join(`expo-${expoId}`);
      console.log(`[Socket] User ${userId} joined expo:${expoId}`);
    });

    socket.on('expo:leave', (expoId) => {
      socket.leave(`expo:${expoId}`);
      socket.leave(`expo-${expoId}`);
      console.log(`[Socket] User ${userId} left expo:${expoId}`);
    });

    // Handle real-time chat message sending
    socket.on('message:send', async (data, callback) => {
      try {
        const { recipientId, content, attachments = [] } = data;
        if (!recipientId || !content) {
          if (callback) callback({ success: false, message: 'Recipient and content are required' });
          return;
        }

        // Standardized conversationId (sorted user IDs)
        const participants = [userId, recipientId.toString()].sort();
        const conversationId = participants.join('_');

        const message = await Message.create({
          sender: userId,
          recipient: recipientId,
          conversationId,
          content,
          attachments
        });

        const populatedMessage = await Message.findById(message._id)
          .populate('sender', 'name avatar role')
          .populate('recipient', 'name avatar role');

        // Emit to recipient
        io.to(`user:${recipientId}`).emit('message:receive', populatedMessage);
        // Also emit back to sender (for multi-device sync)
        io.to(`user:${userId}`).emit('message:sent', populatedMessage);

        // Notify recipient
        await createNotification({
          userId: recipientId,
          type: 'message',
          title: `New message from ${socket.user.name}`,
          body: content.length > 60 ? `${content.substring(0, 60)}...` : content,
          data: { conversationId, senderId: userId },
          link: `/messages/${conversationId}`
        });

        if (callback) callback({ success: true, message: populatedMessage });
      } catch (err) {
        console.error('[Socket] Error sending message:', err.message);
        if (callback) callback({ success: false, error: err.message });
      }
    });

    // Handle booth status update broadcasts
    socket.on('booth:update', (data) => {
      const { expoId, booth } = data;
      if (expoId) {
        io.to(`expo:${expoId}`).to(`expo-${expoId}`).emit('booth:updated', booth);
      }
    });

    // Handle booth assignment broadcast
    socket.on('booth:assign', (data) => {
      const { userId: targetUserId, booth, expoId } = data;
      if (targetUserId) {
        io.to(`user-${targetUserId}`).to(`user:${targetUserId}`).emit('boothAssigned', { booth, expoId });
      }
    });

    // Handle application status broadcast
    socket.on('application:update', (data) => {
      const { userId: targetUserId, application } = data;
      if (targetUserId) {
        io.to(`user:${targetUserId}`).to(`user-${targetUserId}`).emit('application:updated', application);
        io.to(`user-${targetUserId}`).emit('applicationUpdate', application);
      }
    });

    // Handle organizer announcement broadcast to expo room
    socket.on('announcement', (data) => {
      if (socket.user.role !== 'organizer' && socket.user.role !== 'admin') {
        return;
      }
      const { expoId, title, message, ...rest } = data || {};
      if (expoId) {
        io.to(`expo-${expoId}`).to(`expo:${expoId}`).emit('announcement', {
          expoId,
          title,
          message,
          sender: { id: userId, name: socket.user.name },
          timestamp: new Date().toISOString(),
          ...rest
        });
      }
    });

    // Handle schedule update broadcast
    socket.on('schedule:update', (data) => {
      const { expoId, session } = data;
      if (expoId) {
        io.to(`expo:${expoId}`).to(`expo-${expoId}`).emit('schedule:updated', session);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] User disconnected: ${userId}`);
    });
  });

  return io;
};

module.exports = {
  setupSocketIO,
  createNotification
};
