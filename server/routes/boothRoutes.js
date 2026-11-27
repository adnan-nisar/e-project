const express = require('express');
const router = express.Router();
const {
  getBoothsByExpo,
  getBooth,
  updateBooth,
  assignBooth,
  assignBoothPatch,
  releaseBooth,
  getFloorPlan,
  generateFloorPlan,
  requestBooth
} = require('../controllers/boothController');
const { protect, authorize } = require('../middleware/auth');
const { USER_ROLES } = require('../config/constants');

// Floor plan routes (must come before /:id to avoid route conflict)
router.get('/floorplan/:expoId', getFloorPlan);
router.post('/generate/:expoId', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), generateFloorPlan);

router.get('/expo/:expoId', getBoothsByExpo);
router.get('/:id', getBooth);

router.put('/:id', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), updateBooth);

// Assign booth — supports both POST (original) and PATCH (new spec)
router.post('/:id/assign', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), assignBooth);
router.patch('/:boothId/assign', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), assignBoothPatch);

// Exhibitor requests a specific booth
router.post('/:boothId/request', protect, authorize(USER_ROLES.EXHIBITOR, USER_ROLES.ADMIN), requestBooth);

router.post('/:id/release', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), releaseBooth);

module.exports = router;
