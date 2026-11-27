const express = require('express');
const router = express.Router();
const {
  getAdminDashboardData,
  getOrganizerDashboardData,
  getExhibitorDashboardData,
  getAttendeeDashboardData,
  getOrganizerExpos,
  getOrganizerApplications,
  getOrganizerAnalytics
} = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');
const { USER_ROLES } = require('../config/constants');

// Platform Administrator Dashboard
router.get('/admin/dashboard', protect, authorize(USER_ROLES.ADMIN), getAdminDashboardData);

// Expo Organizer Dashboard (Scoped to owned expos)
router.get('/organizer/dashboard', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getOrganizerDashboardData);
router.get('/dashboard/organizer/expos', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getOrganizerExpos);
router.get('/dashboard/organizer/applications', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getOrganizerApplications);
router.get('/dashboard/organizer/analytics', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), getOrganizerAnalytics);

// Exhibitor Dashboard (Scoped to company data)
router.get('/exhibitor/dashboard', protect, authorize(USER_ROLES.EXHIBITOR), getExhibitorDashboardData);

// Attendee Dashboard (Scoped to visitor profile)
router.get('/attendee/dashboard', protect, authorize(USER_ROLES.ATTENDEE), getAttendeeDashboardData);

module.exports = router;
