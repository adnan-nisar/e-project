const express = require('express');
const router = express.Router();
const {
  getExpos,
  getExpo,
  getCategories,
  createExpo,
  updateExpo,
  deleteExpo,
  uploadExpoImage,
  getFeaturedExpos,
  getExpoStats
} = require('../controllers/expoController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');
const { USER_ROLES } = require('../config/constants');

router.get('/', optionalAuth, getExpos);
router.get('/featured', getFeaturedExpos);
router.get('/categories', getCategories);
router.get('/search', optionalAuth, getExpos);
router.get('/:identifier', getExpo);
router.get('/:id/stats', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getExpoStats);

router.post('/', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), createExpo);
router.put('/:id', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), updateExpo);
router.delete('/:id', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), deleteExpo);
router.post(
  '/:id/images',
  protect,
  authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN),
  uploadImage.single('image'),
  uploadExpoImage
);

module.exports = router;
