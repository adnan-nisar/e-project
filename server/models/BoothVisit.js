const mongoose = require('mongoose');

const boothVisitSchema = new mongoose.Schema(
  {
    booth: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booth',
      required: true
    },
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: true
    },
    exhibitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exhibitor',
      required: false
    },
    attendee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    method: {
      type: String,
      enum: ['qr_scan', 'staff_checkin', 'digital_badge_tap', 'inquiry'],
      default: 'qr_scan'
    },
    notes: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

boothVisitSchema.index({ booth: 1, createdAt: -1 });
boothVisitSchema.index({ expo: 1, exhibitor: 1 });
boothVisitSchema.index({ attendee: 1, booth: 1 });

module.exports = mongoose.model('BoothVisit', boothVisitSchema);
