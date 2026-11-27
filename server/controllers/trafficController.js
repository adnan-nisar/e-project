const BoothVisit = require('../models/BoothVisit');
const SessionCheckIn = require('../models/SessionCheckIn');
const Booth = require('../models/Booth');
const Expo = require('../models/Expo');
const Session = require('../models/Session');

/**
 * @desc    Record an authentic booth visit / QR scan
 * @route   POST /api/v1/traffic/booth-visit
 * @access  Private
 */
const recordBoothVisit = async (req, res, next) => {
  try {
    const { boothId, expoId, method = 'qr_scan', notes = '' } = req.body;

    const booth = await Booth.findById(boothId);
    if (!booth) {
      return res.status(404).json({
        success: false,
        message: 'Booth not found'
      });
    }

    const visit = await BoothVisit.create({
      booth: booth._id,
      expo: expoId || booth.expo,
      exhibitor: booth.assignedExhibitor,
      attendee: req.user.id,
      method,
      notes
    });

    res.status(201).json({
      success: true,
      message: 'Booth interaction recorded successfully',
      data: visit
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get booth visits/traffic analytics for an exhibitor or expo
 * @route   GET /api/v1/traffic/booth/:boothId
 * @access  Private (Exhibitor, Organizer, Admin)
 */
const getBoothTraffic = async (req, res, next) => {
  try {
    const { boothId } = req.params;
    const visits = await BoothVisit.find({ booth: boothId })
      .populate('attendee', 'name email company')
      .sort({ createdAt: -1 });

    const totalScans = visits.length;
    const uniqueAttendees = new Set(visits.map(v => v.attendee?._id?.toString())).size;

    res.status(200).json({
      success: true,
      data: {
        totalScans,
        uniqueAttendees,
        visits
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Record session check-in / attendance
 * @route   POST /api/v1/traffic/session-checkin
 * @access  Private
 */
const recordSessionCheckIn = async (req, res, next) => {
  try {
    const { sessionId, expoId } = req.body;

    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    const checkIn = await SessionCheckIn.findOneAndUpdate(
      { session: sessionId, attendee: req.user.id },
      {
        expo: expoId || session.expo,
        checkInTime: new Date(),
        status: 'attended'
      },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Verified attendance recorded for keynote / workshop',
      data: checkIn
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get session attendance analytics
 * @route   GET /api/v1/traffic/session/:sessionId
 * @access  Private (Organizer, Admin)
 */
const getSessionAttendance = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const checkIns = await SessionCheckIn.find({ session: sessionId })
      .populate('attendee', 'name email company')
      .sort({ checkInTime: -1 });

    res.status(200).json({
      success: true,
      count: checkIns.length,
      data: checkIns
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  recordBoothVisit,
  getBoothTraffic,
  recordSessionCheckIn,
  getSessionAttendance
};
