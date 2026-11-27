const Booth = require('../models/Booth');
const Expo = require('../models/Expo');
const Exhibitor = require('../models/Exhibitor');
const Application = require('../models/Application');
const AuditLog = require('../models/AuditLog');
const { BOOTH_STATUS, BOOTH_SIZES, APPLICATION_STATUS } = require('../config/constants');
const { getIO } = require('../services/notificationService');

/**
 * Generate a grid of booths for a newly created expo
 * @param {string|ObjectId} expoId
 * @param {number} rows
 * @param {number} cols
 * @returns {Promise<Array>}
 */
const bulkCreateBooths = async (expoId, rows = 5, cols = 10) => {
  const booths = [];
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  for (let r = 1; r <= rows; r++) {
    const rowLetter = alphabet[(r - 1) % alphabet.length];
    for (let c = 1; c <= cols; c++) {
      const boothNumber = `${rowLetter}${c.toString().padStart(2, '0')}`;

      // Corners and edge booths receive premium/corner flags
      let size = BOOTH_SIZES.MEDIUM;
      let price = 1200;

      const isCorner = (r === 1 || r === rows) && (c === 1 || c === cols);
      const isFrontRow = r === 1;

      if (isCorner) {
        size = BOOTH_SIZES.CORNER;
        price = 2500;
      } else if (isFrontRow) {
        size = BOOTH_SIZES.PREMIUM;
        price = 2000;
      } else if (r % 2 === 0) {
        size = BOOTH_SIZES.LARGE;
        price = 1600;
      } else {
        size = BOOTH_SIZES.MEDIUM;
        price = 1200;
      }

      booths.push({
        expo: expoId,
        boothNumber,
        row: r,
        col: c,
        position: { row: r, col: c },
        size,
        price,
        status: BOOTH_STATUS.AVAILABLE,
        features: isCorner ? ['Corner Exposure', 'Dual Entrance', 'High Footfall'] : ['Standard Power', 'WiFi Access']
      });
    }
  }

  return await Booth.insertMany(booths);
};

/**
 * @desc    Get all booths for an expo with assigned exhibitor details
 * @route   GET /api/v1/booths/expo/:expoId
 * @access  Public
 */
const getBoothsByExpo = async (req, res, next) => {
  try {
    const { expoId } = req.params;

    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found'
      });
    }

    const booths = await Booth.find({ expo: expoId })
      .populate('assignedTo', 'name email company')
      .populate({
        path: 'assignedExhibitor',
        select: 'companyName companyLogo industry website'
      })
      .sort({ row: 1, col: 1 });

    res.status(200).json({
      success: true,
      count: booths.length,
      data: booths
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single booth detail
 * @route   GET /api/v1/booths/:id
 * @access  Public
 */
const getBooth = async (req, res, next) => {
  try {
    const booth = await Booth.findById(req.params.id)
      .populate('expo', 'title slug startDate endDate venue')
      .populate('assignedTo', 'name email company')
      .populate('assignedExhibitor');

    if (!booth) {
      return res.status(404).json({
        success: false,
        message: 'Booth not found'
      });
    }

    res.status(200).json({
      success: true,
      data: booth
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update booth configuration (price, size, status, notes)
 * @route   PUT /api/v1/booths/:id
 * @access  Private (Organizer, Admin)
 */
const updateBooth = async (req, res, next) => {
  try {
    const { price, size, status, notes, features } = req.body;

    const booth = await Booth.findById(req.params.id);
    if (!booth) {
      return res.status(404).json({
        success: false,
        message: 'Booth not found'
      });
    }

    // Verify expo ownership if user is organizer
    const expo = await Expo.findById(booth.expo);
    if (req.user.role !== 'admin' && expo.organizer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify booths for this expo'
      });
    }

    if (price !== undefined) booth.price = price;
    if (size !== undefined) booth.size = size;
    if (status !== undefined) booth.status = status;
    if (notes !== undefined) booth.notes = notes;
    if (features !== undefined) booth.features = features;

    await booth.save();

    res.status(200).json({
      success: true,
      data: booth,
      message: 'Booth updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Assign booth to approved exhibitor application
 * @route   POST /api/v1/booths/:id/assign
 * @access  Private (Organizer, Admin)
 */
const assignBooth = async (req, res, next) => {
  try {
    const { applicationId, exhibitorId } = req.body;
    const boothId = req.params.id;

    const booth = await Booth.findById(boothId);
    if (!booth) {
      return res.status(404).json({
        success: false,
        message: 'Booth not found'
      });
    }

    // Conflict prevention check: Cannot assign booth if already occupied or reserved
    if (booth.status === BOOTH_STATUS.OCCUPIED) {
      return res.status(409).json({
        success: false,
        message: 'Conflict: This booth is already occupied by another exhibitor'
      });
    }

    const expo = await Expo.findById(booth.expo);
    if (req.user.role !== 'admin' && expo.organizer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to assign booths for this expo'
      });
    }

    let exhibitor;
    let application;

    if (applicationId) {
      application = await Application.findById(applicationId);
      if (!application) {
        return res.status(404).json({
          success: false,
          message: 'Application not found'
        });
      }
      exhibitor = await Exhibitor.findById(application.exhibitor);
    } else if (exhibitorId) {
      exhibitor = await Exhibitor.findById(exhibitorId);
    }

    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'Exhibitor not found'
      });
    }

    // Atomic update preventing double-booking conflict
    const updatedBooth = await Booth.findOneAndUpdate(
      {
        _id: boothId,
        status: { $ne: BOOTH_STATUS.OCCUPIED }
      },
      {
        $set: {
          assignedTo: exhibitor.user,
          assignedExhibitor: exhibitor._id,
          status: BOOTH_STATUS.OCCUPIED
        }
      },
      { new: true }
    );

    if (!updatedBooth) {
      return res.status(409).json({
        success: false,
        message: 'Conflict: This booth is already occupied by another exhibitor'
      });
    }

    // Update application if present
    if (application) {
      application.booth = updatedBooth._id;
      application.status = APPLICATION_STATUS.APPROVED;
      application.reviewedAt = new Date();
      application.reviewedBy = req.user.id;
      await application.save();
    }

    // Update expo stats
    const occupiedCount = await Booth.countDocuments({ expo: expo._id, status: BOOTH_STATUS.OCCUPIED });
    expo.stats.occupiedBooths = occupiedCount;
    await expo.save();

    // Create Audit Log
    await AuditLog.create({
      user: req.user.id,
      action: 'ASSIGN_BOOTH',
      entityType: 'Booth',
      entityId: updatedBooth._id,
      details: {
        boothNumber: updatedBooth.boothNumber,
        exhibitorName: exhibitor.companyName,
        expoId: expo._id
      },
      ipAddress: req.ip
    });

    // Emit real-time booth assignment notification
    const io = getIO();
    if (io && exhibitor.user) {
      const targetUserId = exhibitor.user.toString();
      io.to(`user-${targetUserId}`).to(`user:${targetUserId}`).emit('boothAssigned', {
        booth: updatedBooth,
        expoId: expo._id,
        exhibitorId: exhibitor._id
      });
      io.to(`expo-${expo._id}`).to(`expo:${expo._id}`).emit('booth:updated', updatedBooth);
    }

    res.status(200).json({
      success: true,
      message: `Booth ${updatedBooth.boothNumber} successfully assigned to ${exhibitor.companyName}`,
      data: updatedBooth
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Release / unassign booth, returning it to available status
 * @route   POST /api/v1/booths/:id/release
 * @access  Private (Organizer, Admin)
 */
const releaseBooth = async (req, res, next) => {
  try {
    const booth = await Booth.findById(req.params.id);
    if (!booth) {
      return res.status(404).json({
        success: false,
        message: 'Booth not found'
      });
    }

    const expo = await Expo.findById(booth.expo);
    if (req.user.role !== 'admin' && expo.organizer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to release booths for this expo'
      });
    }

    // Unassign related application if exists
    await Application.updateMany({ booth: booth._id }, { $set: { booth: null } });

    booth.assignedTo = null;
    booth.assignedExhibitor = null;
    booth.status = BOOTH_STATUS.AVAILABLE;
    await booth.save();

    // Update expo stats
    const occupiedCount = await Booth.countDocuments({ expo: expo._id, status: BOOTH_STATUS.OCCUPIED });
    expo.stats.occupiedBooths = occupiedCount;
    await expo.save();

    res.status(200).json({
      success: true,
      message: `Booth ${booth.boothNumber} released and is now available`,
      data: booth
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get floor plan for an expo (all booths with status, exhibitor, position)
 * @route   GET /api/v1/booths/floorplan/:expoId
 * @access  Public
 */
const getFloorPlan = async (req, res, next) => {
  try {
    const { expoId } = req.params;

    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({ success: false, message: 'Expo not found' });
    }

    const booths = await Booth.find({ expo: expoId })
      .populate('assignedTo', 'name email company')
      .populate({ path: 'assignedExhibitor', select: 'companyName companyLogo industry website' })
      .sort({ row: 1, col: 1 });

    // Map to floor plan format
    const floorPlan = booths.map((b) => ({
      _id: b._id,
      boothNumber: b.boothNumber,
      status: b.status,
      size: b.size,
      price: b.price,
      position: { x: b.col, y: b.row, row: b.row, col: b.col },
      exhibitorName: b.assignedExhibitor ? b.assignedExhibitor.companyName : null,
      assignedExhibitor: b.assignedExhibitor,
      assignedTo: b.assignedTo,
      features: b.features,
      notes: b.notes
    }));

    res.status(200).json({
      success: true,
      count: floorPlan.length,
      layout: expo.boothLayout,
      data: floorPlan
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate a grid floor plan for an expo (organizer only)
 * @route   POST /api/v1/booths/generate/:expoId
 * @access  Private (Organizer, Admin)
 */
const generateFloorPlan = async (req, res, next) => {
  try {
    const { expoId } = req.params;
    const { rows = 5, cols = 10 } = req.body;

    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({ success: false, message: 'Expo not found' });
    }

    if (req.user.role !== 'admin' && expo.organizer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to generate floor plan for this expo' });
    }

    // Check if booths already exist
    const existingCount = await Booth.countDocuments({ expo: expoId });
    if (existingCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Floor plan already exists with ${existingCount} booths. Release all booths before regenerating.`
      });
    }

    const booths = await bulkCreateBooths(expoId, Number(rows), Number(cols));

    // Update expo booth layout stats
    expo.boothLayout.rows = Number(rows);
    expo.boothLayout.cols = Number(cols);
    expo.boothLayout.totalBooths = booths.length;
    expo.stats.boothCount = booths.length;
    await expo.save();

    res.status(201).json({
      success: true,
      message: `Generated ${booths.length} booths in a ${rows}x${cols} grid`,
      count: booths.length,
      data: booths
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Assign booth to approved application (atomic, prevents double booking)
 * @route   PATCH /api/v1/booths/:boothId/assign
 * @access  Private (Organizer, Admin)
 */
const assignBoothPatch = async (req, res, next) => {
  // Delegate to existing assignBooth but handle PATCH route
  return assignBooth({ ...req, params: { id: req.params.boothId } }, res, next);
};

/**
 * @desc    Exhibitor requests a specific available booth
 * @route   POST /api/v1/booths/:boothId/request
 * @access  Private (Exhibitor)
 */
const requestBooth = async (req, res, next) => {
  try {
    const boothId = req.params.boothId || req.params.id;

    const booth = await Booth.findById(boothId);
    if (!booth) {
      return res.status(404).json({ success: false, message: 'Booth not found' });
    }

    if (booth.status !== BOOTH_STATUS.AVAILABLE) {
      return res.status(409).json({
        success: false,
        message: `Booth is not available (current status: ${booth.status})`
      });
    }

    // Atomically reserve it
    const reserved = await Booth.findOneAndUpdate(
      { _id: boothId, status: BOOTH_STATUS.AVAILABLE },
      { $set: { status: BOOTH_STATUS.RESERVED, assignedTo: req.user.id } },
      { new: true }
    );

    if (!reserved) {
      return res.status(409).json({ success: false, message: 'Booth was just taken by another exhibitor' });
    }

    res.status(200).json({
      success: true,
      message: `Booth ${reserved.boothNumber} reserved successfully. Awaiting organizer confirmation.`,
      data: reserved
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  bulkCreateBooths,
  getBoothsByExpo,
  getBooth,
  updateBooth,
  assignBooth,
  assignBoothPatch,
  releaseBooth,
  getFloorPlan,
  generateFloorPlan,
  requestBooth
};
