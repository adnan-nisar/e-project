const express = require('express');
const router = express.Router();
const {
  getMyProfile,
  updateMyProfile,
  uploadMyAvatar,
  deleteMyAvatar,
  getUsers,
  getUser,
  updateUser,
  deleteUser
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');

// Current authenticated user profile & avatar (all roles)
router.get('/me', protect, getMyProfile);
router.put('/me', protect, updateMyProfile);
router.post('/me/avatar', protect, uploadImage.single('avatar'), uploadMyAvatar);
router.delete('/me/avatar', protect, deleteMyAvatar);

// Admin-only user directory and management
router.get('/', protect, authorize('admin'), getUsers);
router.route('/:id')
  .get(protect, authorize('admin'), getUser)
  .put(protect, authorize('admin'), updateUser)
  .delete(protect, authorize('admin'), deleteUser);

module.exports = router;
