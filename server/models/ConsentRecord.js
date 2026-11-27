const mongoose = require('mongoose');

const consentRecordSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    consentType: {
      type: String,
      required: true,
      enum: ['terms_service', 'privacy_policy', 'marketing_emails', 'analytics_cookies', 'data_sharing_exhibitors']
    },
    granted: {
      type: Boolean,
      default: true
    },
    ipAddress: {
      type: String,
      default: ''
    },
    version: {
      type: String,
      default: '1.0'
    }
  },
  {
    timestamps: true
  }
);

consentRecordSchema.index({ user: 1, consentType: 1 });

module.exports = mongoose.model('ConsentRecord', consentRecordSchema);
