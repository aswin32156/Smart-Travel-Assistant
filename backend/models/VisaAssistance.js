const mongoose = require('mongoose');

const VisaAssistanceSchema = new mongoose.Schema({
  country: {
    type: String,
    required: [true, 'Country name is required'],
    enum: [
      'India', 'United States', 'United Kingdom', 'Canada', 'Australia',
      'Japan', 'Singapore', 'Thailand', 'France', 'Germany', 'Spain',
      'Italy', 'Netherlands', 'Switzerland', 'New Zealand', 'Malaysia',
      'Philippines', 'Vietnam', 'Indonesia', 'Maldives', 'Sri Lanka',
      'Nepal', 'Bhutan', 'Myanmar', 'Laos', 'Cambodia', 'Taiwan',
      'South Korea', 'China', 'Hong Kong', 'Macau', 'Bangladesh'
    ]
  },
  visaType: {
    type: String,
    required: [true, 'Visa type is required'],
    enum: ['tourist', 'business', 'student', 'work', 'resident', 'transit'],
    lowercase: true
  },
  processingTime: {
    min: { type: Number, required: true }, // in days
    max: { type: Number, required: true }
  },
  validity: {
    duration: Number, // in days/months
    unit: { type: String, enum: ['days', 'months', 'years'], default: 'months' }
  },
  stayDuration: {
    min: Number,
    max: Number,
    unit: { type: String, enum: ['days', 'months'], default: 'days' }
  },
  requirements: [
    {
      document: String,
      description: String,
      isRequired: { type: Boolean, default: true },
      notes: String
    }
  ],
  fees: {
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    category: String // e.g., "Standard", "Express", "Super Express"
  },
  applicationChannels: [
    {
      type: { type: String, enum: ['online', 'offline', 'vfs', 'embassy'] },
      name: String,
      url: String,
      locations: [String],
      processingTime: Number
    }
  ],
  restrictions: [String], // e.g., "Cannot work", "Cannot engage in business"
  commonDocuments: [String], // e.g., "Passport", "Flight booking", "Accommodation proof"
  tips: [String], // Pro tips for approval
  denialReasons: [String], // Common reasons for rejection
  appealProcess: {
    available: Boolean,
    timeFrame: String,
    fee: Number,
    description: String
  },
  onArrivalVisa: {
    available: Boolean,
    requirements: [String],
    fee: Number,
    processingTime: String
  },
  relatedServices: {
    airTicketBooking: Boolean,
    accommodationProof: Boolean,
    travelInsurance: Boolean,
    photographServices: Boolean,
    documentTranslation: Boolean
  },
  difficulty: {
    type: String,
    enum: ['easy', 'moderate', 'difficult'],
    default: 'moderate'
  },
  successRate: {
    type: Number,
    min: 0,
    max: 100,
    default: 95
  },
  lastUpdated: {
    type: Date,
    default: Date.now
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

// Index for common searches
VisaAssistanceSchema.index({ country: 1, visaType: 1 });
VisaAssistanceSchema.index({ country: 1 });
VisaAssistanceSchema.index({ visaType: 1 });

module.exports = mongoose.model('VisaAssistance', VisaAssistanceSchema);
