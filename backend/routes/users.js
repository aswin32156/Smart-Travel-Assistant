const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Trip = require('../models/Trip');
const { protect } = require('../middleware/auth');

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone, avatar } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (avatar) updateData.avatar = avatar;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/users/preferences
// @desc    Update travel preferences
// @access  Private
router.put('/preferences', protect, async (req, res) => {
  try {
    const { budget, travelStyle, foodPreference, accommodationType } = req.body;
    
    const preferences = {};
    if (budget) preferences['preferences.budget'] = budget;
    if (travelStyle) preferences['preferences.travelStyle'] = travelStyle;
    if (foodPreference) preferences['preferences.foodPreference'] = foodPreference;
    if (accommodationType) preferences['preferences.accommodationType'] = accommodationType;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      preferences,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      preferences: user.preferences
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/users/favorites/:placeId
// @desc    Add place to favorites
// @access  Private
router.post('/favorites/:placeId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (user.favoritePlaces.includes(req.params.placeId)) {
      return res.status(400).json({
        success: false,
        message: 'Place already in favorites'
      });
    }

    user.favoritePlaces.push(req.params.placeId);
    await user.save();

    res.json({
      success: true,
      message: 'Place added to favorites',
      favoritePlaces: user.favoritePlaces
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   DELETE /api/users/favorites/:placeId
// @desc    Remove place from favorites
// @access  Private
router.delete('/favorites/:placeId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    user.favoritePlaces = user.favoritePlaces.filter(
      place => place.toString() !== req.params.placeId
    );
    await user.save();

    res.json({
      success: true,
      message: 'Place removed from favorites',
      favoritePlaces: user.favoritePlaces
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/users/favorites
// @desc    Get user's favorite places
// @access  Private
router.get('/favorites', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('favoritePlaces');
    
    res.json({
      success: true,
      favoritePlaces: user.favoritePlaces
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/users/emergency-contacts
// @desc    Update emergency contacts
// @access  Private
router.put('/emergency-contacts', protect, async (req, res) => {
  try {
    const { emergencyContacts } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { emergencyContacts },
      { new: true }
    );

    res.json({
      success: true,
      emergencyContacts: user.emergencyContacts
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/users/trip-history
// @desc    Get user's trip history
// @access  Private
router.get('/trip-history', protect, async (req, res) => {
  try {
    const trips = await Trip.find({ 
      user: req.user.id,
      status: 'completed'
    }).sort({ endDate: -1 });

    res.json({
      success: true,
      count: trips.length,
      trips
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/users/dashboard
// @desc    Get dashboard data
// @access  Private
router.get('/dashboard', protect, async (req, res) => {
  try {
    const now = new Date();
    
    // Get upcoming trips
    const upcomingTrips = await Trip.find({
      user: req.user.id,
      startDate: { $gt: now },
      status: { $in: ['planning', 'upcoming'] }
    }).sort({ startDate: 1 }).limit(5);

    // Get ongoing trip
    const ongoingTrip = await Trip.findOne({
      user: req.user.id,
      startDate: { $lte: now },
      endDate: { $gte: now },
      status: 'ongoing'
    });

    // Get recent completed trips
    const recentTrips = await Trip.find({
      user: req.user.id,
      status: 'completed'
    }).sort({ endDate: -1 }).limit(3);

    // Get total stats
    const totalTrips = await Trip.countDocuments({ user: req.user.id });
    const completedTrips = await Trip.countDocuments({ 
      user: req.user.id, 
      status: 'completed' 
    });

    // Get total spending from completed trips
    const spendingStats = await Trip.aggregate([
      { $match: { user: req.user._id, status: 'completed' } },
      { $group: { _id: null, totalSpent: { $sum: '$budget.spent' } } }
    ]);

    res.json({
      success: true,
      dashboard: {
        upcomingTrips,
        ongoingTrip,
        recentTrips,
        stats: {
          totalTrips,
          completedTrips,
          totalSpent: spendingStats[0]?.totalSpent || 0
        }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
