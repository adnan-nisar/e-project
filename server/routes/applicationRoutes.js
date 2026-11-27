const express = require('express');
const router = express.Router();
const {
  applyToExpo,
  getAllApplications,
  getMyApplications,
  getExpoApplications,
  getApplication,
  updateApplicationStatus,
  withdrawApplication,
  uploadDocument
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');
const { uploadDocument: uploadDocMiddleware } = require('../middleware/upload');
const { USER_ROLES } = require('../config/constants');

router.post('/', protect, authorize(USER_ROLES.EXHIBITOR, USER_ROLES.ADMIN), applyToExpo);
router.get('/', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getAllApplications);
router.get('/my', protect, getMyApplications);
router.get('/expo/:expoId', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getExpoApplications);
router.get('/:id', protect, getApplication);
router.put('/:id/status', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), updateApplicationStatus);
router.put('/:id/withdraw', protect, withdrawApplication);
router.post('/:id/documents', protect, uploadDocMiddleware.single('document'), uploadDocument);

module.exports = router;
