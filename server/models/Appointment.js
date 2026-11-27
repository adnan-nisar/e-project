const mongoose = require('mongoose');
const { APPOINTMENT_STATUS } = require('../config/constants');

const appointmentSchema = new mongoose.Schema(
  {
    attendee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Attendee reference is required']
    },
    exhibitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exhibitor',
      required: [true, 'Exhibitor reference is required']
    },
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: [true, 'Expo reference is required']
    },
    requestedDate: {
      type: Date,
      required: [true, 'Requested appointment date is required']
    },
    duration: {
      type: Number, // Duration in minutes (e.g. 15, 30, 45)
      default: 30
    },
    status: {
      type: String,
      enum: Object.values(APPOINTMENT_STATUS),
      default: APPOINTMENT_STATUS.PENDING
    },
    notes: {
      type: String,
      default: ''
    },
    meetingLink: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

appointmentSchema.index({ attendee: 1, requestedDate: 1 });
appointmentSchema.index({ exhibitor: 1, requestedDate: 1 });
appointmentSchema.index({ expo: 1, status: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
