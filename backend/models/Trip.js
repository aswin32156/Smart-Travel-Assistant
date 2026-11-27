const mongoose = require('mongoose');

const DayPlanSchema = new mongoose.Schema({
  day: {
    type: Number,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  activities: [{
    time: String,
    activity: String,
    place: String,
    description: String,
    estimatedCost: Number,
    duration: String,
    tips: String
  }],
  meals: [{
    type: {
      type: String,
      enum: ['breakfast', 'lunch', 'dinner', 'snacks']
    },
    suggestion: String,
    estimatedCost: Number
  }],
  transportation: [{
    from: String,
    to: String,
    mode: String,
    estimatedCost: Number,
    duration: String
  }],
  accommodation: {
    name: { type: String },
    type: { type: String },
    estimatedCost: { type: Number },
    address: { type: String }
  },
  totalDayCost: {
    type: Number,
    default: 0
  }
});

const TripSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Collaboration - shared trip planning
  collaborators: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['viewer', 'editor', 'admin'],
      default: 'viewer'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  shareCode: {
    type: String,
    unique: true,
    sparse: true
  },
  title: {
    type: String,
    required: [true, 'Please provide a trip title'],
    trim: true
  },
  destination: {
    name: {
      type: String,
      required: [true, 'Please provide a destination']
    },
    state: String,
    country: {
      type: String,
      default: 'India'
    },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  startDate: {
    type: Date,
    required: [true, 'Please provide a start date']
  },
  endDate: {
    type: Date,
    required: [true, 'Please provide an end date']
  },
  budget: {
    total: {
      type: Number,
      required: [true, 'Please provide a budget']
    },
    spent: {
      type: Number,
      default: 0
    },
    remaining: {
      type: Number
    },
    currency: {
      type: String,
      default: 'INR'
    }
  },
  numberOfPeople: {
    type: Number,
    default: 1,
    min: 1
  },
  tripType: {
    type: String,
    enum: ['solo', 'couple', 'family', 'friends', 'business'],
    default: 'solo'
  },
  status: {
    type: String,
    enum: ['planning', 'upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'planning'
  },
  dayPlans: [DayPlanSchema],
  estimatedCosts: {
    transportation: { type: Number, default: 0 },
    accommodation: { type: Number, default: 0 },
    food: { type: Number, default: 0 },
    activities: { type: Number, default: 0 },
    miscellaneous: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  travelMode: {
    type: String,
    enum: ['flight', 'train', 'bus', 'car', 'bike', 'mixed'],
    default: 'mixed'
  },
  notes: [{
    title: String,
    content: String,
    createdAt: { type: Date, default: Date.now }
  }],
  savedOffline: {
    type: Boolean,
    default: false
  },
  offlineData: {
    maps: [String],
    emergencyNumbers: [{
      service: String,
      number: String
    }]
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

// Calculate remaining budget before saving
TripSchema.pre('save', function(next) {
  this.budget.remaining = this.budget.total - this.budget.spent;
  this.updatedAt = Date.now();
  next();
});

// Virtual for trip duration
TripSchema.virtual('duration').get(function() {
  const diffTime = Math.abs(this.endDate - this.startDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays + 1;
});

TripSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Trip', TripSchema);
