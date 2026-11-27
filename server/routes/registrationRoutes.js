const express = require('express');
const router = express.Router();
const {
  registerForExpo,
  getMyRegistrations,
  getExpoRegistrations,
  getAllRegistrations,
  cancelRegistration,
  markAttended
} = require('../controllers/registrationController');
const { protect, authorize } = require('../middleware/auth');
const { USER_ROLES } = require('../config/constants');

router.get('/', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getAllRegistrations);
router.post('/', protect, registerForExpo);
router.post('/expo/:expoId', protect, registerForExpo);
router.get('/my', protect, getMyRegistrations);
router.get('/expo/:expoId', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getExpoRegistrations);
router.put('/:id/cancel', protect, cancelRegistration);
router.delete('/:id', protect, cancelRegistration);
router.put('/:id/attend', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), markAttended);

module.exports = router;
