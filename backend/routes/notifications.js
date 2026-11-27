const express = require('express');
const router = express.Router();
const { Notification, PushSubscription } = require('../models/Notification');
const { protect: auth } = require('../middleware/auth');

// @route   GET /api/notifications
// @desc    Get user's notifications
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, unreadOnly = false } = req.query;
    
    const query = { user: req.user.id };
    if (unreadOnly === 'true') {
      query.read = false;
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({ user: req.user.id, read: false });

    res.json({
      notifications,
      total,
      unreadCount,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', auth, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json(notification);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/notifications/read-all
// @desc    Mark all notifications as read
// @access  Private
router.put('/read-all', auth, async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user.id, read: false },
      { read: true }
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/notifications/:id
// @desc    Delete a notification
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json({ message: 'Notification removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/notifications
// @desc    Clear all notifications
// @access  Private
router.delete('/', auth, async (req, res) => {
  try {
    await Notification.deleteMany({ user: req.user.id });
    res.json({ message: 'All notifications cleared' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/notifications/subscribe
// @desc    Subscribe to push notifications
// @access  Private
router.post('/subscribe', auth, async (req, res) => {
  try {
    const { subscription, device } = req.body;

    // Check if subscription already exists
    const existing = await PushSubscription.findOne({
      user: req.user.id,
      'subscription.endpoint': subscription.endpoint
    });

    if (existing) {
      existing.active = true;
      await existing.save();
      return res.json({ message: 'Subscription updated' });
    }

    const pushSub = new PushSubscription({
      user: req.user.id,
      subscription,
      device: device || 'unknown'
    });

    await pushSub.save();

    res.status(201).json({ message: 'Subscribed to push notifications' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/notifications/unsubscribe
// @desc    Unsubscribe from push notifications
// @access  Private
router.post('/unsubscribe', auth, async (req, res) => {
  try {
    const { endpoint } = req.body;

    await PushSubscription.findOneAndUpdate(
      { user: req.user.id, 'subscription.endpoint': endpoint },
      { active: false }
    );

    res.json({ message: 'Unsubscribed from push notifications' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to create and send notification
const createNotification = async (userId, type, title, message, data = {}, actionUrl = '') => {
  try {
    const notification = new Notification({
      user: userId,
      type,
      title,
      message,
      data,
      actionUrl
    });

    await notification.save();

    // Send push notification if user has subscriptions
    const subscriptions = await PushSubscription.find({ user: userId, active: true });
    
    // For actual push notifications, you would use web-push library here
    // This is a placeholder for the push notification logic

    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    return null;
  }
};

// Export both router and helper function
module.exports = router;
module.exports.createNotification = createNotification;
