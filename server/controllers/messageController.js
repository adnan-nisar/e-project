const Message = require('../models/Message');
const User = require('../models/User');
const { createNotification } = require('../services/notificationService');

/**
 * @desc    Get list of conversations for current user with last message preview
 * @route   GET /api/v1/messages/conversations
 * @access  Private
 */
const getConversations = async (req, res, next) => {
  try {
    const currentUserId = req.user.id;

    // Find all messages involving the user
    const messages = await Message.find({
      $or: [{ sender: currentUserId }, { recipient: currentUserId }]
    })
      .sort({ createdAt: -1 })
      .populate('sender', 'name email avatar role company')
      .populate('recipient', 'name email avatar role company');

    // Group by conversationId to return most recent message per conversation
    const conversationMap = new Map();

    for (const msg of messages) {
      if (!conversationMap.has(msg.conversationId)) {
        // Determine the other participant
        const otherUser = msg.sender._id.toString() === currentUserId ? msg.recipient : msg.sender;

        conversationMap.set(msg.conversationId, {
          conversationId: msg.conversationId,
          otherUser,
          lastMessage: {
            id: msg._id,
            content: msg.content,
            sender: msg.sender._id,
            createdAt: msg.createdAt,
            isRead: msg.isRead
          },
          unreadCount: 0
        });
      }

      // Track unread count for current user
      if (msg.recipient._id.toString() === currentUserId && !msg.isRead) {
        const conv = conversationMap.get(msg.conversationId);
        conv.unreadCount += 1;
      }
    }

    const conversations = Array.from(conversationMap.values());

    res.status(200).json({
      success: true,
      count: conversations.length,
      data: conversations
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get messages in a conversation between current user and recipient
 * @route   GET /api/v1/messages/conversation/:conversationId
 * @access  Private
 */
const getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const currentUserId = req.user.id;

    // Security check: ensure current user is part of conversation
    if (!conversationId.includes(currentUserId)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view messages in this conversation'
      });
    }

    const messages = await Message.find({ conversationId })
      .populate('sender', 'name avatar role')
      .populate('recipient', 'name avatar role')
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Send direct message to another user
 * @route   POST /api/v1/messages
 * @access  Private
 */
const sendMessage = async (req, res, next) => {
  try {
    const { recipientId, content, attachments = [] } = req.body;
    const currentUserId = req.user.id;

    if (!recipientId || !content) {
      return res.status(400).json({
        success: false,
        message: 'Recipient ID and message content are required'
      });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: 'Recipient user not found'
      });
    }

    // Standardized conversationId (sorted user IDs)
    const participants = [currentUserId, recipientId.toString()].sort();
    const conversationId = participants.join('_');

    const message = await Message.create({
      sender: currentUserId,
      recipient: recipientId,
      conversationId,
      content,
      attachments
    });

    const populated = await Message.findById(message._id)
      .populate('sender', 'name avatar role company')
      .populate('recipient', 'name avatar role company');

    // Send notification
    await createNotification({
      userId: recipientId,
      type: 'message',
      title: `Message from ${req.user.name}`,
      body: content.length > 80 ? `${content.substring(0, 80)}...` : content,
      data: { conversationId, senderId: currentUserId },
      link: `/messages/${conversationId}`
    });

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark all messages in conversation as read
 * @route   PUT /api/v1/messages/conversation/:conversationId/read
 * @access  Private
 */
const markAsRead = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const currentUserId = req.user.id;

    await Message.updateMany(
      {
        conversationId,
        recipient: currentUserId,
        isRead: false
      },
      {
        $set: {
          isRead: true,
          readAt: new Date()
        }
      }
    );

    res.status(200).json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getConversations,
  getMessages,
  sendMessage,
  markAsRead
};
