const express = require('express');
const router = express.Router();
const { body, validationResult, param } = require('express-validator');
const TripTemplate = require('../models/TripTemplate');
const TourGuide = require('../models/TourGuide');
const GuideBooking = require('../models/GuideBooking');
const { protect } = require('../middleware/auth');

// ============ TRIP TEMPLATES ============

// GET all trip templates
// @route   GET /api/services/templates
// @access  Public
router.get('/templates', async (req, res) => {
  try {
    const templates = await TripTemplate.find({ isActive: true });
    
    if (!templates || templates.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
        message: 'No templates found'
      });
    }

    res.status(200).json({
      success: true,
      count: templates.length,
      data: templates
    });
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching trip templates',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
    });
  }
});

// GET single template by ID or name
// @route   GET /api/services/templates/:id
// @access  Public
router.get('/templates/:id', 
  param('id').notEmpty().trim(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const template = await TripTemplate.findOne({
        $or: [{ _id: req.params.id }, { name: req.params.id }],
        isActive: true
      });

      if (!template) {
        return res.status(404).json({
          success: false,
          message: 'Template not found'
        });
      }

      res.status(200).json({
        success: true,
        data: template
      });
    } catch (error) {
      console.error('Error fetching template:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching template',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
      });
    }
  }
);

// ============ TOUR GUIDES ============

// GET all available tour guides with filters
// @route   GET /api/services/guides
// @access  Public
router.get('/guides',
  [
    body('destination').optional().isString().trim(),
    body('specialization').optional().isString().trim(),
    body('language').optional().isString().trim(),
    body('minRating').optional().isFloat({ min: 0, max: 5 })
  ],
  async (req, res) => {
    try {
      const { destination, specialization, language, minRating = 0 } = req.query;
      
      const filter = {
        isActive: true,
        verificationStatus: 'verified',
        'rating.average': { $gte: minRating }
      };

      if (destination) {
        filter['availability.destinations'] = { $regex: destination, $options: 'i' };
      }

      if (specialization) {
        filter.specialization = { $in: [specialization] };
      }

      if (language) {
        filter.languages = { $in: [language] };
      }

      const guides = await TourGuide.find(filter)
        .select('-reviews')
        .limit(20)
        .sort({ 'rating.average': -1 });

      if (!guides || guides.length === 0) {
        return res.status(200).json({
          success: true,
          count: 0,
          data: [],
          message: 'No guides available matching your criteria'
        });
      }

      res.status(200).json({
        success: true,
        count: guides.length,
        data: guides
      });
    } catch (error) {
      console.error('Error fetching guides:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching tour guides',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
      });
    }
  }
);

// GET single guide with reviews
// @route   GET /api/services/guides/:id
// @access  Public
router.get('/guides/:id',
  param('id').isMongoId().withMessage('Invalid guide ID'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const guide = await TourGuide.findById(req.params.id)
        .populate('reviews.user', 'name photo');

      if (!guide) {
        return res.status(404).json({
          success: false,
          message: 'Guide not found'
        });
      }

      if (!guide.isActive || guide.verificationStatus === 'suspended') {
        return res.status(403).json({
          success: false,
          message: 'This guide is not available'
        });
      }

      res.status(200).json({
        success: true,
        data: guide
      });
    } catch (error) {
      console.error('Error fetching guide:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching guide details',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
      });
    }
  }
);

// ============ GUIDE BOOKINGS ============

// CREATE guide booking
// @route   POST /api/services/guides/book
// @access  Private
router.post('/guides/book',
  protect,
  [
    body('guideId').isMongoId().withMessage('Invalid guide ID'),
    body('destination').notEmpty().trim().withMessage('Destination is required'),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('endDate').isISO8601().withMessage('Valid end date is required'),
    body('numberOfPeople').isInt({ min: 1, max: 20 }).withMessage('Number of people must be 1-20'),
    body('guideType').isIn(['full-day', 'half-day', 'custom']).withMessage('Invalid guide type'),
    body('customHours').optional().isInt({ min: 1, max: 12 }).withMessage('Custom hours must be 1-12')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { guideId, destination, startDate, endDate, numberOfPeople, guideType, customHours, specialRequirements } = req.body;

      // Validate date logic
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (end <= start) {
        return res.status(400).json({
          success: false,
          message: 'End date must be after start date'
        });
      }

      // Check if guide exists and is available
      const guide = await TourGuide.findById(guideId);
      if (!guide) {
        return res.status(404).json({
          success: false,
          message: 'Guide not found'
        });
      }

      if (!guide.isActive || guide.verificationStatus === 'suspended') {
        return res.status(403).json({
          success: false,
          message: 'Guide is not available for booking'
        });
      }

      // Calculate cost
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
      let dailyRate = guide.dailyRate;

      // Apply group discounts
      if (numberOfPeople >= 8) {
        dailyRate = dailyRate * (1 - guide.groupDiscounts.groupOf8 / 100);
      } else if (numberOfPeople >= 4) {
        dailyRate = dailyRate * (1 - guide.groupDiscounts.groupOf4 / 100);
      }

      let totalCost = 0;
      if (guideType === 'full-day') {
        totalCost = dailyRate * days;
      } else if (guideType === 'half-day') {
        totalCost = (guide.halfDayRate * numberOfPeople) * days;
      } else if (guideType === 'custom' && customHours) {
        totalCost = (dailyRate / 8) * customHours * days;
      }

      // Create booking
      const booking = new GuideBooking({
        user: req.user.id,
        guide: guideId,
        destination,
        startDate: start,
        endDate: end,
        numberOfPeople,
        guideType,
        customHours,
        specialRequirements,
        totalCost
      });

      await booking.save();

      // Populate and return
      await booking.populate('guide', 'name email phone');

      res.status(201).json({
        success: true,
        message: 'Guide booking created. Please complete payment to confirm.',
        data: booking
      });
    } catch (error) {
      console.error('Error creating guide booking:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating booking',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
      });
    }
  }
);

// GET my guide bookings
// @route   GET /api/services/my-bookings
// @access  Private
router.get('/my-bookings', protect, async (req, res) => {
  try {
    const bookings = await GuideBooking.find({ user: req.user.id })
      .populate('guide', 'name phone rating photo specialization')
      .sort({ createdAt: -1 });

    if (!bookings || bookings.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
        message: 'No guide bookings found'
      });
    }

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching your bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
    });
  }
});

// CANCEL guide booking
// @route   PUT /api/services/guides/booking/:bookingId/cancel
// @access  Private
router.put('/guides/booking/:bookingId/cancel',
  protect,
  [
    param('bookingId').isMongoId().withMessage('Invalid booking ID'),
    body('reason').optional().trim()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const booking = await GuideBooking.findById(req.params.bookingId);

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found'
        });
      }

      if (booking.user.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to cancel this booking'
        });
      }

      if (booking.status === 'cancelled') {
        return res.status(400).json({
          success: false,
          message: 'Booking is already cancelled'
        });
      }

      if (booking.status === 'completed') {
        return res.status(400).json({
          success: false,
          message: 'Cannot cancel a completed booking'
        });
      }

      booking.status = 'cancelled';
      booking.cancellationReason = req.body.reason || 'No reason provided';
      booking.cancellationDate = new Date();

      await booking.save();

      res.status(200).json({
        success: true,
        message: 'Booking cancelled successfully',
        data: booking
      });
    } catch (error) {
      console.error('Error cancelling booking:', error);
      res.status(500).json({
        success: false,
        message: 'Error cancelling booking',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
      });
    }
  }
);

// SUBMIT review for guide
// @route   PUT /api/services/guides/:guideId/review
// @access  Private
router.put('/guides/:guideId/review',
  protect,
  [
    param('guideId').isMongoId().withMessage('Invalid guide ID'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5'),
    body('comment').optional().isLength({ min: 10, max: 500 }).withMessage('Comment must be 10-500 characters')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { rating, comment } = req.body;

      // Check if user already reviewed this guide
      const guide = await TourGuide.findById(req.params.guideId);
      if (!guide) {
        return res.status(404).json({
          success: false,
          message: 'Guide not found'
        });
      }

      const existingReview = guide.reviews.find(r => r.user.toString() === req.user.id);
      if (existingReview) {
        return res.status(400).json({
          success: false,
          message: 'You have already reviewed this guide'
        });
      }

      // Add review
      guide.reviews.push({
        user: req.user.id,
        rating,
        comment
      });

      // Recalculate average rating
      const totalRating = guide.reviews.reduce((sum, r) => sum + r.rating, 0);
      guide.rating.average = totalRating / guide.reviews.length;
      guide.rating.count = guide.reviews.length;

      await guide.save();

      res.status(200).json({
        success: true,
        message: 'Review submitted successfully',
        data: guide.rating
      });
    } catch (error) {
      console.error('Error submitting review:', error);
      res.status(500).json({
        success: false,
        message: 'Error submitting review',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
      });
    }
  }
);

module.exports = router;
