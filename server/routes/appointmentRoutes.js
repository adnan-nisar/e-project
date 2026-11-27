const express = require('express');
const router = express.Router();
const {
  requestAppointment,
  getMyAppointments,
  updateAppointmentStatus,
  cancelAppointment
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/auth');

router.post('/', protect, requestAppointment);
router.get('/my', protect, getMyAppointments);
router.put('/:id/status', protect, updateAppointmentStatus);
router.put('/:id/cancel', protect, cancelAppointment);

module.exports = router;
