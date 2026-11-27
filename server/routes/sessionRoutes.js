const express = require('express');
const router = express.Router();
const {
  getSessions,
  getSession,
  createSession,
  updateSession,
  deleteSession,
  bookmarkSession,
  getMyBookmarks,
  removeBookmark,
  registerForSession,
  cancelSessionRegistration,
  getMySessionRegistrations,
  getBookmarkedSessions
} = require('../controllers/sessionController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const { USER_ROLES } = require('../config/constants');

// Specific named routes BEFORE /:id parameterized routes
router.get('/bookmarks/my', protect, getMyBookmarks);
router.get('/my', protect, getMySessionRegistrations);
router.get('/bookmarked', protect, getBookmarkedSessions);

// List sessions — supports /expo/:expoId and ?expoId= query
router.get('/expo/:expoId', optionalAuth, getSessions);

// GET /api/v1/sessions?expoId=X
router.get('/', optionalAuth, getSessions);

// Single session
router.get('/:id', optionalAuth, getSession);

// CRUD (organizer/admin)
router.post('/', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), createSession);
router.put('/:id', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), updateSession);
router.delete('/:id', protect, authorize(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN), deleteSession);

// Session registration (attendee)
router.post('/:id/register', protect, registerForSession);
router.delete('/:id/register', protect, cancelSessionRegistration);

// Bookmarks
router.post('/:id/bookmark', protect, bookmarkSession);
router.delete('/:id/bookmark', protect, removeBookmark);

module.exports = router;
