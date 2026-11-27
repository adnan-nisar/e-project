const mongoose = require('mongoose');

const bookmarkSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required']
    },
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session',
      required: [true, 'Session reference is required']
    },
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: [true, 'Expo reference is required']
    }
  },
  {
    timestamps: true
  }
);

// Unique bookmark per user and session
bookmarkSchema.index({ user: 1, session: 1 }, { unique: true });
bookmarkSchema.index({ user: 1, expo: 1 });

module.exports = mongoose.model('Bookmark', bookmarkSchema);
