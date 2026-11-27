const express = require('express');
const router = express.Router();
const {
  recordBoothVisit,
  getBoothTraffic,
  recordSessionCheckIn,
  getSessionAttendance
} = require('../controllers/trafficController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/booth-visit', recordBoothVisit);
router.get('/booth/:boothId', authorize('exhibitor', 'organizer', 'admin'), getBoothTraffic);

router.post('/session-checkin', recordSessionCheckIn);
router.get('/session/:sessionId', authorize('organizer', 'admin'), getSessionAttendance);

module.exports = router;
