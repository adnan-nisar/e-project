const Feedback = require('../models/Feedback');
const Expo = require('../models/Expo');
const Exhibitor = require('../models/Exhibitor');
const { USER_ROLES } = require('../config/constants');

/**
 * @desc    Submit public contact inquiry
 * @route   POST /api/v1/feedback/contact
 * @access  Public
 */
const submitContactInquiry = async (req, res, next) => {
  try {
    const { name, email, subject, message, review } = req.body;
    const content = (message || review || '').trim();

    if (!name || !email || !content) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required'
      });
    }

    const inquiry = await Feedback.create({
      type: 'contact',
      name: name.trim(),
      email: email.trim(),
      subject: (subject || 'General Inquiry').trim(),
      review: content,
      rating: 5,
      user: req.user?.id || undefined
    });

    res.status(201).json({
      success: true,
      message: 'Contact inquiry submitted successfully',
      data: inquiry
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit feedback/review for expo, session, or exhibitor
 * @route   POST /api/v1/feedback
 * @access  Private
 */
const submitFeedback = async (req, res, next) => {
  try {
    const { expoId, rating, review, type = 'expo', targetId } = req.body;

    if (!expoId || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Expo ID and numerical rating (1-5) are required'
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be an integer between 1 and 5'
      });
    }

    const feedback = await Feedback.create({
      expo: expoId,
      user: req.user.id,
      rating,
      review: review || '',
      type,
      targetId: targetId || null
    });

    // If feedback is for an exhibitor, update exhibitor aggregate rating
    if (type === 'exhibitor' && targetId) {
      const allFeedback = await Feedback.find({ type: 'exhibitor', targetId });
      const avgRating = allFeedback.reduce((acc, curr) => acc + curr.rating, 0) / allFeedback.length;
      await Exhibitor.findByIdAndUpdate(targetId, {
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: allFeedback.length
      });
    }

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: feedback
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all feedback for an expo (organizer / admin view)
 * @route   GET /api/v1/feedback/expo/:expoId
 * @access  Public
 */
const getExpoFeedback = async (req, res, next) => {
  try {
    const { expoId } = req.params;
    const { type } = req.query;

    const query = { expo: expoId };
    if (type) {
      query.type = type;
    }

    const feedbacks = await Feedback.find(query)
      .populate('user', 'name avatar company')
      .sort('-createdAt');

    const totalReviews = feedbacks.length;
    const averageRating = totalReviews > 0
      ? (feedbacks.reduce((acc, item) => acc + item.rating, 0) / totalReviews).toFixed(1)
      : 5.0;

    res.status(200).json({
      success: true,
      count: totalReviews,
      averageRating: parseFloat(averageRating),
      data: feedbacks
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user's submitted feedback
 * @route   GET /api/v1/feedback/my
 * @access  Private
 */
const getUserFeedback = async (req, res, next) => {
  try {
    const feedbacks = await Feedback.find({ user: req.user.id })
      .populate('expo', 'title slug coverImage')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: feedbacks.length,
      data: feedbacks
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all feedback & inquiries (Admin sees all; Organizer sees feedback for their expos)
 * @route   GET /api/v1/feedback
 * @access  Private (Admin, Organizer)
 */
const getAllFeedback = async (req, res, next) => {
  try {
    const { type, expoId, status } = req.query;
    const query = {};

    if (req.user.role === USER_ROLES.ORGANIZER) {
      const myExpos = await Expo.find({ organizer: req.user._id }).select('_id').lean();
      const myExpoIds = myExpos.map((e) => e._id);

      if (expoId) {
        const ownsExpo = myExpoIds.some((id) => id.toString() === expoId);
        if (!ownsExpo) {
          return res.status(403).json({
            success: false,
            message: 'Not authorized to view feedback for this expo'
          });
        }
        query.expo = expoId;
      } else {
        query.expo = { $in: myExpoIds };
      }
    } else if (expoId) {
      query.expo = expoId;
    }

    if (type && type !== 'all') {
      query.type = type;
    }
    if (status && status !== 'all') {
      query.status = status;
    }

    const feedbacks = await Feedback.find(query)
      .populate('user', 'name email avatar')
      .populate('expo', 'title')
      .populate('respondedBy', 'name email')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: feedbacks.length,
      data: feedbacks
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Respond to feedback / inquiry and mark as resolved
 * @route   PATCH /api/v1/feedback/:id/respond
 * @access  Private (Admin, Organizer)
 */
const respondToFeedback = async (req, res, next) => {
  try {
    const { response } = req.body;

    if (!response || !response.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Response text is required'
      });
    }

    const feedback = await Feedback.findById(req.params.id).populate('expo', 'title organizer');
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    if (req.user.role === USER_ROLES.ORGANIZER) {
      if (!feedback.expo || feedback.expo.organizer.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to respond to this feedback'
        });
      }
    }

    feedback.response = response.trim();
    feedback.status = 'resolved';
    feedback.respondedBy = req.user._id;
    feedback.respondedAt = new Date();
    await feedback.save();

    await feedback.populate([
      { path: 'user', select: 'name email avatar' },
      { path: 'expo', select: 'title' },
      { path: 'respondedBy', select: 'name email' }
    ]);

    res.status(200).json({
      success: true,
      message: 'Response submitted successfully',
      data: feedback
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitContactInquiry,
  submitFeedback,
  getExpoFeedback,
  getUserFeedback,
  getAllFeedback,
  respondToFeedback
};
