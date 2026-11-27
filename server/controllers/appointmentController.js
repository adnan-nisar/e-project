const Appointment = require('../models/Appointment');
const Exhibitor = require('../models/Exhibitor');
const Expo = require('../models/Expo');
const { APPOINTMENT_STATUS } = require('../config/constants');
const { createNotification } = require('../services/notificationService');

/**
 * @desc    Request a 1-on-1 booth appointment with an exhibitor
 * @route   POST /api/v1/appointments
 * @access  Private
 */
const requestAppointment = async (req, res, next) => {
  try {
    const { exhibitorId, expoId, requestedDate, duration = 30, notes = '' } = req.body;

    if (!exhibitorId || !expoId || !requestedDate) {
      return res.status(400).json({
        success: false,
        message: 'Exhibitor ID, Expo ID, and requested date are required'
      });
    }

    const exhibitor = await Exhibitor.findById(exhibitorId);
    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'Exhibitor not found'
      });
    }

    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found'
      });
    }

    const appointment = await Appointment.create({
      attendee: req.user.id,
      exhibitor: exhibitorId,
      expo: expoId,
      requestedDate: new Date(requestedDate),
      duration,
      notes,
      status: APPOINTMENT_STATUS.PENDING
    });

    // Notify the exhibitor user
    await createNotification({
      userId: exhibitor.user,
      type: 'schedule',
      title: 'New Meeting Request',
      body: `${req.user.name} has requested an appointment on ${new Date(requestedDate).toLocaleDateString()} at ${expo.title}`,
      data: { appointmentId: appointment._id, expoId },
      link: `/exhibitor/appointments`
    });

    res.status(201).json({
      success: true,
      message: 'Meeting requested successfully',
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's appointments (works for attendee or exhibitor)
 * @route   GET /api/v1/appointments/my
 * @access  Private
 */
const getMyAppointments = async (req, res, next) => {
  try {
    // Check if current user is an exhibitor
    const exhibitor = await Exhibitor.findOne({ user: req.user.id });

    let query = {
      $or: [{ attendee: req.user.id }]
    };

    if (exhibitor) {
      query.$or.push({ exhibitor: exhibitor._id });
    }

    const appointments = await Appointment.find(query)
      .populate('attendee', 'name email avatar company phone')
      .populate('exhibitor')
      .populate('expo', 'title slug venue startDate endDate')
      .sort({ requestedDate: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update appointment status (confirm, reject, set meeting link)
 * @route   PUT /api/v1/appointments/:id/status
 * @access  Private
 */
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, meetingLink } = req.body;

    if (!Object.values(APPOINTMENT_STATUS).includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment status'
      });
    }

    const appointment = await Appointment.findById(req.params.id)
      .populate('exhibitor')
      .populate('expo');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Only the exhibitor owner or admin can confirm/reject
    const isExhibitorOwner = appointment.exhibitor.user.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isExhibitorOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only the exhibitor can update meeting confirmation status'
      });
    }

    appointment.status = status;
    if (meetingLink) {
      appointment.meetingLink = meetingLink;
    }
    await appointment.save();

    // Notify attendee
    await createNotification({
      userId: appointment.attendee,
      type: 'schedule',
      title: `Meeting Request ${status.toUpperCase()}`,
      body: `Your appointment request with ${appointment.exhibitor.companyName} has been ${status}.`,
      data: { appointmentId: appointment._id, status },
      link: `/attendee/appointments`
    });

    res.status(200).json({
      success: true,
      message: `Appointment ${status}`,
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel an appointment
 * @route   PUT /api/v1/appointments/:id/cancel
 * @access  Private
 */
const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id).populate('exhibitor');
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    const isAttendee = appointment.attendee.toString() === req.user.id;
    const isExhibitor = appointment.exhibitor.user.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isAttendee && !isExhibitor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this appointment'
      });
    }

    appointment.status = APPOINTMENT_STATUS.CANCELLED;
    await appointment.save();

    // Determine party to notify
    const recipientToNotify = isAttendee ? appointment.exhibitor.user : appointment.attendee;
    await createNotification({
      userId: recipientToNotify,
      type: 'schedule',
      title: 'Appointment Cancelled',
      body: `The scheduled meeting for ${appointment.requestedDate.toLocaleDateString()} has been cancelled.`,
      data: { appointmentId: appointment._id },
      link: '/appointments'
    });

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  requestAppointment,
  getMyAppointments,
  updateAppointmentStatus,
  cancelAppointment
};
