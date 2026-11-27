const express = require('express');
const router = express.Router();
const {
  submitContactInquiry,
  submitFeedback,
  getExpoFeedback,
  getUserFeedback,
  getAllFeedback,
  respondToFeedback
} = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/auth');
const { USER_ROLES } = require('../config/constants');

router.post('/contact', submitContactInquiry);
router.get('/', protect, authorize(USER_ROLES.ADMIN, USER_ROLES.ORGANIZER), getAllFeedback);
router.post('/', protect, submitFeedback);
router.get('/expo/:expoId', getExpoFeedback);
router.get('/my', protect, getUserFeedback);
router.patch('/:id/respond', protect, authorize(USER_ROLES.ADMIN, USER_ROLES.ORGANIZER), respondToFeedback);

module.exports = router;
