const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get current authenticated user profile
 * @route   GET /api/v1/users/me
 * @access  Private
 */
const getMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const userData = user.toObject ? user.toObject() : user;
    res.status(200).json({
      success: true,
      data: {
        user: userData,
        ...userData
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update current authenticated user profile
 * @route   PUT /api/v1/users/me
 * @access  Private
 */
const updateMyProfile = async (req, res, next) => {
  try {
    const { name, phone, bio, company, title } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (bio !== undefined) user.bio = bio;
    if (company !== undefined) user.company = company;
    if (title !== undefined) user.title = title;

    await user.save();

    const userSummary = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      profileImage: user.profileImage,
      phone: user.phone,
      bio: user.bio,
      company: user.company,
      title: user.title,
      createdAt: user.createdAt
    };

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: userSummary,
        ...userSummary
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload profile picture for current user
 * @route   POST /api/v1/users/me/avatar
 * @access  Private
 */
const uploadMyAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select an image file to upload' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Clean up old local avatar if present and under /uploads
    if (user.avatar && user.avatar.startsWith('/uploads/')) {
      const oldPath = path.resolve(process.env.UPLOAD_PATH || './uploads', path.basename(user.avatar));
      if (fs.existsSync(oldPath)) {
        try { fs.unlinkSync(oldPath); } catch (e) {}
      }
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    user.avatar = fileUrl;
    user.profileImage = {
      url: fileUrl,
      publicId: req.file.filename
    };
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile image uploaded successfully',
      data: {
        avatar: fileUrl,
        profileImage: user.profileImage,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: fileUrl,
          profileImage: user.profileImage
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove profile picture for current user
 * @route   DELETE /api/v1/users/me/avatar
 * @access  Private
 */
const deleteMyAvatar = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.avatar && user.avatar.startsWith('/uploads/')) {
      const oldPath = path.resolve(process.env.UPLOAD_PATH || './uploads', path.basename(user.avatar));
      if (fs.existsSync(oldPath)) {
        try { fs.unlinkSync(oldPath); } catch (e) {}
      }
    }

    user.avatar = '';
    user.profileImage = { url: '', publicId: '' };
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile image removed successfully',
      data: {
        avatar: '',
        profileImage: user.profileImage,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: '',
          profileImage: { url: '', publicId: '' }
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all users (with search, role filter, pagination)
 * @route   GET /api/v1/users
 * @access  Private (Admin only)
 */
const getUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20, status } = req.query;
    const query = {};

    if (role) {
      query.role = role;
    }

    if (status) {
      query.isActive = status === 'active';
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const totalRecords = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean();

    res.status(200).json({
      success: true,
      count: users.length,
      pagination: {
        currentPage: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(totalRecords / Number(limit)) || 1,
        totalRecords
      },
      data: users
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single user details
 * @route   GET /api/v1/users/:id
 * @access  Private (Admin only)
 */
const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user role or active status
 * @route   PUT /api/v1/users/:id
 * @access  Private (Admin only)
 */
const updateUser = async (req, res, next) => {
  try {
    const { role, isActive, name, phone, company } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent demoting the primary admin account if self
    if (user.email === 'admin@eventsphere.com' && role && role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot demote the root platform administrator'
      });
    }

    const oldRole = user.role;
    if (role) user.role = role;
    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (company) user.company = company;

    await user.save();

    // Create Audit Log
    await AuditLog.create({
      user: req.user.id,
      action: 'UPDATE_USER_PERMISSIONS',
      entityType: 'User',
      entityId: user._id,
      details: { oldRole, newRole: user.role, isActive: user.isActive },
      ipAddress: req.ip
    });

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete user
 * @route   DELETE /api/v1/users/:id
 * @access  Private (Admin only)
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.email === 'admin@eventsphere.com') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete the root platform administrator'
      });
    }

    await User.findByIdAndDelete(req.params.id);

    // Create Audit Log
    await AuditLog.create({
      user: req.user.id,
      action: 'DELETE_USER',
      entityType: 'User',
      entityId: user._id,
      details: { deletedEmail: user.email, deletedRole: user.role },
      ipAddress: req.ip
    });

    res.status(200).json({
      success: true,
      message: 'User removed successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  uploadMyAvatar,
  deleteMyAvatar,
  getUsers,
  getUser,
  updateUser,
  deleteUser
};
