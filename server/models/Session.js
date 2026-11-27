const mongoose = require('mongoose');

const speakerSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Speaker name is required'], trim: true },
  title: { type: String, default: '' },
  company: { type: String, default: '' },
  avatar: {
    type: String,
    default: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80'
  },
  bio: { type: String, default: '' }
});

const sessionSchema = new mongoose.Schema(
  {
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: [true, 'Expo reference is required']
    },
    title: {
      type: String,
      required: [true, 'Session title is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Session description is required']
    },
    speakers: [speakerSchema],
    startTime: {
      type: Date,
      required: [true, 'Start time is required']
    },
    endTime: {
      type: Date,
      required: [true, 'End time is required']
    },
    location: {
      type: String,
      default: 'Main Stage'
    },
    category: {
      type: String,
      default: 'Keynote'
    },
    maxAttendees: {
      type: Number,
      default: 200
    },
    registeredCount: {
      type: Number,
      default: 0
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    tags: [
      {
        type: String,
        trim: true
      }
    ],
    materials: [
      {
        name: { type: String },
        fileUrl: { type: String }
      }
    ]
  },
  {
    timestamps: true
  }
);

sessionSchema.index({ expo: 1, startTime: 1 });
sessionSchema.index({ isFeatured: 1 });

module.exports = mongoose.model('Session', sessionSchema);
