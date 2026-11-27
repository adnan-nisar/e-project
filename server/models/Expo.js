const mongoose = require('mongoose');
const { EXPO_STATUS, EXPO_CATEGORIES } = require('../config/constants');
const { generateSlug } = require('../utils/helpers');

const expoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an expo title'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    slug: {
      type: String,
      unique: true,
      index: true
    },
    description: {
      type: String,
      required: [true, 'Please provide a detailed description']
    },
    shortDescription: {
      type: String,
      maxlength: [300, 'Short description cannot exceed 300 characters'],
      default: ''
    },
    category: {
      type: String,
      required: [true, 'Please specify a category'],
      enum: EXPO_CATEGORIES
    },
    coverImage: {
      type: String,
      default: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80'
    },
    images: [
      {
        type: String
      }
    ],
    startDate: {
      type: Date,
      required: [true, 'Please specify the start date']
    },
    endDate: {
      type: Date,
      required: [true, 'Please specify the end date']
    },
    registrationDeadline: {
      type: Date
    },
    venue: {
      name: { type: String, required: [true, 'Please specify venue name'] },
      address: { type: String, required: [true, 'Please specify venue address'] },
      city: { type: String, required: [true, 'Please specify city'] },
      country: { type: String, required: [true, 'Please specify country'] },
      coordinates: {
        lat: { type: Number, default: 0 },
        lng: { type: Number, default: 0 }
      }
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Organizer reference is required']
    },
    status: {
      type: String,
      enum: Object.values(EXPO_STATUS),
      default: EXPO_STATUS.DRAFT
    },
    maxExhibitors: {
      type: Number,
      default: 50
    },
    maxAttendees: {
      type: Number,
      default: 5000
    },
    boothLayout: {
      rows: { type: Number, default: 5 },
      cols: { type: Number, default: 10 },
      totalBooths: { type: Number, default: 50 }
    },
    tags: [
      {
        type: String,
        trim: true
      }
    ],
    isFeatured: {
      type: Boolean,
      default: false
    },
    registrationFee: {
      type: Number,
      default: 0
    },
    stats: {
      exhibitorCount: { type: Number, default: 0 },
      attendeeCount: { type: Number, default: 0 },
      boothCount: { type: Number, default: 0 },
      occupiedBooths: { type: Number, default: 0 }
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes for high performance filtering
expoSchema.index({ status: 1 });
expoSchema.index({ category: 1 });
expoSchema.index({ startDate: 1 });
expoSchema.index({ organizer: 1 });
expoSchema.index({ isFeatured: 1 });
expoSchema.index({ title: 'text', description: 'text', 'venue.city': 'text' });

// Pre-save hook: auto-generate unique slug
expoSchema.pre('save', async function (next) {
  if (this.isModified('title') || !this.slug) {
    let baseSlug = generateSlug(this.title);
    let slugCandidate = baseSlug;
    let count = 1;

    // Check collision
    const existing = await this.constructor.findOne({ slug: slugCandidate, _id: { $ne: this._id } });
    if (existing) {
      slugCandidate = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }
    this.slug = slugCandidate;
  }

  // Calculate totalBooths
  if (this.boothLayout && this.boothLayout.rows && this.boothLayout.cols) {
    this.boothLayout.totalBooths = this.boothLayout.rows * this.boothLayout.cols;
  }

  next();
});

module.exports = mongoose.model('Expo', expoSchema);
