const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: function () {
        return this.type !== 'contact';
      }
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: function () {
        return this.type !== 'contact';
      }
    },
    name: {
      type: String,
      trim: true,
      default: ''
    },
    email: {
      type: String,
      trim: true,
      default: ''
    },
    subject: {
      type: String,
      trim: true,
      default: ''
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5']
    },
    review: {
      type: String,
      trim: true,
      default: ''
    },
    type: {
      type: String,
      enum: ['expo', 'session', 'exhibitor', 'contact'],
      default: 'expo'
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null // Refers to Session ID or Exhibitor ID when type is session or exhibitor
    },
    response: {
      type: String,
      trim: true,
      default: ''
    },
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    respondedAt: {
      type: Date
    },
    status: {
      type: String,
      enum: ['open', 'resolved'],
      default: 'open'
    }
  },
  {
    timestamps: true
  }
);

feedbackSchema.index({ expo: 1, type: 1 });
feedbackSchema.index({ user: 1, expo: 1 });
feedbackSchema.index({ targetId: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
