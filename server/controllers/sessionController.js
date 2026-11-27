const Session = require('../models/Session');
const Expo = require('../models/Expo');
const Bookmark = require('../models/Bookmark');
const SessionCheckIn = require('../models/SessionCheckIn');
const { sessionSchema } = require('../utils/validators');

/**
 * @desc    Get all sessions for an expo with search/filter
 * @route   GET /api/v1/sessions/expo/:expoId   (legacy)
 * @route   GET /api/v1/sessions?expoId=X       (new)
 * @access  Public
 */
const getSessions = async (req, res, next) => {
  try {
    // Support both /expo/:expoId route and ?expoId= query param
    const expoId = req.params.expoId || req.query.expoId;
    const { category, search, isFeatured, date } = req.query;

    const query = {};
    if (expoId) {
      query.expo = expoId;
    }

    if (category) {
      query.category = category;
    }

    if (isFeatured !== undefined) {
      query.isFeatured = isFeatured === 'true';
    }

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.startTime = { $gte: startOfDay, $lte: endOfDay };
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'speakers.name': { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }

    const sessions = await Session.find(query).sort({ startTime: 1 });

    // If user is authenticated, determine bookmark status for each session
    let userBookmarks = [];
    if (req.user) {
      const bookmarks = await Bookmark.find({
        user: req.user.id,
        expo: expoId
      }).select('session');
      userBookmarks = bookmarks.map((b) => b.session.toString());
    }

    const sessionsWithBookmarkFlag = sessions.map((s) => {
      const obj = s.toObject();
      obj.isBookmarked = userBookmarks.includes(s._id.toString());
      return obj;
    });

    res.status(200).json({
      success: true,
      count: sessionsWithBookmarkFlag.length,
      data: sessionsWithBookmarkFlag
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single session by ID
 * @route   GET /api/v1/sessions/:id
 * @access  Public
 */
const getSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id).populate('expo', 'title slug startDate endDate venue');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    const obj = session.toObject();
    if (req.user) {
      const bookmark = await Bookmark.findOne({ user: req.user.id, session: session._id });
      obj.isBookmarked = !!bookmark;
    }

    res.status(200).json({
      success: true,
      data: obj
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new schedule session
 * @route   POST /api/v1/sessions
 * @access  Private (Organizer, Admin)
 */
const createSession = async (req, res, next) => {
  try {
    const validation = sessionSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.error.errors[0].message,
        errors: validation.error.errors.map((e) => e.message)
      });
    }

    const { expoId } = req.body;
    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found'
      });
    }

    if (req.user.role !== 'admin' && expo.organizer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to create sessions for this expo'
      });
    }

    const session = await Session.create({
      ...req.body,
      expo: expoId
    });

    res.status(201).json({
      success: true,
      data: session,
      message: 'Session created successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update session details
 * @route   PUT /api/v1/sessions/:id
 * @access  Private (Organizer, Admin)
 */
const updateSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    const expo = await Expo.findById(session.expo);
    if (req.user.role !== 'admin' && expo.organizer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit sessions for this expo'
      });
    }

    const updated = await Session.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: updated,
      message: 'Session updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a session
 * @route   DELETE /api/v1/sessions/:id
 * @access  Private (Organizer, Admin)
 */
const deleteSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    const expo = await Expo.findById(session.expo);
    if (req.user.role !== 'admin' && expo.organizer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete sessions for this expo'
      });
    }

    await Promise.all([
      Bookmark.deleteMany({ session: session._id }),
      Session.findByIdAndDelete(session._id)
    ]);

    res.status(200).json({
      success: true,
      data: {},
      message: 'Session deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Bookmark a session for current user's personalized agenda
 * @route   POST /api/v1/sessions/:id/bookmark
 * @access  Private
 */
const bookmarkSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    const existing = await Bookmark.findOne({
      user: req.user.id,
      session: session._id
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Session is already bookmarked'
      });
    }

    const bookmark = await Bookmark.create({
      user: req.user.id,
      session: session._id,
      expo: session.expo
    });

    res.status(201).json({
      success: true,
      message: 'Session bookmarked to your agenda',
      data: bookmark
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's bookmarked sessions
 * @route   GET /api/v1/sessions/bookmarks/my
 * @access  Private
 */
const getMyBookmarks = async (req, res, next) => {
  try {
    const { expoId } = req.query;
    const query = { user: req.user.id };
    if (expoId) {
      query.expo = expoId;
    }

    const bookmarks = await Bookmark.find(query)
      .populate({
        path: 'session',
        populate: { path: 'expo', select: 'title slug startDate endDate' }
      })
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: bookmarks.length,
      data: bookmarks
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove session bookmark
 * @route   DELETE /api/v1/sessions/:id/bookmark
 * @access  Private
 */
const removeBookmark = async (req, res, next) => {
  try {
    const result = await Bookmark.findOneAndDelete({
      user: req.user.id,
      session: req.params.id
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Bookmark not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Session removed from your agenda'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Attendee registers for a session (capacity check, duplicate prevention)
 * @route   POST /api/v1/sessions/:id/register
 * @access  Private
 */
const registerForSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    // Capacity check
    if (session.maxAttendees && session.registeredCount >= session.maxAttendees) {
      return res.status(400).json({ success: false, message: 'Session is at full capacity' });
    }

    // Duplicate prevention
    const existing = await SessionCheckIn.findOne({ session: session._id, attendee: req.user.id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You are already registered for this session' });
    }

    const registration = await SessionCheckIn.create({
      session: session._id,
      expo: session.expo,
      attendee: req.user.id,
      status: 'attended'
    });

    // Increment registered count
    await Session.findByIdAndUpdate(session._id, { $inc: { registeredCount: 1 } });

    res.status(201).json({
      success: true,
      message: 'Successfully registered for session',
      data: registration
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Attendee cancels session registration
 * @route   DELETE /api/v1/sessions/:id/register
 * @access  Private
 */
const cancelSessionRegistration = async (req, res, next) => {
  try {
    const result = await SessionCheckIn.findOneAndDelete({
      session: req.params.id,
      attendee: req.user.id
    });

    if (!result) {
      return res.status(404).json({ success: false, message: 'Session registration not found' });
    }

    await Session.findByIdAndUpdate(req.params.id, { $inc: { registeredCount: -1 } });

    res.status(200).json({ success: true, message: 'Session registration cancelled' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get attendee's registered sessions
 * @route   GET /api/v1/sessions/my
 * @access  Private
 */
const getMySessionRegistrations = async (req, res, next) => {
  try {
    const { expoId } = req.query;
    const query = { attendee: req.user.id };
    if (expoId) query.expo = expoId;

    const registrations = await SessionCheckIn.find(query)
      .populate({
        path: 'session',
        populate: { path: 'expo', select: 'title slug startDate endDate venue' }
      })
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get attendee's bookmarked sessions
 * @route   GET /api/v1/sessions/bookmarked
 * @access  Private
 */
const getBookmarkedSessions = async (req, res, next) => {
  try {
    const { expoId } = req.query;
    const query = { user: req.user.id };
    if (expoId) query.expo = expoId;

    const bookmarks = await Bookmark.find(query)
      .populate({
        path: 'session',
        populate: { path: 'expo', select: 'title slug startDate endDate' }
      })
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: bookmarks.length,
      data: bookmarks
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
