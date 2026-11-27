const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getRegistrationTrends,
  getBoothOccupancy,
  getSessionPopularity,
  getExpoPerformance,
  getCategoriesDistribution
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');
const { USER_ROLES } = require('../config/constants');

router.get('/dashboard', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getDashboardStats);
router.get('/overview', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getDashboardStats);

router.get('/registration-trends', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getRegistrationTrends);
router.get('/registrations', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getRegistrationTrends);

router.get('/booth-occupancy', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getBoothOccupancy);
router.get('/booths', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getBoothOccupancy);

router.get('/categories', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getCategoriesDistribution);
router.get('/session-popularity', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getSessionPopularity);
router.get('/expo-performance/:expoId', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getExpoPerformance);

module.exports = router;
