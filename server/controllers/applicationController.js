const Application = require('../models/Application');
const Expo = require('../models/Expo');
const Exhibitor = require('../models/Exhibitor');
const Booth = require('../models/Booth');
const { APPLICATION_STATUS, BOOTH_STATUS, EXPO_STATUS } = require('../config/constants');
const { createNotification, getIO } = require('../services/notificationService');

/**
 * @desc    Apply to an expo as an exhibitor
 * @route   POST /api/v1/applications
 * @access  Private (Exhibitor)
 */
const applyToExpo = async (req, res, next) => {
  try {
    const { expoId, boothPreferences = [], notes = '' } = req.body;

    if (!expoId) {
      return res.status(400).json({
        success: false,
        message: 'Expo ID is required'
      });
    }

    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found'
      });
    }

    if (expo.status !== EXPO_STATUS.PUBLISHED) {
      return res.status(400).json({
        success: false,
        message: 'Applications are only accepted for published expos'
      });
    }

    // Retrieve or check exhibitor profile
    let exhibitor = await Exhibitor.findOne({ user: req.user.id });
    if (!exhibitor) {
      const compName = req.body.companyName || req.user.company || `${req.user.name}'s Enterprise`;
      exhibitor = await Exhibitor.create({
        user: req.user.id,
        companyName: compName,
        description: req.body.description || req.body.notes || 'Enterprise exhibitor.',
        industry: expo.category || 'Technology Solutions'
      });
    }

    // Check if duplicate application exists
    const existing = await Application.findOne({ expo: expoId, exhibitor: exhibitor._id });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted an application for this expo'
      });
    }

    const application = await Application.create({
      expo: expoId,
      exhibitor: exhibitor._id,
      user: req.user.id,
      boothPreferences,
      notes,
      status: APPLICATION_STATUS.PENDING
    });

    // Notify organizer
    await createNotification({
      userId: expo.organizer,
      type: 'application',
      title: 'New Exhibitor Application',
      body: `${exhibitor.companyName} has applied to exhibit at ${expo.title}.`,
      data: { applicationId: application._id, expoId: expo._id },
      link: `/organizer/expos/${expo._id}/applications`
    });

    res.status(201).json({
      success: true,
      data: application,
      message: 'Application submitted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current exhibitor's applications
 * @route   GET /api/v1/applications/my
 * @access  Private (Exhibitor)
 */
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ user: req.user.id })
      .populate('expo', 'title slug startDate endDate coverImage venue status')
      .populate('booth', 'boothNumber row col size price status')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all applications for a specific expo
 * @route   GET /api/v1/applications/expo/:expoId
 * @access  Private (Organizer, Admin)
 */
const getExpoApplications = async (req, res, next) => {
  try {
    const { expoId } = req.params;
    const { status } = req.query;

    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found'
      });
    }

    if (req.user.role !== 'admin' && expo.organizer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view applications for this expo'
      });
    }

    const query = { expo: expoId };
    if (status) {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate('exhibitor')
      .populate('user', 'name email phone avatar')
      .populate('booth')
      .sort('-appliedAt');

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single application by ID
 * @route   GET /api/v1/applications/:id
 * @access  Private
 */
const getApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('expo')
      .populate('exhibitor')
      .populate('user', 'name email phone')
      .populate('booth');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Access check: Only application owner, expo organizer, or admin can view
    const isOwner = application.user.toString() === req.user.id;
    const isOrganizer = application.expo.organizer.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isOrganizer && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this application'
      });
    }

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update application status (approve, reject)
 * @route   PUT /api/v1/applications/:id/status
 * @access  Private (Organizer, Admin)
 */
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, adminNotes, boothId } = req.body;

    if (!Object.values(APPLICATION_STATUS).includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application status'
      });
    }

    const application = await Application.findById(req.params.id)
      .populate('expo')
      .populate('exhibitor');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    const expo = application.expo;
    if (req.user.role !== 'admin' && expo.organizer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to manage applications for this expo'
      });
    }

    application.status = status;
    application.adminNotes = adminNotes || application.adminNotes;
    application.reviewedAt = new Date();
    application.reviewedBy = req.user.id;

    // If booth is assigned during approval
    if (status === APPLICATION_STATUS.APPROVED && boothId) {
      const booth = await Booth.findById(boothId);
      if (booth) {
        booth.status = BOOTH_STATUS.OCCUPIED;
        booth.assignedTo = application.user;
        booth.assignedExhibitor = application.exhibitor._id;
        await booth.save();
        application.booth = booth._id;
      }
    }

    await application.save();

    // Notify the exhibitor user
    await createNotification({
      userId: application.user,
      type: 'application',
      title: `Application ${status.toUpperCase()}`,
      body: `Your exhibition application for ${expo.title} has been ${status}.`,
      data: { applicationId: application._id, status },
      link: `/exhibitor/applications`
    });

    // Emit real-time application status update via Socket.IO
    const io = getIO();
    if (io && application.user) {
      const targetUserId = application.user.toString();
      io.to(`user-${targetUserId}`).to(`user:${targetUserId}`).emit('applicationUpdate', {
        applicationId: application._id,
        status: application.status,
        expoId: expo._id,
        boothId: application.booth || null
      });
      if (status === APPLICATION_STATUS.APPROVED && application.booth) {
        io.to(`user-${targetUserId}`).to(`user:${targetUserId}`).emit('boothAssigned', {
          boothId: application.booth,
          expoId: expo._id
        });
      }
    }

    res.status(200).json({
      success: true,
      message: `Application marked as ${status}`,
      data: application
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Withdraw pending application
 * @route   PUT /api/v1/applications/:id/withdraw
 * @access  Private (Exhibitor)
 */
const withdrawApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    if (application.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to withdraw this application'
      });
    }

    if (application.status === APPLICATION_STATUS.APPROVED) {
      return res.status(400).json({
        success: false,
        message: 'Cannot withdraw an already approved application. Please contact the organizer.'
      });
    }

    application.status = APPLICATION_STATUS.WITHDRAWN;
    await application.save();

    res.status(200).json({
      success: true,
      message: 'Application withdrawn successfully',
      data: application
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload document to application (licenses, certifications, insurance)
 * @route   POST /api/v1/applications/:id/documents
 * @access  Private (Exhibitor)
 */
const uploadDocument = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    if (application.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to upload documents for this application'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a file to upload'
      });
    }

    const documentItem = {
      title: req.body.title || req.file.originalname,
      fileUrl: `/uploads/${req.file.filename}`,
      uploadedAt: new Date()
    };

    application.documents.push(documentItem);
    await application.save();

    res.status(200).json({
      success: true,
      message: 'Document uploaded successfully',
      data: documentItem
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all applications (with status filter and pagination)
 * @route   GET /api/v1/applications
 * @access  Private (Organizer, Admin)
 */
const getAllApplications = async (req, res, next) => {
  try {
    const { status, limit = 20, page = 1 } = req.query;
    const query = {};
    if (status && status !== 'all') {
      query.status = status;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const totalRecords = await Application.countDocuments(query);
    const applications = await Application.find(query)
      .populate('expo', 'title slug startDate endDate venue status')
      .populate('exhibitor')
      .populate('user', 'name email phone avatar')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit))
      .lean();

    const formatted = applications.map((app) => ({
      ...app,
      companyName: app.exhibitor?.companyName || app.user?.name || 'Exhibitor Company',
      contactEmail: app.exhibitor?.contactEmail || app.user?.email || '',
      expoTitle: app.expo?.title || 'Expo Event',
      appliedDate: app.createdAt,
    }));

    res.status(200).json({
      success: true,
      count: formatted.length,
      data: {
        applications: formatted,
        pagination: {
          currentPage: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(totalRecords / Number(limit)) || 1,
          totalRecords,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyToExpo,
  getAllApplications,
  getMyApplications,
  getExpoApplications,
  getApplication,
  updateApplicationStatus,
  withdrawApplication,
  uploadDocument
};
