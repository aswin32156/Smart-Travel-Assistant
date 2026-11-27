const express = require('express');
const router = express.Router();
const Trip = require('../models/Trip');
const User = require('../models/User');
const { protect: auth } = require('../middleware/auth');
const crypto = require('crypto');

// Generate unique share code
const generateShareCode = () => {
  return crypto.randomBytes(4).toString('hex').toUpperCase();
};

// @route   POST /api/collaboration/:tripId/invite
// @desc    Generate invite link for trip collaboration
// @access  Private
router.post('/:tripId/invite', auth, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Check if user is owner or admin
    if (trip.user.toString() !== req.user.id) {
      const collaborator = trip.collaborators.find(c => c.user.toString() === req.user.id);
      if (!collaborator || collaborator.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to invite collaborators' });
      }
    }

    // Generate share code if not exists
    if (!trip.shareCode) {
      trip.shareCode = generateShareCode();
      await trip.save();
    }

    res.json({
      shareCode: trip.shareCode,
      inviteLink: `/join-trip/${trip.shareCode}`
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/collaboration/join/:shareCode
// @desc    Join a trip using share code
// @access  Private
router.post('/join/:shareCode', auth, async (req, res) => {
  try {
    const trip = await Trip.findOne({ shareCode: req.params.shareCode.toUpperCase() });

    if (!trip) {
      return res.status(404).json({ message: 'Invalid share code' });
    }

    // Check if user is already owner
    if (trip.user.toString() === req.user.id) {
      return res.status(400).json({ message: 'You are the owner of this trip' });
    }

    // Check if user is already a collaborator
    const existingCollaborator = trip.collaborators.find(
      c => c.user.toString() === req.user.id
    );

    if (existingCollaborator) {
      return res.status(400).json({ message: 'You are already a collaborator' });
    }

    // Add as viewer by default
    trip.collaborators.push({
      user: req.user.id,
      role: 'viewer',
      joinedAt: new Date()
    });

    await trip.save();

    const populatedTrip = await Trip.findById(trip._id)
      .populate('user', 'name email')
      .populate('collaborators.user', 'name email avatar');

    res.json(populatedTrip);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/collaboration/:tripId/role/:userId
// @desc    Update collaborator role
// @access  Private
router.put('/:tripId/role/:userId', auth, async (req, res) => {
  try {
    const { role } = req.body;
    const trip = await Trip.findById(req.params.tripId);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Only owner can change roles
    if (trip.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const collaborator = trip.collaborators.find(
      c => c.user.toString() === req.params.userId
    );

    if (!collaborator) {
      return res.status(404).json({ message: 'Collaborator not found' });
    }

    collaborator.role = role;
    await trip.save();

    res.json({ message: 'Role updated', collaborator });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/collaboration/:tripId/remove/:userId
// @desc    Remove collaborator from trip
// @access  Private
router.delete('/:tripId/remove/:userId', auth, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Owner can remove anyone, user can remove themselves
    if (trip.user.toString() !== req.user.id && req.params.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    trip.collaborators = trip.collaborators.filter(
      c => c.user.toString() !== req.params.userId
    );

    await trip.save();

    res.json({ message: 'Collaborator removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/collaboration/shared-trips
// @desc    Get trips shared with current user
// @access  Private
router.get('/shared-trips', auth, async (req, res) => {
  try {
    const trips = await Trip.find({
      'collaborators.user': req.user.id
    })
    .populate('user', 'name email avatar')
    .populate('collaborators.user', 'name email avatar')
    .sort({ updatedAt: -1 });

    res.json(trips);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/collaboration/:tripId/visibility
// @desc    Toggle trip public/private visibility
// @access  Private
router.put('/:tripId/visibility', auth, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    trip.isPublic = !trip.isPublic;
    await trip.save();

    res.json({ isPublic: trip.isPublic });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/collaboration/:tripId/regenerate-code
// @desc    Regenerate share code
// @access  Private
router.post('/:tripId/regenerate-code', auth, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    trip.shareCode = generateShareCode();
    await trip.save();

    res.json({
      shareCode: trip.shareCode,
      inviteLink: `/join-trip/${trip.shareCode}`
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
