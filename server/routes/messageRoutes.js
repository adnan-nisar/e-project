const express = require('express');
const router = express.Router();
const {
  getConversations,
  getMessages,
  sendMessage,
  markAsRead
} = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.get('/conversations', protect, getConversations);
router.get('/conversation/:conversationId', protect, getMessages);
router.post('/', protect, sendMessage);
router.put('/conversation/:conversationId/read', protect, markAsRead);

module.exports = router;
