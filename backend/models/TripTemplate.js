const mongoose = require('mongoose');

const TripTemplateSchema = new mongoose.Schema({
  name: {
    type: String,
    enum: ['honeymoon', 'family', 'corporate', 'group', 'adventure', 'budget-backpacker'],
    required: true,
    unique: true
  },
  displayName: String,
  description: String,
  icon: String,
  features: [String],
  idealDuration: {
    min: { type: Number, default: 0 },
    max: { type: Number, default: 0 }
  },
  averageBudget: {
    min: Number,
    max: Number
  },
  recommendedActivities: [String],
  accommodationType: String,
  specialServices: {
    guideBooking: { type: Boolean, default: false },
    flightBooking: { type: Boolean, default: true },
    hotelReservation: { type: Boolean, default: true },
    transportationArrangement: { type: Boolean, default: false },
    mealArrangement: { type: Boolean, default: false }
  },
  suitableDestinations: [String],
  bestMonth: [String],
  color: String,
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('TripTemplate', TripTemplateSchema);
