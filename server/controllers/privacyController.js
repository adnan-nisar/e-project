const User = require('../models/User');
const Registration = require('../models/Registration');
const Application = require('../models/Application');
const Bookmark = require('../models/Bookmark');
const Feedback = require('../models/Feedback');
const ConsentRecord = require('../models/ConsentRecord');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Record or update privacy consent
 * @route   POST /api/v1/privacy/consent
 * @access  Private
 */
const recordConsent = async (req, res, next) => {
  try {
    const { consents } = req.body; // e.g. [{ consentType: 'analytics_cookies', granted: true }]

    if (!Array.isArray(consents)) {
      return res.status(400).json({
        success: false,
        message: 'Consents array is required'
      });
    }

    const records = [];
    for (const c of consents) {
      const record = await ConsentRecord.findOneAndUpdate(
        { user: req.user.id, consentType: c.consentType },
        {
          granted: Boolean(c.granted),
          ipAddress: req.ip,
          version: '1.0'
        },
        { upsert: true, new: true }
      );
      records.push(record);
    }

    res.status(200).json({
      success: true,
      message: 'Privacy consents updated successfully',
      data: records
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's recorded consents
 * @route   GET /api/v1/privacy/consent
 * @access  Private
 */
const getConsents = async (req, res, next) => {
  try {
    const consents = await ConsentRecord.find({ user: req.user.id });
    res.status(200).json({
      success: true,
      data: consents
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export all personal data (GDPR Right to Data Portability)
 * @route   GET /api/v1/privacy/export
 * @access  Private
 */
const exportUserData = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select('-password');
    const registrations = await Registration.find({ user: userId }).populate('expo', 'title startDate endDate venue');
    const applications = await Application.find({ user: userId }).populate('expo', 'title venue');
    const bookmarks = await Bookmark.find({ user: userId }).populate('session', 'title track startTime');
    const feedbacks = await Feedback.find({ user: userId }).populate('expo', 'title');
    const consents = await ConsentRecord.find({ user: userId });

    const archive = {
      exportTimestamp: new Date().toISOString(),
      profile: user,
      registrations,
      applications,
      bookmarks,
      feedbacks,
      consents
    };

    // Log the data export request
    await AuditLog.create({
      user: userId,
      action: 'GDPR_DATA_EXPORT',
      entityType: 'User',
      entityId: userId,
      ipAddress: req.ip
    });

    res.setHeader('Content-Disposition', `attachment; filename="eventsphere-user-data-${userId}.json"`);
    res.setHeader('Content-Type', 'application/json');
    res.status(200).json(archive);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Request account and data deletion (GDPR Right to Erasure)
 * @route   POST /api/v1/privacy/delete-request
 * @access  Private
 */
const requestDataDeletion = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { reason, confirm } = req.body;

    if (!confirm) {
      return res.status(400).json({
        success: false,
        message: 'Explicit confirmation is required to delete account data'
      });
    }

    if (req.user.email === 'admin@eventsphere.com') {
      return res.status(400).json({
        success: false,
        message: 'Root administrator account cannot be deleted'
      });
    }

    // Anonymize user records and soft delete
    await User.findByIdAndUpdate(userId, {
      name: 'Deleted User',
      email: `deleted_${userId}_${Date.now()}@anonymized.eventsphere.io`,
      phone: '',
      company: '',
      bio: '',
      isActive: false
    });

    // Clear registrations personal traces
    await Bookmark.deleteMany({ user: userId });
    await ConsentRecord.deleteMany({ user: userId });

    await AuditLog.create({
      user: userId,
      action: 'GDPR_ERASURE_REQUEST',
      entityType: 'User',
      entityId: userId,
      details: { reason: reason || 'User requested erasure' },
      ipAddress: req.ip
    });

    res.clearCookie('token');
    res.status(200).json({
      success: true,
      message: 'Your account and personal data have been anonymized and deleted according to GDPR requirements.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  recordConsent,
  getConsents,
  exportUserData,
  requestDataDeletion
};
