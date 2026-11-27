const User = require('../models/User');
const Expo = require('../models/Expo');
const Booth = require('../models/Booth');
const Application = require('../models/Application');
const Registration = require('../models/Registration');
const Exhibitor = require('../models/Exhibitor');
const Session = require('../models/Session');
const Bookmark = require('../models/Bookmark');
const Appointment = require('../models/Appointment');
const AuditLog = require('../models/AuditLog');
const { USER_ROLES, BOOTH_STATUS, APPLICATION_STATUS, EXPO_STATUS } = require('../config/constants');

/**
 * @desc    Get platform-wide Administrator dashboard data
 * @route   GET /api/v1/admin/dashboard
 * @access  Private (Admin only)
 */
const getAdminDashboardData = async (req, res, next) => {
  try {
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      totalUsers,
      totalOrganizers,
      totalExhibitors,
      totalAttendees,
      totalExpos,
      activeExpos,
      totalRegistrations,
      pendingApplications,
      availableBooths,
      recentUsers,
      pendingApplicationsList,
      upcomingExpos,
      recentActivity,
      regTrendAgg,
      categoryDistribution
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: USER_ROLES.ORGANIZER }),
      User.countDocuments({ role: USER_ROLES.EXHIBITOR }),
      User.countDocuments({ role: USER_ROLES.ATTENDEE }),
      Expo.countDocuments(),
      Expo.countDocuments({ status: { $in: [EXPO_STATUS.PUBLISHED, EXPO_STATUS.ONGOING] } }),
      Registration.countDocuments({ status: 'registered' }),
      Application.countDocuments({ status: APPLICATION_STATUS.PENDING }),
      Booth.countDocuments({ status: BOOTH_STATUS.AVAILABLE }),
      User.find().select('-password').sort('-createdAt').limit(6).lean(),
      Application.find({ status: APPLICATION_STATUS.PENDING })
        .populate('expo', 'title category venue startDate')
        .populate('exhibitor', 'companyName industry logo')
        .populate('user', 'name email avatar')
        .sort('-createdAt')
        .limit(6)
        .lean(),
      Expo.find({ status: EXPO_STATUS.PUBLISHED })
        .select('title category venue city startDate endDate coverImage attendeeCount')
        .sort('startDate')
        .limit(5)
        .lean(),
      AuditLog.find()
        .populate('user', 'name email role avatar')
        .sort('-createdAt')
        .limit(6)
        .lean(),
      Registration.aggregate([
        {
          $match: {
            createdAt: { $gte: sixMonthsAgo },
            status: { $ne: 'cancelled' }
          }
        },
        {
          $lookup: {
            from: 'expos',
            localField: 'expo',
            foreignField: '_id',
            as: 'expoDoc'
          }
        },
        {
          $unwind: {
            path: '$expoDoc',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' }
            },
            registrations: { $sum: 1 },
            revenue: {
              $sum: {
                $cond: [
                  { $gt: ['$paymentAmount', 0] },
                  '$paymentAmount',
                  { $ifNull: ['$expoDoc.registrationFee', 0] }
                ]
              }
            }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]),
      Expo.aggregate([
        {
          $group: {
            _id: '$category',
            value: { $sum: 1 }
          }
        },
        { $sort: { value: -1 } },
        {
          $project: {
            _id: 0,
            name: { $ifNull: ['$_id', 'Other'] },
            value: 1
          }
        }
      ])
    ]);

    const trendMap = new Map();
    regTrendAgg.forEach((item) => {
      const key = `${item._id.year}-${item._id.month}`;
      trendMap.set(key, {
        registrations: item.registrations,
        revenue: item.revenue
      });
    });

    const registrationTrends = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      const match = trendMap.get(key);
      registrationTrends.push({
        month: d.toLocaleString('en-US', { month: 'short' }),
        registrations: match ? match.registrations : 0,
        revenue: match ? match.revenue : 0
      });
    }

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalOrganizers,
          totalExhibitors,
          totalAttendees,
          totalExpos,
          activeExpos,
          totalRegistrations,
          pendingApplications,
          availableBooths
        },
        recentUsers,
        pendingApplicationsList,
        upcomingExpos,
        recentActivity,
        registrationTrends,
        categoryDistribution
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Organizer dashboard data (strictly scoped to organizer's expos)
 * @route   GET /api/v1/organizer/dashboard
 * @access  Private (Organizer only)
 */
const getOrganizerDashboardData = async (req, res, next) => {
  try {
    const isRootAdmin = req.user.role === USER_ROLES.ADMIN;
    const expoFilter = isRootAdmin ? {} : { organizer: req.user.id };

    const myExpos = await Expo.find(expoFilter).select('_id title startDate endDate venue city status category coverImage').sort('-createdAt').lean();
    const myExpoIds = myExpos.map((e) => e._id);

    const [
      totalExhibitors,
      totalAttendees,
      pendingApplications,
      availableBooths,
      recentApplications,
      myBooths
    ] = await Promise.all([
      Application.distinct('exhibitor', { expo: { $in: myExpoIds }, status: APPLICATION_STATUS.APPROVED }),
      Registration.countDocuments({ expo: { $in: myExpoIds }, status: 'registered' }),
      Application.countDocuments({ expo: { $in: myExpoIds }, status: APPLICATION_STATUS.PENDING }),
      Booth.countDocuments({ expo: { $in: myExpoIds }, status: BOOTH_STATUS.AVAILABLE }),
      Application.find({ expo: { $in: myExpoIds } })
        .populate('expo', 'title')
        .populate('exhibitor', 'companyName industry logo')
        .populate('user', 'name email phone avatar')
        .sort('-createdAt')
        .limit(6)
        .lean(),
      Booth.find({ expo: { $in: myExpoIds } }).limit(20).lean()
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          myTotalExpos: myExpos.length,
          totalExhibitors: totalExhibitors.length,
          totalAttendees,
          pendingApplications,
          availableBooths,
          upcomingEvents: myExpos.filter((e) => new Date(e.startDate) >= new Date()).length
        },
        myExpos,
        recentApplications,
        myBooths
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Exhibitor dashboard data (strictly scoped to current company/user)
 * @route   GET /api/v1/exhibitor/dashboard
 * @access  Private (Exhibitor only)
 */
const getExhibitorDashboardData = async (req, res, next) => {
  try {
    const exhibitor = await Exhibitor.findOne({ user: req.user.id }).lean();
    const exhibitorId = exhibitor ? exhibitor._id : null;

    const [
      myApplications,
      approvedApplications,
      pendingApplications,
      reservedBooths,
      applicationsList,
      boothsList
    ] = await Promise.all([
      Application.countDocuments({ user: req.user.id }),
      Application.countDocuments({ user: req.user.id, status: APPLICATION_STATUS.APPROVED }),
      Application.countDocuments({ user: req.user.id, status: APPLICATION_STATUS.PENDING }),
      Booth.countDocuments({
        $or: [{ assignedExhibitor: exhibitorId }, { assignedTo: req.user.id }]
      }),
      Application.find({ user: req.user.id })
        .populate('expo', 'title startDate endDate venue city coverImage category status')
        .sort('-createdAt')
        .limit(6)
        .lean(),
      Booth.find({
        $or: [{ assignedExhibitor: exhibitorId }, { assignedTo: req.user.id }]
      })
        .populate('expo', 'title venue city startDate endDate')
        .lean()
    ]);

    const upcomingExpos = applicationsList
      .filter((a) => a.status === APPLICATION_STATUS.APPROVED && a.expo)
      .map((a) => a.expo);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          myApplications,
          approvedApplications,
          pendingApplications,
          reservedBooths,
          upcomingExpos: upcomingExpos.length
        },
        exhibitor,
        applications: applicationsList,
        booths: boothsList,
        upcomingExpos
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Attendee dashboard data (strictly scoped to visitor passes/bookmarks)
 * @route   GET /api/v1/attendee/dashboard
 * @access  Private (Attendee only)
 */
const getAttendeeDashboardData = async (req, res, next) => {
  try {
    const [
      registrations,
      bookmarks,
      appointments
    ] = await Promise.all([
      Registration.find({
        $or: [{ attendee: req.user.id }, { user: req.user.id }],
        status: 'registered'
      })
        .populate('expo', 'title slug startDate endDate venue city coverImage category')
        .sort('-createdAt')
        .lean(),
      Bookmark.find({ user: req.user.id })
        .populate({
          path: 'session',
          populate: { path: 'expo', select: 'title venue' }
        })
        .sort('-createdAt')
        .lean(),
      Appointment.find({
        $or: [{ attendee: req.user.id }, { requester: req.user.id }]
      })
        .populate('exhibitor', 'companyName logo industry')
        .populate('expo', 'title')
        .sort('scheduledTime')
        .limit(5)
        .lean()
    ]);

    const upcomingEvents = registrations
      .filter((r) => r.expo && new Date(r.expo.startDate) >= new Date())
      .map((r) => r.expo);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          myRegisteredExpos: registrations.length,
          upcomingEvents: upcomingEvents.length,
          bookmarkedSessions: bookmarks.length,
          upcomingSessions: bookmarks.length,
          appointmentRequests: appointments.length
        },
        registrations,
        bookmarks,
        appointments,
        upcomingEvents
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get organizer's own expos with stats
 * @route   GET /api/v1/dashboard/organizer/expos
 * @access  Private (Organizer, Admin)
 */
const getOrganizerExpos = async (req, res, next) => {
  try {
    const isRootAdmin = req.user.role === USER_ROLES.ADMIN;
    const expoFilter = isRootAdmin ? {} : { organizer: req.user.id };

    const expos = await Expo.find(expoFilter).sort('-createdAt').lean();
    const expoIds = expos.map((e) => e._id);

    const [regCounts, appCounts, boothCounts] = await Promise.all([
      Registration.aggregate([
        { $match: { expo: { $in: expoIds }, status: 'registered' } },
        { $group: { _id: '$expo', count: { $sum: 1 } } }
      ]),
      Application.aggregate([
        { $match: { expo: { $in: expoIds } } },
        {
          $group: {
            _id: { expo: '$expo', status: '$status' },
            count: { $sum: 1 }
          }
        }
      ]),
      Booth.aggregate([
        { $match: { expo: { $in: expoIds } } },
        {
          $group: {
            _id: { expo: '$expo', status: '$status' },
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    const regMap = {};
    regCounts.forEach((r) => {
      regMap[r._id.toString()] = r.count;
    });

    const appMap = {};
    appCounts.forEach((a) => {
      const id = a._id.expo.toString();
      if (!appMap[id]) appMap[id] = { total: 0, pending: 0, approved: 0 };
      appMap[id].total += a.count;
      if (a._id.status === APPLICATION_STATUS.PENDING) appMap[id].pending = a.count;
      if (a._id.status === APPLICATION_STATUS.APPROVED) appMap[id].approved = a.count;
    });

    const boothMap = {};
    boothCounts.forEach((b) => {
      const id = b._id.expo.toString();
      if (!boothMap[id]) boothMap[id] = { total: 0, available: 0, occupied: 0 };
      boothMap[id].total += b.count;
      if (b._id.status === BOOTH_STATUS.AVAILABLE) boothMap[id].available = b.count;
      if (b._id.status === BOOTH_STATUS.OCCUPIED) boothMap[id].occupied = b.count;
    });

    const enrichedExpos = expos.map((expo) => {
      const id = expo._id.toString();
      return {
        ...expo,
        stats: {
          ...expo.stats,
          attendeeCount: regMap[id] ?? expo.stats?.attendeeCount ?? 0,
          applications: appMap[id] || { total: 0, pending: 0, approved: 0 },
          booths: boothMap[id] || { total: 0, available: 0, occupied: 0 }
        }
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedExpos.length,
      data: enrichedExpos
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get applications for organizer's expos
 * @route   GET /api/v1/dashboard/organizer/applications
 * @access  Private (Organizer, Admin)
 */
const getOrganizerApplications = async (req, res, next) => {
  try {
    const isRootAdmin = req.user.role === USER_ROLES.ADMIN;
    const expoFilter = isRootAdmin ? {} : { organizer: req.user.id };

    const myExpos = await Expo.find(expoFilter).select('_id').lean();
    const myExpoIds = myExpos.map((e) => e._id);

    const { status, expoId } = req.query;
    const query = {
      expo: expoId && myExpoIds.some((id) => id.toString() === expoId) ? expoId : { $in: myExpoIds }
    };
    if (expoId && !isRootAdmin && !myExpoIds.some((id) => id.toString() === expoId)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view applications for this expo'
      });
    }
    if (status && status !== 'all') {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate('expo', 'title slug startDate endDate venue status')
      .populate('exhibitor', 'companyName companyLogo industry website')
      .populate('user', 'name email phone avatar')
      .populate('booth', 'boothNumber row col size price status')
      .sort('-createdAt')
      .lean();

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
 * @desc    Get registration trend for last 30 days across organizer's expos
 * @route   GET /api/v1/dashboard/organizer/analytics
 * @access  Private (Organizer, Admin)
 */
const getOrganizerAnalytics = async (req, res, next) => {
  try {
    const isRootAdmin = req.user.role === USER_ROLES.ADMIN;
    const expoFilter = isRootAdmin ? {} : { organizer: req.user.id };

    const myExpos = await Expo.find(expoFilter).select('_id title').lean();
    const myExpoIds = myExpos.map((e) => e._id);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const trend = await Registration.aggregate([
      {
        $match: {
          expo: { $in: myExpoIds },
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          date: '$_id',
          registrations: '$count'
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        periodDays: 30,
        registrationTrend: trend
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboardData,
  getOrganizerDashboardData,
  getExhibitorDashboardData,
  getAttendeeDashboardData,
  getOrganizerExpos,
  getOrganizerApplications,
  getOrganizerAnalytics
};
