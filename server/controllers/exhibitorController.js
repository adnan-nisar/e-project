const Exhibitor = require('../models/Exhibitor');
const Application = require('../models/Application');
const Booth = require('../models/Booth');
const { APPLICATION_STATUS } = require('../config/constants');
const { paginateResults } = require('../utils/helpers');

/**
 * @desc    Get exhibitor profile by User ID
 * @route   GET /api/v1/exhibitors/profile/:userId
 * @access  Public
 */
const getExhibitorProfile = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const exhibitor = await Exhibitor.findOne({ user: userId }).populate('user', 'name email avatar phone');
    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'Exhibitor profile not found'
      });
    }

    res.status(200).json({
      success: true,
      data: exhibitor
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current exhibitor's own profile
 * @route   GET /api/v1/exhibitors/me
 * @access  Private (Exhibitor)
 */
const getMyExhibitorProfile = async (req, res, next) => {
  try {
    const exhibitor = await Exhibitor.findOne({ user: req.user.id }).populate('user', 'name email avatar phone');
    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'No exhibitor profile created yet'
      });
    }

    res.status(200).json({
      success: true,
      data: exhibitor
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create or update exhibitor profile
 * @route   POST /api/v1/exhibitors
 * @access  Private (Exhibitor, Admin)
 */
const createExhibitorProfile = async (req, res, next) => {
  try {
    const {
      companyName,
      companyLogo,
      bannerImage,
      description,
      industry,
      website,
      phone,
      address,
      socialLinks
    } = req.body;

    let exhibitor = await Exhibitor.findOne({ user: req.user.id });

    if (exhibitor) {
      // Update existing
      exhibitor.companyName = companyName || exhibitor.companyName;
      exhibitor.companyLogo = companyLogo || exhibitor.companyLogo;
      exhibitor.bannerImage = bannerImage || exhibitor.bannerImage;
      exhibitor.description = description || exhibitor.description;
      exhibitor.industry = industry || exhibitor.industry;
      exhibitor.website = website !== undefined ? website : exhibitor.website;
      exhibitor.phone = phone !== undefined ? phone : exhibitor.phone;
      if (address) exhibitor.address = { ...exhibitor.address, ...address };
      if (socialLinks) exhibitor.socialLinks = { ...exhibitor.socialLinks, ...socialLinks };

      await exhibitor.save();

      return res.status(200).json({
        success: true,
        message: 'Exhibitor profile updated successfully',
        data: exhibitor
      });
    }

    // Create new
    exhibitor = await Exhibitor.create({
      user: req.user.id,
      companyName,
      companyLogo,
      bannerImage,
      description,
      industry,
      website: website || '',
      phone: phone || '',
      address: address || {},
      socialLinks: socialLinks || {}
    });

    res.status(201).json({
      success: true,
      message: 'Exhibitor profile created successfully',
      data: exhibitor
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update exhibitor profile details
 * @route   PUT /api/v1/exhibitors/:id
 * @access  Private (Exhibitor, Admin)
 */
const updateExhibitorProfile = async (req, res, next) => {
  try {
    const exhibitor = await Exhibitor.findById(req.params.id);
    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'Exhibitor not found'
      });
    }

    if (req.user.role !== 'admin' && exhibitor.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit this exhibitor profile'
      });
    }

    const updated = await Exhibitor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Exhibitor profile updated',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    List all exhibitors with filtering and search
 * @route   GET /api/v1/exhibitors
 * @access  Public
 */
const getExhibitors = async (req, res, next) => {
  try {
    const { search, q, industry, isVerified, page = 1, limit = 12 } = req.query;
    const searchTerm = q || search;

    const query = {};

    if (industry) {
      query.industry = industry;
    }

    if (isVerified !== undefined) {
      query.isVerified = isVerified === 'true';
    }

    if (searchTerm) {
      query.$or = [
        { companyName: { $regex: searchTerm, $options: 'i' } },
        { description: { $regex: searchTerm, $options: 'i' } },
        { industry: { $regex: searchTerm, $options: 'i' } }
      ];
    }

    const total = await Exhibitor.countDocuments(query);
    const pagination = paginateResults(page, limit, total);

    const exhibitors = await Exhibitor.find(query)
      .populate('user', 'name email avatar')
      .sort('-rating')
      .skip(pagination.skip)
      .limit(pagination.limit);

    res.status(200).json({
      success: true,
      count: exhibitors.length,
      pagination,
      data: exhibitors
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get exhibitors approved for a specific expo
 * @route   GET /api/v1/exhibitors/expo/:expoId
 * @access  Public
 */
const getExhibitorsByExpo = async (req, res, next) => {
  try {
    const { expoId } = req.params;

    const approvedApplications = await Application.find({
      expo: expoId,
      status: APPLICATION_STATUS.APPROVED
    })
      .populate({
        path: 'exhibitor',
        populate: { path: 'user', select: 'name email avatar' }
      })
      .populate('booth', 'boothNumber row col size price');

    const exhibitors = approvedApplications
      .filter((app) => app.exhibitor)
      .map((app) => {
        const exhibitorObj = app.exhibitor.toObject();
        exhibitorObj.assignedBooth = app.booth;
        return exhibitorObj;
      });

    res.status(200).json({
      success: true,
      count: exhibitors.length,
      data: exhibitors
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add product to exhibitor showcase
 * @route   POST /api/v1/exhibitors/products
 * @access  Private (Exhibitor)
 */
const addProduct = async (req, res, next) => {
  try {
    const { name, description, image, price, category } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Product name is required'
      });
    }

    const exhibitor = await Exhibitor.findOne({ user: req.user.id });
    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'Exhibitor profile not found'
      });
    }

    const newProduct = {
      name,
      description: description || '',
      image: image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
      price: price || 0,
      category: category || 'General'
    };

    exhibitor.products.push(newProduct);
    await exhibitor.save();

    res.status(201).json({
      success: true,
      message: 'Product added to showcase',
      data: exhibitor.products[exhibitor.products.length - 1]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update exhibitor product
 * @route   PUT /api/v1/exhibitors/products/:productId
 * @access  Private (Exhibitor)
 */
const updateProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { name, description, image, price, category } = req.body;

    const exhibitor = await Exhibitor.findOne({ user: req.user.id });
    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'Exhibitor profile not found'
      });
    }

    const product = exhibitor.products.id(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (image !== undefined) product.image = image;
    if (price !== undefined) product.price = price;
    if (category !== undefined) product.category = category;

    await exhibitor.save();

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: product
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove product from showcase
 * @route   DELETE /api/v1/exhibitors/products/:productId
 * @access  Private (Exhibitor)
 */
const removeProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const exhibitor = await Exhibitor.findOne({ user: req.user.id });
    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'Exhibitor profile not found'
      });
    }

    exhibitor.products.pull(productId);
    await exhibitor.save();

    res.status(200).json({
      success: true,
      message: 'Product removed from showcase'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update current exhibitor's own company profile
 * @route   PUT /api/v1/exhibitors/me
 * @access  Private (Exhibitor)
 */
const updateMyExhibitorProfile = async (req, res, next) => {
  try {
    const {
      companyName,
      companyLogo,
      bannerImage,
      description,
      industry,
      website,
      phone,
      address,
      socialLinks
    } = req.body;

    let exhibitor = await Exhibitor.findOne({ user: req.user.id });

    if (!exhibitor) {
      exhibitor = await Exhibitor.create({
        user: req.user.id,
        companyName: companyName || req.user.company || `${req.user.name}'s Company`,
        companyLogo,
        bannerImage,
        description: description || 'Exhibitor company profile',
        industry: industry || 'Technology',
        website: website || '',
        phone: phone || '',
        address: address || {},
        socialLinks: socialLinks || {}
      });

      return res.status(201).json({
        success: true,
        message: 'Exhibitor profile created successfully',
        data: exhibitor
      });
    }

    if (companyName !== undefined) exhibitor.companyName = companyName;
    if (companyLogo !== undefined) exhibitor.companyLogo = companyLogo;
    if (bannerImage !== undefined) exhibitor.bannerImage = bannerImage;
    if (description !== undefined) exhibitor.description = description;
    if (industry !== undefined) exhibitor.industry = industry;
    if (website !== undefined) exhibitor.website = website;
    if (phone !== undefined) exhibitor.phone = phone;
    if (address) exhibitor.address = { ...exhibitor.address.toObject(), ...address };
    if (socialLinks) exhibitor.socialLinks = { ...exhibitor.socialLinks.toObject(), ...socialLinks };

    await exhibitor.save();

    res.status(200).json({
      success: true,
      message: 'Exhibitor profile updated successfully',
      data: exhibitor
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current exhibitor's applications with status
 * @route   GET /api/v1/exhibitors/me/applications
 * @access  Private (Exhibitor)
 */
const getMyExhibitorApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ user: req.user.id })
      .populate('expo', 'title slug startDate endDate venue coverImage status')
      .populate('booth', 'boothNumber row col position size price status')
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
 * @desc    Get current exhibitor's assigned booth(s)
 * @route   GET /api/v1/exhibitors/me/booth
 * @access  Private (Exhibitor)
 */
const getMyExhibitorBooth = async (req, res, next) => {
  try {
    const exhibitor = await Exhibitor.findOne({ user: req.user.id });
    const filter = exhibitor
      ? { $or: [{ assignedExhibitor: exhibitor._id }, { assignedTo: req.user.id }] }
      : { assignedTo: req.user.id };

    const booths = await Booth.find(filter)
      .populate('expo', 'title slug startDate endDate venue status')
      .sort('-updatedAt');

    res.status(200).json({
      success: true,
      count: booths.length,
      data: booths.length === 1 ? booths[0] : booths,
      booths
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current exhibitor's staff list
 * @route   GET /api/v1/exhibitors/me/staff
 * @access  Private (Exhibitor)
 */
const getMyStaff = async (req, res, next) => {
  try {
    const exhibitor = await Exhibitor.findOne({ user: req.user.id });
    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'Exhibitor profile not found'
      });
    }

    res.status(200).json({
      success: true,
      count: exhibitor.staff.length,
      data: exhibitor.staff
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add staff member to exhibitor profile
 * @route   POST /api/v1/exhibitors/me/staff
 * @access  Private (Exhibitor)
 */
const addStaffMember = async (req, res, next) => {
  try {
    const { name, email, role, phone, avatar } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Staff name and email are required'
      });
    }

    const exhibitor = await Exhibitor.findOne({ user: req.user.id });
    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'Exhibitor profile not found'
      });
    }

    exhibitor.staff.push({
      name,
      email,
      role: role || 'Representative',
      phone: phone || '',
      avatar: avatar || ''
    });

    await exhibitor.save();

    res.status(201).json({
      success: true,
      message: 'Staff member added',
      data: exhibitor.staff[exhibitor.staff.length - 1]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove staff member from exhibitor profile
 * @route   DELETE /api/v1/exhibitors/me/staff/:staffId
 * @access  Private (Exhibitor)
 */
const removeStaffMember = async (req, res, next) => {
  try {
    const { staffId } = req.params;

    const exhibitor = await Exhibitor.findOne({ user: req.user.id });
    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'Exhibitor profile not found'
      });
    }

    const staffMember = exhibitor.staff.id(staffId);
    if (!staffMember) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      });
    }

    exhibitor.staff.pull(staffId);
    await exhibitor.save();

    res.status(200).json({
      success: true,
      message: 'Staff member removed'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getExhibitorProfile,
  getMyExhibitorProfile,
  updateMyExhibitorProfile,
  getMyExhibitorApplications,
  getMyExhibitorBooth,
  getMyStaff,
  addStaffMember,
  removeStaffMember,
  createExhibitorProfile,
  updateExhibitorProfile,
  getExhibitors,
  getExhibitorsByExpo,
  addProduct,
  updateProduct,
  removeProduct
};
