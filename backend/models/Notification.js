const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['trip_reminder', 'weather_alert', 'budget_warning', 'collaboration_invite', 
           'review_helpful', 'trip_shared', 'expense_added', 'system'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  data: {
    type: mongoose.Schema.Types.Mixed
  },
  read: {
    type: Boolean,
    default: false
  },
  actionUrl: {
    type: String
  }
}, { timestamps: true });

// Push subscription schema for web push notifications
const pushSubscriptionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  subscription: {
    endpoint: String,
    keys: {
      p256dh: String,
      auth: String
    }
  },
  device: {
    type: String,
    default: 'unknown'
  },
  active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

// Index for faster queries
notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, read: 1 });
pushSubscriptionSchema.index({ user: 1 });

const Notification = mongoose.model('Notification', notificationSchema);
const PushSubscription = mongoose.model('PushSubscription', pushSubscriptionSchema);

module.exports = { Notification, PushSubscription };
