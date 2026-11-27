const mongoose = require('mongoose');
const { REGISTRATION_STATUS } = require('../config/constants');
const { generateRegistrationCode } = require('../utils/helpers');

const registrationSchema = new mongoose.Schema(
  {
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: [true, 'Expo reference is required']
    },
    attendee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Attendee reference is required']
    },
    registrationCode: {
      type: String,
      unique: true,
      index: true
    },
    status: {
      type: String,
      enum: Object.values(REGISTRATION_STATUS),
      default: REGISTRATION_STATUS.REGISTERED
    },
    ticketType: {
      type: String,
      enum: ['free', 'standard', 'vip', 'paid'],
      default: 'free'
    },
    paymentStatus: {
      type: String,
      enum: ['completed', 'pending', 'waived', 'refunded'],
      default: 'completed'
    },
    paymentAmount: {
      type: Number,
      default: 0
    },
    cancelledAt: {
      type: Date
    },
    attendedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

// Compound index so attendee only registers once per expo
registrationSchema.index({ expo: 1, attendee: 1 }, { unique: true });
registrationSchema.index({ attendee: 1 });
registrationSchema.index({ status: 1 });

registrationSchema.pre('save', function (next) {
  if (!this.registrationCode) {
    this.registrationCode = generateRegistrationCode();
  }
  next();
});

module.exports = mongoose.model('Registration', registrationSchema);
