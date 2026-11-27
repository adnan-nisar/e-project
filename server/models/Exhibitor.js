const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    image: {
      type: String,
      default: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'
    },
    price: {
      type: Number,
      default: 0
    },
    category: {
      type: String,
      default: 'General'
    }
  },
  { timestamps: true }
);

const staffSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Staff name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Staff email is required'],
      trim: true,
      lowercase: true
    },
    role: {
      type: String,
      default: 'Representative',
      trim: true
    },
    phone: {
      type: String,
      default: '',
      trim: true
    },
    avatar: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

const exhibitorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      unique: true
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true
    },
    companyLogo: {
      type: String,
      default: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80'
    },
    bannerImage: {
      type: String,
      default: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80'
    },
    description: {
      type: String,
      required: [true, 'Company description is required']
    },
    industry: {
      type: String,
      required: [true, 'Industry field is required'],
      trim: true
    },
    website: {
      type: String,
      trim: true,
      default: ''
    },
    phone: {
      type: String,
      trim: true,
      default: ''
    },
    address: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      country: { type: String, default: '' },
      postalCode: { type: String, default: '' }
    },
    products: [productSchema],
    staff: [staffSchema],
    socialLinks: {
      linkedin: { type: String, default: '' },
      twitter: { type: String, default: '' },
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' }
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    rating: {
      type: Number,
      default: 5.0,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5']
    },
    reviewCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Indexes
exhibitorSchema.index({ industry: 1 });
exhibitorSchema.index({ companyName: 'text', description: 'text' });

module.exports = mongoose.model('Exhibitor', exhibitorSchema);
