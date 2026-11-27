const mongoose = require('mongoose');
const Expo = require('../models/Expo');
const Booth = require('../models/Booth');
const Registration = require('../models/Registration');
const Exhibitor = require('../models/Exhibitor');
const Application = require('../models/Application');
const User = require('../models/User');
const Bookmark = require('../models/Bookmark');
const { USER_ROLES, BOOTH_STATUS, EXPO_STATUS, APPLICATION_STATUS } = require('../config/constants');

const getOrganizerExpoIds = async (user) => {
  if (user.role !== USER_ROLES.ORGANIZER) {
    return null;
  }
  const expos = await Expo.find({ organizer: user._id }).select('_id').lean();
  return expos.map((e) => e._id);
};

/**
 * @desc    Get aggregate high-level dashboard metrics
 * @route   GET /api/v1/analytics/dashboard
 * @access  Private (Admin, Organizer)
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const myExpoIds = await getOrganizerExpoIds(req.user);
    const isOrganizer = myExpoIds !== null;
    const expoFilter = isOrganizer ? { organizer: req.user._id } : {};
    const scopedFilter = isOrganizer ? { expo: { $in: myExpoIds } } : {};

    const [
      totalExpos,
      publishedExpos,
      totalExhibitors,
      totalAttendees,
      totalBooths,
      occupiedBooths,
      totalRegistrations
    ] = await Promise.all([
      Expo.countDocuments(expoFilter),
      Expo.countDocuments({ ...expoFilter, status: EXPO_STATUS.PUBLISHED }),
      isOrganizer
        ? Application.distinct('exhibitor', { ...scopedFilter, status: APPLICATION_STATUS.APPROVED }).then((ids) => ids.length)
        : Exhibitor.countDocuments(),
      isOrganizer
        ? Registration.distinct('attendee', { ...scopedFilter, status: { $ne: 'cancelled' } }).then((ids) => ids.length)
        : User.countDocuments({ role: USER_ROLES.ATTENDEE }),
      Booth.countDocuments(scopedFilter),
      Booth.countDocuments({ ...scopedFilter, status: BOOTH_STATUS.OCCUPIED }),
      Registration.countDocuments({ ...scopedFilter, status: 'registered' })
    ]);

    const occupancyRate = totalBooths > 0 ? Math.round((occupiedBooths / totalBooths) * 100) : 0;

    res.status(200).json({
      success: true,
      data: {
        totalExpos,
        publishedExpos,
        totalExhibitors,
        totalAttendees,
        totalBooths,
        occupiedBooths,
        occupancyRate,
        totalRegistrations
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get registration trends grouped by date
 * @route   GET /api/v1/analytics/registration-trends
 * @access  Private (Admin, Organizer)
 */
const getRegistrationTrends = async (req, res, next) => {
  try {
    const { expoId, days = 30 } = req.query;
    const myExpoIds = await getOrganizerExpoIds(req.user);

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days, 10));

    const matchStage = {
      createdAt: { $gte: startDate }
    };

    if (expoId && mongoose.Types.ObjectId.isValid(expoId)) {
      if (myExpoIds && !myExpoIds.some((id) => id.toString() === expoId)) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to view trends for this expo'
        });
      }
      matchStage.expo = new mongoose.Types.ObjectId(expoId);
    } else if (myExpoIds) {
      matchStage.expo = { $in: myExpoIds };
    }

    const trends = await Registration.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: trends.map((t) => ({ date: t._id, registrations: t.count }))
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get booth occupancy rates across expos
 * @route   GET /api/v1/analytics/booth-occupancy
 * @access  Private (Admin, Organizer)
 */
const getBoothOccupancy = async (req, res, next) => {
  try {
    const expoFilter = {
      status: { $in: [EXPO_STATUS.PUBLISHED, EXPO_STATUS.ONGOING] }
    };
    if (req.user.role === USER_ROLES.ORGANIZER) {
      expoFilter.organizer = req.user._id;
    }

    const expos = await Expo.find(expoFilter)
      .select('title slug')
      .limit(10);

    const occupancyData = await Promise.all(
      expos.map(async (expo) => {
        const [total, occupied, reserved, available] = await Promise.all([
          Booth.countDocuments({ expo: expo._id }),
          Booth.countDocuments({ expo: expo._id, status: BOOTH_STATUS.OCCUPIED }),
          Booth.countDocuments({ expo: expo._id, status: BOOTH_STATUS.RESERVED }),
          Booth.countDocuments({ expo: expo._id, status: BOOTH_STATUS.AVAILABLE })
        ]);

        const rate = total > 0 ? Math.round((occupied / total) * 100) : 0;

        return {
          expoId: expo._id,
          title: expo.title,
          total,
          occupied,
          reserved,
          available,
          occupancyRate: rate
        };
      })
    );

    res.status(200).json({
      success: true,
      data: occupancyData
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get session popularity based on bookmark counts
 * @route   GET /api/v1/analytics/session-popularity
 * @access  Private (Admin, Organizer)
 */
const getSessionPopularity = async (req, res, next) => {
  try {
    const { expoId } = req.query;
    const myExpoIds = await getOrganizerExpoIds(req.user);

    const matchStage = {};
    if (expoId && mongoose.Types.ObjectId.isValid(expoId)) {
      if (myExpoIds && !myExpoIds.some((id) => id.toString() === expoId)) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to view session popularity for this expo'
        });
      }
      matchStage.expo = new mongoose.Types.ObjectId(expoId);
    } else if (myExpoIds) {
      matchStage.expo = { $in: myExpoIds };
    }

    const popularity = await Bookmark.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$session',
          bookmarkCount: { $sum: 1 }
        }
      },
      { $sort: { bookmarkCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'sessions',
          localField: '_id',
          foreignField: '_id',
          as: 'sessionDetails'
        }
      },
      { $unwind: '$sessionDetails' },
      {
        $project: {
          sessionId: '$_id',
          title: '$sessionDetails.title',
          category: '$sessionDetails.category',
          startTime: '$sessionDetails.startTime',
          bookmarkCount: 1
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: popularity
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed per-expo performance breakdown
 * @route   GET /api/v1/analytics/expo-performance/:expoId
 * @access  Private (Admin, Organizer)
 */
const getExpoPerformance = async (req, res, next) => {
  try {
    const { expoId } = req.params;

    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found'
      });
    }

    if (req.user.role === USER_ROLES.ORGANIZER && expo.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view performance for this expo'
      });
    }

    const [
      totalRegistrations,
      attendedCount,
      totalBooths,
      occupiedBooths,
      totalRevenue
    ] = await Promise.all([
      Registration.countDocuments({ expo: expoId }),
      Registration.countDocuments({ expo: expoId, status: 'attended' }),
      Booth.countDocuments({ expo: expoId }),
      Booth.countDocuments({ expo: expoId, status: BOOTH_STATUS.OCCUPIED }),
      Booth.aggregate([
        { $match: { expo: new mongoose.Types.ObjectId(expoId), status: BOOTH_STATUS.OCCUPIED } },
        { $group: { _id: null, total: { $sum: '$price' } } }
      ])
    ]);

    const boothRevenue = totalRevenue.length > 0 ? totalRevenue[0].total : 0;
    const attendanceRate = totalRegistrations > 0 ? Math.round((attendedCount / totalRegistrations) * 100) : 0;
    const occupancyRate = totalBooths > 0 ? Math.round((occupiedBooths / totalBooths) * 100) : 0;

    res.status(200).json({
      success: true,
      data: {
        expoId: expo._id,
        title: expo.title,
        totalRegistrations,
        attendedCount,
        attendanceRate,
        totalBooths,
        occupiedBooths,
        occupancyRate,
        boothRevenue,
        estimatedRevenue: boothRevenue + totalRegistrations * (expo.registrationFee || 0)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get industry category distribution
 * @route   GET /api/v1/analytics/categories
 * @access  Private (Admin, Organizer)
 */
const getCategoriesDistribution = async (req, res, next) => {
  try {
    const pipeline = [];
    if (req.user.role === USER_ROLES.ORGANIZER) {
      pipeline.push({ $match: { organizer: req.user._id } });
    }
    pipeline.push(
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    );

    const categories = await Expo.aggregate(pipeline);
    const total = categories.reduce((sum, c) => sum + c.count, 0) || 1;
    const colors = ['#49f264', '#38bdf8', '#F59E0B', '#10B981', '#EC4899', '#8B5CF6'];
    const data = categories.map((c, i) => ({
      name: c._id || 'Other',
      value: Math.round((c.count / total) * 100),
      color: colors[i % colors.length]
    }));
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getRegistrationTrends,
  getBoothOccupancy,
  getSessionPopularity,
  getExpoPerformance,
  getCategoriesDistribution
};
