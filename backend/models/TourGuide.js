const mongoose = require('mongoose');

const TourGuideSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Guide name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Invalid email']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required']
  },
  rating: {
    average: {
      type: Number,
      min: 0,
      max: 5,
      default: 4.5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  languages: {
    type: [String],
    default: ['English', 'Hindi']
  },
  specialization: {
    type: [String],
    enum: ['beach', 'hill-station', 'cultural', 'adventure', 'wildlife', 'historical', 'religious', 'wellness'],
    default: ['cultural']
  },
  yearsExperience: {
    type: Number,
    min: 0
  },
  availability: {
    destinations: [String],
    dateRanges: [{
      startDate: Date,
      endDate: Date,
      available: Boolean
    }]
  },
  dailyRate: {
    type: Number,
    required: true,
    min: 500
  },
  halfDayRate: {
    type: Number,
    required: true,
    min: 300
  },
  groupDiscounts: {
    groupOf4: { type: Number, default: 10 },
    groupOf8: { type: Number, default: 20 }
  },
  photo: String,
  bio: String,
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    createdAt: { type: Date, default: Date.now }
  }],
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'suspended'],
    default: 'pending'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('TourGuide', TourGuideSchema);
