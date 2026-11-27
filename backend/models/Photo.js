const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  trip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip'
  },
  place: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Place'
  },
  url: {
    type: String,
    required: true
  },
  thumbnail: {
    type: String
  },
  caption: {
    type: String,
    maxlength: 500
  },
  location: {
    name: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  takenAt: {
    type: Date,
    default: Date.now
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isPublic: {
    type: Boolean,
    default: true
  },
  tags: [String]
}, { timestamps: true });

// Indexes
photoSchema.index({ user: 1, createdAt: -1 });
photoSchema.index({ trip: 1 });
photoSchema.index({ place: 1 });
photoSchema.index({ tags: 1 });

module.exports = mongoose.model('Photo', photoSchema);
