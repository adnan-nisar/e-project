const mongoose = require('mongoose');
const Expo = require('../models/Expo');
const Booth = require('../models/Booth');
const Registration = require('../models/Registration');
const Application = require('../models/Application');
const { bulkCreateBooths } = require('./boothController');
const { EXPO_STATUS, EXPO_CATEGORIES } = require('../config/constants');
const { paginateResults } = require('../utils/helpers');
const { expoSchema } = require('../utils/validators');

/**
 * @desc    Get all expos with search, filtering, and pagination
 * @route   GET /api/v1/expos
 * @access  Public
 */
const getExpos = async (req, res, next) => {
  try {
    const {
      search,
      category,
      status,
      city,
      country,
      location,
      isFeatured,
      startDate,
      endDate,
      dateRange,
      page = 1,
      limit = 12,
      sort = '-startDate'
    } = req.query;

    const query = {};

    // For public users or attendees, never expose draft, rejected, or cancelled expos
    const publicStatuses = [EXPO_STATUS.PUBLISHED, EXPO_STATUS.ONGOING, EXPO_STATUS.COMPLETED];
    const isPrivileged = req.user && (req.user.role === 'admin' || req.user.role === 'organizer');

    if (isPrivileged) {
      if (status && status !== 'all') {
        query.status = status;
      }
    } else if (status && publicStatuses.includes(status)) {
      query.status = status;
    } else {
      query.status = { $in: publicStatuses };
    }

    if (category && category !== 'All' && category !== 'All Categories') {
      query.category = { $regex: new RegExp(`^${category.trim()}$`, 'i') };
    }

    if (city && city.trim()) {
      query['venue.city'] = new RegExp(city.trim(), 'i');
    }

    if (country && country.trim()) {
      query['venue.country'] = new RegExp(country.trim(), 'i');
    }

    if (location && location.trim()) {
      const locRegex = new RegExp(location.trim(), 'i');
      query.$or = [
        { 'venue.city': locRegex },
        { 'venue.country': locRegex },
        { 'venue.name': locRegex },
        { 'venue.address': locRegex }
      ];
    }

    if (isFeatured !== undefined) {
      query.isFeatured = isFeatured === 'true';
    }

    // Date range preset filters
    const now = new Date();
    if (dateRange === 'today') {
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      query.startDate = { $lte: endOfDay };
      query.endDate = { $gte: startOfDay };
    } else if (dateRange === 'this_week') {
      const endOfWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      query.startDate = { $lte: endOfWeek };
      query.endDate = { $gte: now };
    } else if (dateRange === 'this_month') {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      query.startDate = { $lte: endOfMonth };
      query.endDate = { $gte: startOfMonth };
    } else if (dateRange === 'upcoming') {
      query.startDate = { $gte: now };
    }

    if (startDate) {
      query.startDate = { ...query.startDate, $gte: new Date(startDate) };
    }

    if (endDate) {
      query.endDate = { ...query.endDate, $lte: new Date(endDate) };
    }

    // Search query matching title, category, description, venue city/country/name, keywords/tags
    if (search && search.trim()) {
      const term = search.trim();
      const sRegex = new RegExp(term, 'i');
      const searchConditions = [
        { title: sRegex },
        { description: sRegex },
        { shortDescription: sRegex },
        { category: sRegex },
        { 'venue.name': sRegex },
        { 'venue.city': sRegex },
        { 'venue.country': sRegex },
        { tags: { $in: [sRegex] } }
      ];

      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchConditions }];
        delete query.$or;
      } else {
        query.$or = searchConditions;
      }
    }

    // Resolve sort order
    let resolvedSort = '-startDate';
    if (sort === 'newest') resolvedSort = '-createdAt';
    else if (sort === 'oldest') resolvedSort = 'createdAt';
    else if (sort === 'upcoming') resolvedSort = 'startDate';
    else if (sort === 'relevant') resolvedSort = '-isFeatured -registrationCount startDate';
    else if (sort === 'recently_updated') resolvedSort = '-updatedAt';
    else if (sort) resolvedSort = sort;

    const total = await Expo.countDocuments(query);
    const pagination = paginateResults(page, limit, total);

    const expos = await Expo.find(query)
      .populate('organizer', 'name email company avatar')
      .sort(resolvedSort)
      .skip(pagination.skip)
      .limit(pagination.limit);

    res.status(200).json({
      success: true,
      count: expos.length,
      pagination,
      data: expos
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all distinct expo categories
 * @route   GET /api/v1/expos/categories
 * @access  Public
 */
const getCategories = async (req, res, next) => {
  try {
    const dbCategories = await Expo.distinct('category');
    const allCategories = Array.from(new Set([...EXPO_CATEGORIES, ...dbCategories])).filter(Boolean);
    res.status(200).json({
      success: true,
      count: allCategories.length,
      data: allCategories
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single expo by ID or Slug
 * @route   GET /api/v1/expos/:identifier
 * @access  Public
 */
const getExpo = async (req, res, next) => {
  try {
    const { identifier } = req.params;
    let expo;

    if (mongoose.Types.ObjectId.isValid(identifier)) {
      expo = await Expo.findById(identifier).populate('organizer', 'name email company avatar');
    }

    if (!expo) {
      expo = await Expo.findOne({ slug: identifier }).populate('organizer', 'name email company avatar');
    }

    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found'
      });
    }

    // Refresh live stats
    const [boothCount, occupiedBooths, attendeeCount, exhibitorCount] = await Promise.all([
      Booth.countDocuments({ expo: expo._id }),
      Booth.countDocuments({ expo: expo._id, status: 'occupied' }),
      Registration.countDocuments({ expo: expo._id, status: 'registered' }),
      Application.countDocuments({ expo: expo._id, status: 'approved' })
    ]);

    expo.stats = {
      boothCount,
      occupiedBooths,
      attendeeCount,
      exhibitorCount
    };

    res.status(200).json({
      success: true,
      data: expo
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new expo and automatically generate booth grid
 * @route   POST /api/v1/expos
 * @access  Private (Organizer, Admin)
 */
const createExpo = async (req, res, next) => {
  try {
    const validation = expoSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.error.errors[0].message,
        errors: validation.error.errors.map((e) => e.message)
      });
    }

    const expoData = {
      ...req.body,
      organizer: req.user.id
    };

    const expo = await Expo.create(expoData);

    // Auto-generate booth grid based on layout dimensions
    const rows = expo.boothLayout?.rows || 5;
    const cols = expo.boothLayout?.cols || 10;
    const generatedBooths = await bulkCreateBooths(expo._id, rows, cols);

    expo.stats.boothCount = generatedBooths.length;
    await expo.save();

    res.status(201).json({
      success: true,
      data: expo,
      message: `Expo created successfully with ${generatedBooths.length} booths generated.`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update expo details
 * @route   PUT /api/v1/expos/:id
 * @access  Private (Organizer, Admin)
 */
const updateExpo = async (req, res, next) => {
  try {
    let expo = await Expo.findById(req.params.id);
    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found'
      });
    }

    // Ownership check
    if (req.user.role !== 'admin' && expo.organizer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this expo'
      });
    }

    // Don't allow changing organizer through standard update
    delete req.body.organizer;

    expo = await Expo.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: expo,
      message: 'Expo updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete expo and all associated booths, registrations, sessions
 * @route   DELETE /api/v1/expos/:id
 * @access  Private (Admin, Owner)
 */
const deleteExpo = async (req, res, next) => {
  try {
    const expo = await Expo.findById(req.params.id);
    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found'
      });
    }

    if (req.user.role !== 'admin' && expo.organizer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this expo'
      });
    }

    // Clean up dependent resources
    await Promise.all([
      Booth.deleteMany({ expo: expo._id }),
      Registration.deleteMany({ expo: expo._id }),
      Application.deleteMany({ expo: expo._id }),
      Expo.findByIdAndDelete(expo._id)
    ]);

    res.status(200).json({
      success: true,
      data: {},
      message: 'Expo and related records removed successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload expo gallery image
 * @route   POST /api/v1/expos/:id/images
 * @access  Private (Organizer, Admin)
 */
const uploadExpoImage = async (req, res, next) => {
  try {
    const expo = await Expo.findById(req.params.id);
    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found'
      });
    }

    if (req.user.role !== 'admin' && expo.organizer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to upload images for this expo'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image file'
      });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    expo.images.push(imageUrl);
    await expo.save();

    res.status(200).json({
      success: true,
      imageUrl,
      data: expo
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get top featured expos for homepage carousel
 * @route   GET /api/v1/expos/featured
 * @access  Public
 */
const getFeaturedExpos = async (req, res, next) => {
  try {
    const expos = await Expo.find({
      status: EXPO_STATUS.PUBLISHED,
      isFeatured: true
    })
      .populate('organizer', 'name email company avatar')
      .sort('-startDate')
      .limit(6);

    res.status(200).json({
      success: true,
      count: expos.length,
      data: expos
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed stats for an expo
 * @route   GET /api/v1/expos/:id/stats
 * @access  Private (Organizer, Admin)
 */
const getExpoStats = async (req, res, next) => {
  try {
    const expo = await Expo.findById(req.params.id);
    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found'
      });
    }

    const [totalBooths, occupiedBooths, availableBooths, attendeeCount, exhibitorCount, applicationsPending] = await Promise.all([
      Booth.countDocuments({ expo: expo._id }),
      Booth.countDocuments({ expo: expo._id, status: 'occupied' }),
      Booth.countDocuments({ expo: expo._id, status: 'available' }),
      Registration.countDocuments({ expo: expo._id, status: 'registered' }),
      Application.countDocuments({ expo: expo._id, status: 'approved' }),
      Application.countDocuments({ expo: expo._id, status: 'pending' })
    ]);

    const occupancyRate = totalBooths > 0 ? Math.round((occupiedBooths / totalBooths) * 100) : 0;

    res.status(200).json({
      success: true,
      data: {
        expoId: expo._id,
        title: expo.title,
        totalBooths,
        occupiedBooths,
        availableBooths,
        occupancyRate,
        attendeeCount,
        exhibitorCount,
        applicationsPending
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getExpos,
  getExpo,
  getCategories,
  createExpo,
  updateExpo,
  deleteExpo,
  uploadExpoImage,
  getFeaturedExpos,
  getExpoStats
};
