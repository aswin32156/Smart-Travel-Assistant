const mongoose = require('mongoose');

const GuideBookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  guide: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TourGuide',
    required: true
  },
  trip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip'
  },
  destination: {
    type: String,
    required: [true, 'Destination is required']
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required']
  },
  numberOfPeople: {
    type: Number,
    required: true,
    min: 1,
    max: 20
  },
  guideType: {
    type: String,
    enum: ['full-day', 'half-day', 'custom'],
    default: 'full-day',
    required: true
  },
  customHours: {
    type: Number,
    min: 1,
    max: 12
  },
  specialRequirements: String,
  totalCost: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'partial', 'paid'],
    default: 'unpaid'
  },
  paymentAmount: {
    type: Number,
    default: 0
  },
  paymentDate: Date,
  feedback: {
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    submittedAt: Date
  },
  cancellationReason: String,
  cancellationDate: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Validate endDate is after startDate
GuideBookingSchema.pre('save', function(next) {
  if (this.endDate <= this.startDate) {
    next(new Error('End date must be after start date'));
  } else {
    next();
  }
});

module.exports = mongoose.model('GuideBooking', GuideBookingSchema);
