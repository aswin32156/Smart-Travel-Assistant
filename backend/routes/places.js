const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Place = require('../models/Place');
const { protect } = require('../middleware/auth');

// @route   GET /api/places
// @desc    Get all places with filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      category, 
      state, 
      city, 
      budget, 
      rating, 
      search,
      page = 1,
      limit = 10,
      sort = 'popularity'
    } = req.query;

    const query = { isActive: true };

    // Apply filters
    if (category) {
      query.category = category;
    }
    if (state) {
      query['location.state'] = new RegExp(state, 'i');
    }
    if (city) {
      query['location.city'] = new RegExp(city, 'i');
    }
    if (budget) {
      query['pricing.budgetCategory'] = budget;
    }
    if (rating) {
      query['rating.average'] = { $gte: parseFloat(rating) };
    }
    if (search) {
      query.$text = { $search: search };
    }

    // Sort options
    let sortOption = {};
    switch (sort) {
      case 'rating':
        sortOption = { 'rating.average': -1 };
        break;
      case 'price-low':
        sortOption = { 'pricing.averageSpend': 1 };
        break;
      case 'price-high':
        sortOption = { 'pricing.averageSpend': -1 };
        break;
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      default:
        sortOption = { popularity: -1 };
    }

    const skip = (page - 1) * limit;

    const places = await Place.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Place.countDocuments(query);

    res.json({
      success: true,
      count: places.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      places
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/places/recommendations
// @desc    Get personalized recommendations based on user preferences
// @access  Private
router.get('/recommendations', protect, async (req, res) => {
  try {
    const { budget, location, categories, limit = 10 } = req.query;
    const userPreferences = req.user.preferences;

    const query = { isActive: true };

    // Budget filtering based on user preference or query param
    const budgetPref = budget || userPreferences.budget;
    if (budgetPref === 'budget') {
      query['pricing.budgetCategory'] = { $in: ['free', 'budget'] };
    } else if (budgetPref === 'moderate') {
      query['pricing.budgetCategory'] = { $in: ['free', 'budget', 'moderate'] };
    }
    // luxury includes all

    // Category filtering based on travel style
    if (categories) {
      query.category = { $in: categories.split(',') };
    } else if (userPreferences.travelStyle && userPreferences.travelStyle.length > 0) {
      // Map travel styles to place categories
      const categoryMap = {
        'adventure': ['adventure', 'wildlife', 'waterfall'],
        'relaxation': ['beach', 'lake', 'park'],
        'cultural': ['temple', 'historical', 'museum'],
        'nature': ['hill-station', 'wildlife', 'waterfall', 'lake'],
        'beach': ['beach'],
        'mountains': ['hill-station'],
        'city': ['city', 'shopping', 'restaurant']
      };
      
      const preferredCategories = [];
      userPreferences.travelStyle.forEach(style => {
        if (categoryMap[style]) {
          preferredCategories.push(...categoryMap[style]);
        }
      });
      
      if (preferredCategories.length > 0) {
        query.category = { $in: [...new Set(preferredCategories)] };
      }
    }

    // Location filtering
    if (location) {
      query.$or = [
        { 'location.city': new RegExp(location, 'i') },
        { 'location.state': new RegExp(location, 'i') }
      ];
    }

    const places = await Place.find(query)
      .sort({ 'rating.average': -1, popularity: -1 })
      .limit(parseInt(limit));

    // Add recommendation score
    const scoredPlaces = places.map(place => {
      let score = 0;
      
      // Rating score (0-50 points)
      score += (place.rating.average || 0) * 10;
      
      // Popularity score (0-30 points)
      score += Math.min(place.popularity || 0, 30);
      
      // Budget match score (0-20 points)
      if (budgetPref === 'budget' && ['free', 'budget'].includes(place.pricing.budgetCategory)) {
        score += 20;
      } else if (budgetPref === 'moderate' && ['free', 'budget', 'moderate'].includes(place.pricing.budgetCategory)) {
        score += 15;
      } else if (budgetPref === 'luxury') {
        score += 10;
      }

      return {
        ...place.toObject(),
        recommendationScore: Math.round(score)
      };
    });

    // Sort by recommendation score
    scoredPlaces.sort((a, b) => b.recommendationScore - a.recommendationScore);

    res.json({
      success: true,
      count: scoredPlaces.length,
      recommendations: scoredPlaces
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/places/popular
// @desc    Get popular places
// @access  Public
router.get('/popular', async (req, res) => {
  try {
    const { limit = 10, category } = req.query;
    const query = { isActive: true };
    
    if (category) {
      query.category = category;
    }

    const places = await Place.find(query)
      .sort({ popularity: -1, 'rating.average': -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: places.length,
      places
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/places/categories
// @desc    Get all categories with counts
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = await Place.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      categories: categories.map(c => ({
        name: c._id,
        count: c.count
      }))
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/places/:id
// @desc    Get single place
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const place = await Place.findById(req.params.id)
      .populate('nearbyPlaces.place', 'name category location.city rating');

    if (!place) {
      return res.status(404).json({
        success: false,
        message: 'Place not found'
      });
    }

    // Increment popularity
    place.popularity += 1;
    await place.save();

    res.json({
      success: true,
      place
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/places/:id/review
// @desc    Add review to place
// @access  Private
router.post('/:id/review', protect, [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').notEmpty().withMessage('Comment is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const place = await Place.findById(req.params.id);

    if (!place) {
      return res.status(404).json({
        success: false,
        message: 'Place not found'
      });
    }

    // Check if user already reviewed
    const existingReview = place.reviews.find(
      r => r.user.toString() === req.user.id
    );

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this place'
      });
    }

    const { rating, comment } = req.body;

    place.reviews.push({
      user: req.user.id,
      rating,
      comment
    });

    // Update average rating
    const totalRating = place.reviews.reduce((sum, r) => sum + r.rating, 0);
    place.rating.average = (totalRating / place.reviews.length).toFixed(1);
    place.rating.count = place.reviews.length;

    await place.save();

    res.json({
      success: true,
      message: 'Review added successfully',
      rating: place.rating
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/places
// @desc    Create a new place (Admin)
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const place = await Place.create(req.body);
    
    res.status(201).json({
      success: true,
      place
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/places/search/:query
// @desc    Search places by text
// @access  Public
router.get('/search/:query', async (req, res) => {
  try {
    const places = await Place.find(
      { $text: { $search: req.params.query }, isActive: true },
      { score: { $meta: 'textScore' } }
    )
      .sort({ score: { $meta: 'textScore' } })
      .limit(20);

    res.json({
      success: true,
      count: places.length,
      places
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
