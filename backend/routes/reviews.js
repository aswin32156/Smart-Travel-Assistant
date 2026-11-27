const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Place = require('../models/Place');
const { protect: auth } = require('../middleware/auth');

// @route   GET /api/reviews/place/:placeId
// @desc    Get all reviews for a place
// @access  Public
router.get('/place/:placeId', async (req, res) => {
  try {
    const { sort = 'recent', page = 1, limit = 10 } = req.query;
    
    let sortOption = {};
    switch (sort) {
      case 'recent':
        sortOption = { createdAt: -1 };
        break;
      case 'helpful':
        sortOption = { helpful: -1 };
        break;
      case 'highest':
        sortOption = { rating: -1 };
        break;
      case 'lowest':
        sortOption = { rating: 1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const reviews = await Review.find({ place: req.params.placeId })
      .populate('user', 'name avatar')
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Review.countDocuments({ place: req.params.placeId });
    
    // Calculate rating stats
    const stats = await Review.aggregate([
      { $match: { place: require('mongoose').Types.ObjectId(req.params.placeId) } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
          rating5: { $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] } },
          rating4: { $sum: { $cond: [{ $eq: ['$rating', 4] }, 1, 0] } },
          rating3: { $sum: { $cond: [{ $eq: ['$rating', 3] }, 1, 0] } },
          rating2: { $sum: { $cond: [{ $eq: ['$rating', 2] }, 1, 0] } },
          rating1: { $sum: { $cond: [{ $eq: ['$rating', 1] }, 1, 0] } }
        }
      }
    ]);

    res.json({
      reviews,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      stats: stats[0] || { averageRating: 0, totalReviews: 0 }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/reviews
// @desc    Create a new review
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { placeId, rating, title, comment, photos, visitDate } = req.body;

    // Check if user already reviewed this place
    const existingReview = await Review.findOne({
      user: req.user.id,
      place: placeId
    });

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this place' });
    }

    const review = new Review({
      user: req.user.id,
      place: placeId,
      rating,
      title,
      comment,
      photos: photos || [],
      visitDate
    });

    await review.save();

    // Update place's average rating
    const stats = await Review.aggregate([
      { $match: { place: require('mongoose').Types.ObjectId(placeId) } },
      { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);

    if (stats.length > 0) {
      await Place.findByIdAndUpdate(placeId, {
        rating: Math.round(stats[0].avgRating * 10) / 10,
        reviewCount: stats[0].count
      });
    }

    const populatedReview = await Review.findById(review._id)
      .populate('user', 'name avatar');

    res.status(201).json(populatedReview);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/reviews/:id
// @desc    Update a review
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    if (review.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { rating, title, comment, photos } = req.body;

    review.rating = rating || review.rating;
    review.title = title || review.title;
    review.comment = comment || review.comment;
    if (photos) review.photos = photos;

    await review.save();

    const populatedReview = await Review.findById(review._id)
      .populate('user', 'name avatar');

    res.json(populatedReview);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/reviews/:id
// @desc    Delete a review
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    if (review.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const placeId = review.place;
    await review.deleteOne();

    // Update place's average rating
    const stats = await Review.aggregate([
      { $match: { place: require('mongoose').Types.ObjectId(placeId) } },
      { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);

    if (stats.length > 0) {
      await Place.findByIdAndUpdate(placeId, {
        rating: Math.round(stats[0].avgRating * 10) / 10,
        reviewCount: stats[0].count
      });
    } else {
      await Place.findByIdAndUpdate(placeId, {
        rating: 0,
        reviewCount: 0
      });
    }

    res.json({ message: 'Review removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/reviews/:id/helpful
// @desc    Mark a review as helpful
// @access  Private
router.post('/:id/helpful', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const helpfulIndex = review.helpful.indexOf(req.user.id);

    if (helpfulIndex > -1) {
      review.helpful.splice(helpfulIndex, 1);
    } else {
      review.helpful.push(req.user.id);
    }

    await review.save();

    res.json({ helpfulCount: review.helpful.length, isHelpful: helpfulIndex === -1 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/reviews/user/:userId
// @desc    Get all reviews by a user
// @access  Public
router.get('/user/:userId', async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.params.userId })
      .populate('place', 'name city images')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
