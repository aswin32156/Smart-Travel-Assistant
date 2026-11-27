const express = require('express');
const router = express.Router();
const Photo = require('../models/Photo');
const { protect: auth } = require('../middleware/auth');

// @route   GET /api/photos/trip/:tripId
// @desc    Get all photos for a trip
// @access  Private
router.get('/trip/:tripId', auth, async (req, res) => {
  try {
    const photos = await Photo.find({ 
      trip: req.params.tripId,
      $or: [{ user: req.user.id }, { isPublic: true }]
    })
    .populate('user', 'name avatar')
    .sort({ takenAt: -1 });

    res.json(photos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/photos/user
// @desc    Get all photos by current user
// @access  Private
router.get('/user', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    const photos = await Photo.find({ user: req.user.id })
      .populate('trip', 'title destination')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Photo.countDocuments({ user: req.user.id });

    res.json({
      photos,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/photos/explore
// @desc    Get public photos for explore feed
// @access  Public
router.get('/explore', async (req, res) => {
  try {
    const { page = 1, limit = 20, tag } = req.query;
    
    const query = { isPublic: true };
    if (tag) {
      query.tags = tag;
    }

    const photos = await Photo.find(query)
      .populate('user', 'name avatar')
      .populate('place', 'name city')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Photo.countDocuments(query);

    res.json({
      photos,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/photos
// @desc    Upload a new photo
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { url, thumbnail, caption, tripId, placeId, location, takenAt, tags, isPublic } = req.body;

    const photo = new Photo({
      user: req.user.id,
      url,
      thumbnail: thumbnail || url,
      caption,
      trip: tripId,
      place: placeId,
      location,
      takenAt: takenAt || Date.now(),
      tags: tags || [],
      isPublic: isPublic !== undefined ? isPublic : true
    });

    await photo.save();

    const populatedPhoto = await Photo.findById(photo._id)
      .populate('user', 'name avatar')
      .populate('trip', 'title')
      .populate('place', 'name');

    res.status(201).json(populatedPhoto);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/photos/:id
// @desc    Update a photo
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.id);

    if (!photo) {
      return res.status(404).json({ message: 'Photo not found' });
    }

    if (photo.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { caption, tags, isPublic, location } = req.body;

    if (caption !== undefined) photo.caption = caption;
    if (tags !== undefined) photo.tags = tags;
    if (isPublic !== undefined) photo.isPublic = isPublic;
    if (location !== undefined) photo.location = location;

    await photo.save();

    res.json(photo);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/photos/:id
// @desc    Delete a photo
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.id);

    if (!photo) {
      return res.status(404).json({ message: 'Photo not found' });
    }

    if (photo.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await photo.deleteOne();

    res.json({ message: 'Photo removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/photos/:id/like
// @desc    Like/unlike a photo
// @access  Private
router.post('/:id/like', auth, async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.id);

    if (!photo) {
      return res.status(404).json({ message: 'Photo not found' });
    }

    const likeIndex = photo.likes.indexOf(req.user.id);

    if (likeIndex > -1) {
      photo.likes.splice(likeIndex, 1);
    } else {
      photo.likes.push(req.user.id);
    }

    await photo.save();

    res.json({ likesCount: photo.likes.length, isLiked: likeIndex === -1 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/photos/tags
// @desc    Get popular photo tags
// @access  Public
router.get('/tags/popular', async (req, res) => {
  try {
    const tags = await Photo.aggregate([
      { $match: { isPublic: true } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 }
    ]);

    res.json(tags.map(t => ({ tag: t._id, count: t.count })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
