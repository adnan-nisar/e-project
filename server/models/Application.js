const mongoose = require('mongoose');
const { APPLICATION_STATUS } = require('../config/constants');

const applicationSchema = new mongoose.Schema(
  {
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: [true, 'Expo reference is required']
    },
    exhibitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exhibitor',
      required: [true, 'Exhibitor reference is required']
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required']
    },
    status: {
      type: String,
      enum: Object.values(APPLICATION_STATUS),
      default: APPLICATION_STATUS.PENDING
    },
    booth: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booth',
      default: null
    },
    boothPreferences: [
      {
        type: String,
        trim: true
      }
    ],
    documents: [
      {
        title: { type: String, default: 'Document' },
        fileUrl: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now }
      }
    ],
    notes: {
      type: String,
      default: ''
    },
    adminNotes: {
      type: String,
      default: ''
    },
    appliedAt: {
      type: Date,
      default: Date.now
    },
    reviewedAt: {
      type: Date
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

// Compound index to ensure one application per exhibitor per expo
applicationSchema.index({ expo: 1, exhibitor: 1 }, { unique: true });
applicationSchema.index({ expo: 1, status: 1 });
applicationSchema.index({ user: 1 });

module.exports = mongoose.model('Application', applicationSchema);
