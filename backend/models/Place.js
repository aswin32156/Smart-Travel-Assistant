const mongoose = require('mongoose');

const PlaceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a place name'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please provide a description']
  },
  category: {
    type: String,
    enum: ['temple', 'beach', 'hill-station', 'historical', 'wildlife', 'adventure', 'city', 'lake', 'waterfall', 'museum', 'park', 'shopping', 'restaurant', 'religious', 'monument', 'landmark', 'market', 'spiritual', 'desert', 'nature', 'entertainment', 'cultural', 'wellness'],
    required: true
  },
  location: {
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    country: {
      type: String,
      default: 'India'
    },
    coordinates: {
      lat: Number,
      lng: Number
    },
    address: String
  },
  images: [String],
  rating: {
    average: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    count: {
      type: Number,
      default: 0
    }
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  pricing: {
    entryFee: {
      type: Number,
      default: 0
    },
    averageSpend: {
      type: Number,
      default: 0
    },
    budgetCategory: {
      type: String,
      enum: ['free', 'budget', 'moderate', 'expensive', 'luxury'],
      default: 'moderate'
    }
  },
  timings: {
    openTime: String,
    closeTime: String,
    openDays: {
      type: [String],
      default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    },
    bestTimeToVisit: String,
    bestMonths: [String]
  },
  features: {
    wheelchairAccessible: { type: Boolean, default: false },
    petFriendly: { type: Boolean, default: false },
    familyFriendly: { type: Boolean, default: true },
    parking: { type: Boolean, default: false },
    restrooms: { type: Boolean, default: false },
    foodAvailable: { type: Boolean, default: false }
  },
  popularity: {
    type: Number,
    default: 0
  },
  tags: [String],
  nearbyPlaces: [{
    place: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Place'
    },
    distance: Number
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for search
PlaceSchema.index({ name: 'text', description: 'text', 'location.city': 'text', tags: 'text' });

// Index for filtering
PlaceSchema.index({ category: 1, 'location.state': 1, 'rating.average': -1 });

module.exports = mongoose.model('Place', PlaceSchema);
