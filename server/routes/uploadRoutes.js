const express = require('express');
const router = express.Router();
const { uploadImage, uploadDocument } = require('../middleware/upload');
const { protect } = require('../middleware/auth');

/**
 * @desc    Upload avatar during registration (Public)
 * @route   POST /api/v1/uploads/avatar
 * @access  Public
 */
router.post('/avatar', uploadImage.single('avatar'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No avatar image uploaded'
    });
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  res.status(200).json({
    success: true,
    message: 'Avatar uploaded successfully',
    data: {
      url: fileUrl,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype
    }
  });
});

/**
 * @desc    Upload single image
 * @route   POST /api/v1/uploads/image
 * @access  Private
 */
router.post('/image', protect, uploadImage.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No image file uploaded'
    });
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  res.status(200).json({
    success: true,
    message: 'Image uploaded successfully',
    data: {
      url: fileUrl,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype
    }
  });
});

/**
 * @desc    Upload single document (PDF, DOC, DOCX)
 * @route   POST /api/v1/uploads/document
 * @access  Private
 */
router.post('/document', protect, uploadDocument.single('document'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No document file uploaded'
    });
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  res.status(200).json({
    success: true,
    message: 'Document uploaded successfully',
    data: {
      url: fileUrl,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype
    }
  });
});

module.exports = router;
