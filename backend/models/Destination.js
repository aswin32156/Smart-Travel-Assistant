const mongoose = require('mongoose');

const DestinationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a destination name'],
    trim: true,
    unique: true
  },
  destinationType: {
    type: String,
    enum: ['Domestic', 'International'],
    required: true
  },
  country: {
    type: String,
    required: true
  },
  region: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  highlights: [String],
  category: {
    type: String,
    enum: ['Beach', 'Mountain', 'City', 'Wildlife', 'Religious', 'Adventure', 'Cultural', 'Heritage', 'Hill-Station', 'Desert', 'Lake', 'Waterfall', 'Spiritual', 'Nature', 'Historical'],
    required: true
  },
  popularActivities: [String],
  bestTimeToVisit: {
    months: [String],
    climate: String,
    reason: String
  },
  idealDuration: {
    min: Number,
    max: Number,
    unit: {
      type: String,
      enum: ['days', 'weeks'],
      default: 'days'
    }
  },
  estimatedBudget: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'INR'
    }
  },
  accessibility: {
    byAir: Boolean,
    byTrain: Boolean,
    byRoad: Boolean,
    nearestAirport: String,
    distanceFromMetro: String
  },
  accommodation: {
    type: [String],
    description: String
  },
  cuisine: [String],
  culturalInfo: {
    language: [String],
    religion: [String],
    festivals: [String]
  },
  visaRequirement: {
    visaNeeded: Boolean,
    visaType: String,
    processingTime: String
  },
  imageUrl: String,
  images: [String],
  rating: {
    average: {
      type: Number,
      min: 0,
      max: 5,
      default: 4.5
    },
    reviews: {
      type: Number,
      default: 0
    }
  },
  travelTips: [String],
  whyVisit: [String],
  bestFor: [String],
  closestDestinations: [String],
  suitableForTemplates: [String], // References to TripTemplate names
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
DestinationSchema.index({ destinationType: 1 });
DestinationSchema.index({ country: 1 });
DestinationSchema.index({ category: 1 });
DestinationSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Destination', DestinationSchema);
