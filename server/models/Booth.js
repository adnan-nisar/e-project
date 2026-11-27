const mongoose = require('mongoose');
const { BOOTH_STATUS, BOOTH_SIZES } = require('../config/constants');

const boothSchema = new mongoose.Schema(
  {
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: [true, 'Expo reference is required']
    },
    boothNumber: {
      type: String,
      required: [true, 'Booth number is required'],
      trim: true
    },
    row: {
      type: Number,
      required: [true, 'Row number is required']
    },
    col: {
      type: Number,
      required: [true, 'Column number is required']
    },
    position: {
      row: { type: Number },
      col: { type: Number }
    },
    size: {
      type: String,
      enum: Object.values(BOOTH_SIZES),
      default: BOOTH_SIZES.MEDIUM
    },
    price: {
      type: Number,
      default: 500,
      min: [0, 'Price cannot be negative']
    },
    status: {
      type: String,
      enum: Object.values(BOOTH_STATUS),
      default: BOOTH_STATUS.AVAILABLE
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    assignedExhibitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exhibitor',
      default: null
    },
    features: [
      {
        type: String,
        trim: true
      }
    ],
    notes: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Compound unique index ensuring no duplicate booth numbers within the same expo
boothSchema.index({ expo: 1, boothNumber: 1 }, { unique: true });
boothSchema.index({ expo: 1, status: 1 });
boothSchema.index({ assignedTo: 1 });
boothSchema.index({ assignedExhibitor: 1 });

module.exports = mongoose.model('Booth', boothSchema);
