const mongoose = require('mongoose');

const sessionCheckInSchema = new mongoose.Schema(
  {
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session',
      required: true
    },
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: true
    },
    attendee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    checkInTime: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['attended', 'completed', 'walk_in'],
      default: 'attended'
    }
  },
  {
    timestamps: true
  }
);

sessionCheckInSchema.index({ session: 1, attendee: 1 }, { unique: true });
sessionCheckInSchema.index({ expo: 1, session: 1 });

module.exports = mongoose.model('SessionCheckIn', sessionCheckInSchema);
