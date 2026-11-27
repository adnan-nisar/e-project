const Registration = require('../models/Registration');
const Expo = require('../models/Expo');
const User = require('../models/User');
const { REGISTRATION_STATUS, EXPO_STATUS, USER_ROLES } = require('../config/constants');
const { createNotification } = require('../services/notificationService');

/**
 * @desc    Register attendee for an expo
 * @route   POST /api/v1/registrations
 * @access  Private (Attendee, Exhibitor, Organizer, Admin)
 */
const registerForExpo = async (req, res, next) => {
  try {
    const expoId = req.body.expoId || req.params.expoId;
    const rawTicket = req.body.ticketType || req.body.ticketTier || 'free';
    const ticketType = rawTicket === 'general' ? 'standard' : rawTicket;

    if (!expoId) {
      return res.status(400).json({
        success: false,
        message: 'Expo ID is required'
      });
    }

    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found'
      });
    }

    if (expo.status !== EXPO_STATUS.PUBLISHED && expo.status !== EXPO_STATUS.ONGOING) {
      return res.status(400).json({
        success: false,
        message: 'Registration is only open for published or ongoing expos'
      });
    }

    // Check if attendee is already registered
    const existingRegistration = await Registration.findOne({
      expo: expoId,
      attendee: req.user.id
    });

    if (existingRegistration) {
      if (existingRegistration.status === REGISTRATION_STATUS.REGISTERED) {
        return res.status(400).json({
          success: false,
          message: 'You are already registered for this expo'
        });
      } else if (existingRegistration.status === REGISTRATION_STATUS.CANCELLED) {
        // Re-activate registration
        existingRegistration.status = REGISTRATION_STATUS.REGISTERED;
        existingRegistration.cancelledAt = null;
        await existingRegistration.save();

        return res.status(200).json({
          success: true,
          message: 'Your registration has been reactivated',
          data: existingRegistration
        });
      }
    }

    const registration = await Registration.create({
      expo: expoId,
      attendee: req.user.id,
      ticketType,
      status: REGISTRATION_STATUS.REGISTERED
    });

    // Update expo stats
    await Expo.findByIdAndUpdate(expoId, {
      $inc: { 'stats.attendeeCount': 1 }
    });

    // Send confirmation notification
    await createNotification({
      userId: req.user.id,
      type: 'registration',
      title: 'Registration Confirmed',
      body: `You have successfully registered for ${expo.title}. Your Pass Code is ${registration.registrationCode}`,
      data: { registrationId: registration._id, registrationCode: registration.registrationCode, expoId },
      link: `/attendee/passes`
    });

    res.status(201).json({
      success: true,
      message: 'Successfully registered for expo',
      data: registration
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user's expo registrations
 * @route   GET /api/v1/registrations/my
 * @access  Private
 */
const getMyRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find({ attendee: req.user.id })
      .populate('expo')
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
 * @desc    Get all registrations for an expo
 * @route   GET /api/v1/registrations/expo/:expoId
 * @access  Private (Organizer, Admin)
 */
const getExpoRegistrations = async (req, res, next) => {
  try {
    const { expoId } = req.params;
    const { status } = req.query;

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
        message: 'Not authorized to view attendee registrations for this expo'
      });
    }

    const query = { expo: expoId };
    if (status) {
      query.status = status;
    }

    const registrations = await Registration.find(query)
      .populate('attendee', 'name email phone avatar company title')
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
 * @desc    Cancel expo registration (only if expo has not started yet)
 * @route   PUT /api/v1/registrations/:id/cancel
 * @route   DELETE /api/v1/registrations/:id
 * @access  Private (Attendee)
 */
const cancelRegistration = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id).populate('expo');
    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration not found'
      });
    }

    if (registration.attendee.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this registration'
      });
    }

    if (registration.status === REGISTRATION_STATUS.CANCELLED) {
      return res.status(400).json({
        success: false,
        message: 'Registration is already cancelled'
      });
    }

    if (registration.expo && new Date(registration.expo.startDate) <= new Date() && req.user.role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel registration after the expo has started'
      });
    }

    registration.status = REGISTRATION_STATUS.CANCELLED;
    registration.cancelledAt = new Date();
    await registration.save();

    await Expo.findByIdAndUpdate(registration.expo._id || registration.expo, {
      $inc: { 'stats.attendeeCount': -1 }
    });

    res.status(200).json({
      success: true,
      message: 'Registration cancelled successfully',
      data: registration
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark attendee as attended upon entry
 * @route   PUT /api/v1/registrations/:id/attend
 * @access  Private (Organizer, Admin)
 */
const markAttended = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id).populate('expo');
    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration not found'
      });
    }

    const expo = registration.expo;
    if (req.user.role !== 'admin' && expo.organizer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to mark attendance for this expo'
      });
    }

    registration.status = REGISTRATION_STATUS.ATTENDED;
    registration.attendedAt = new Date();
    await registration.save();

    res.status(200).json({
      success: true,
      message: 'Attendee marked as present',
      data: registration
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all registrations (Admin sees all; Organizer sees registrations for their expos)
 * @route   GET /api/v1/registrations
 * @access  Private (Organizer, Admin)
 */
const getAllRegistrations = async (req, res, next) => {
  try {
    const { expoId, status, search } = req.query;
    const query = {};

    if (req.user.role === USER_ROLES.ORGANIZER) {
      const myExpos = await Expo.find({ organizer: req.user._id }).select('_id').lean();
      const myExpoIds = myExpos.map((e) => e._id);

      if (expoId) {
        const ownsExpo = myExpoIds.some((id) => id.toString() === expoId);
        if (!ownsExpo) {
          return res.status(403).json({
            success: false,
            message: 'Not authorized to view registrations for this expo'
          });
        }
        query.expo = expoId;
      } else {
        query.expo = { $in: myExpoIds };
      }
    } else if (expoId) {
      query.expo = expoId;
    }

    if (status && status !== 'all') {
      query.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      const matchingUsers = await User.find({
        $or: [{ name: regex }, { email: regex }]
      })
        .select('_id')
        .lean();
      const userIds = matchingUsers.map((u) => u._id);

      query.$or = [
        { registrationCode: regex },
        { attendee: { $in: userIds } }
      ];
    }

    const registrations = await Registration.find(query)
      .populate('attendee', 'name email avatar phone')
      .populate('expo', 'title startDate venue')
      .sort('-createdAt')
      .lean();

    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerForExpo,
  getMyRegistrations,
  getExpoRegistrations,
  getAllRegistrations,
  cancelRegistration,
  markAttended
};
