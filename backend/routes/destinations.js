const express = require('express');
const router = express.Router();
const { query, validationResult } = require('express-validator');
const Destination = require('../models/Destination');

/**
 * GET /api/destinations
 * Get all destinations with optional filtering
 */
router.get('/', [
  query('type').optional().isIn(['Domestic', 'International']),
  query('category').optional(),
  query('country').optional(),
  query('sortBy').optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    let filter = { isActive: true };

    if (req.query.type) {
      filter.destinationType = req.query.type;
    }

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.country) {
      filter.country = new RegExp(req.query.country, 'i');
    }

    let query = Destination.find(filter);

    if (req.query.sortBy === 'rating') {
      query = query.sort({ 'rating.average': -1 });
    } else if (req.query.sortBy === 'budget') {
      query = query.sort({ 'estimatedBudget.min': 1 });
    } else {
      query = query.sort({ createdAt: -1 });
    }

    const destinations = await query;

    res.status(200).json({
      success: true,
      count: destinations.length,
      data: destinations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching destinations',
      error: error.message
    });
  }
});

/**
 * GET /api/destinations/domestic
 * Get all domestic destinations
 */
router.get('/domestic', async (req, res) => {
  try {
    const destinations = await Destination.find({
      destinationType: 'Domestic',
      isActive: true
    }).sort({ 'rating.average': -1 });

    res.status(200).json({
      success: true,
      type: 'Domestic',
      count: destinations.length,
      data: destinations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching domestic destinations',
      error: error.message
    });
  }
});

/**
 * GET /api/destinations/international
 * Get all international destinations
 */
router.get('/international', async (req, res) => {
  try {
    const destinations = await Destination.find({
      destinationType: 'International',
      isActive: true
    }).sort({ 'rating.average': -1 });

    res.status(200).json({
      success: true,
      type: 'International',
      count: destinations.length,
      data: destinations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching international destinations',
      error: error.message
    });
  }
});

/**
 * GET /api/destinations/by-category/:category
 * Get destinations by category
 */
router.get('/by-category/:category', async (req, res) => {
  try {
    const destinations = await Destination.find({
      category: req.params.category,
      isActive: true
    }).sort({ 'rating.average': -1 });

    res.status(200).json({
      success: true,
      category: req.params.category,
      count: destinations.length,
      data: destinations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching destinations by category',
      error: error.message
    });
  }
});

/**
 * GET /api/destinations/by-country/:country
 * Get destinations by country
 */
router.get('/by-country/:country', async (req, res) => {
  try {
    const destinations = await Destination.find({
      country: new RegExp(req.params.country, 'i'),
      isActive: true
    }).sort({ 'rating.average': -1 });

    res.status(200).json({
      success: true,
      country: req.params.country,
      count: destinations.length,
      data: destinations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching destinations by country',
      error: error.message
    });
  }
});

/**
 * GET /api/destinations/search
 * Search destinations by name or description
 */
router.get('/search/:query', async (req, res) => {
  try {
    const destinations = await Destination.find(
      { $text: { $search: req.params.query } },
      { score: { $meta: 'textScore' } }
    ).sort({ score: { $meta: 'textScore' } }).limit(10);

    res.status(200).json({
      success: true,
      query: req.params.query,
      count: destinations.length,
      data: destinations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching destinations',
      error: error.message
    });
  }
});

/**
 * GET /api/destinations/categories
 * Get all unique categories
 */
router.get('/categories', async (req, res) => {
  try {
    const categories = await Destination.distinct('category', { isActive: true });

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching categories',
      error: error.message
    });
  }
});

/**
 * GET /api/destinations/name/:name
 * Get destination by name with minimum budget info
 */
router.get('/name/:name', async (req, res) => {
  try {
    const destination = await Destination.findOne({
      name: new RegExp(`^${req.params.name}$`, 'i'),
      isActive: true
    });

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: 'Destination not found'
      });
    }

    res.status(200).json({
      success: true,
      destination: {
        _id: destination._id,
        name: destination.name,
        estimatedBudget: destination.estimatedBudget,
        description: destination.description,
        category: destination.category,
        imageUrl: destination.imageUrl
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching destination',
      error: error.message
    });
  }
});

/**
 * GET /api/destinations/:id
 * Get single destination by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const destination = await Destination.findById(req.params.id);

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: 'Destination not found'
      });
    }

    res.status(200).json({
      success: true,
      data: destination
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching destination',
      error: error.message
    });
  }
});

module.exports = router;
