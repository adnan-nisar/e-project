const express = require('express');
const router = express.Router();
const {
  getExhibitors,
  getExhibitorProfile,
  getMyExhibitorProfile,
  updateMyExhibitorProfile,
  getMyExhibitorApplications,
  getMyExhibitorBooth,
  getMyStaff,
  addStaffMember,
  removeStaffMember,
  createExhibitorProfile,
  updateExhibitorProfile,
  getExhibitorsByExpo,
  addProduct,
  updateProduct,
  removeProduct
} = require('../controllers/exhibitorController');
const { protect, authorize } = require('../middleware/auth');
const { USER_ROLES } = require('../config/constants');

// Public exhibitor directory
router.get('/', getExhibitors);

// Exhibitor self-service portal (/me routes must precede /:id)
router.get('/me', protect, getMyExhibitorProfile);
router.put('/me', protect, authorize(USER_ROLES.EXHIBITOR, USER_ROLES.ADMIN), updateMyExhibitorProfile);
router.get('/me/applications', protect, authorize(USER_ROLES.EXHIBITOR, USER_ROLES.ADMIN), getMyExhibitorApplications);
router.get('/me/booth', protect, authorize(USER_ROLES.EXHIBITOR, USER_ROLES.ADMIN), getMyExhibitorBooth);
router.get('/me/staff', protect, authorize(USER_ROLES.EXHIBITOR, USER_ROLES.ADMIN), getMyStaff);
router.post('/me/staff', protect, authorize(USER_ROLES.EXHIBITOR, USER_ROLES.ADMIN), addStaffMember);
router.delete('/me/staff/:staffId', protect, authorize(USER_ROLES.EXHIBITOR, USER_ROLES.ADMIN), removeStaffMember);

router.get('/profile/:userId', getExhibitorProfile);
router.get('/expo/:expoId', getExhibitorsByExpo);

router.post('/', protect, authorize(USER_ROLES.EXHIBITOR, USER_ROLES.ADMIN), createExhibitorProfile);
router.put('/:id', protect, authorize(USER_ROLES.EXHIBITOR, USER_ROLES.ADMIN), updateExhibitorProfile);

router.post('/products', protect, authorize(USER_ROLES.EXHIBITOR, USER_ROLES.ADMIN), addProduct);
router.put('/products/:productId', protect, authorize(USER_ROLES.EXHIBITOR, USER_ROLES.ADMIN), updateProduct);
router.delete('/products/:productId', protect, authorize(USER_ROLES.EXHIBITOR, USER_ROLES.ADMIN), removeProduct);

module.exports = router;
