const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Expense = require('../models/Expense');
const Trip = require('../models/Trip');
const { protect } = require('../middleware/auth');

// @route   POST /api/expenses
// @desc    Add new expense
// @access  Private
router.post('/', protect, [
  body('tripId').notEmpty().withMessage('Trip ID is required'),
  body('title').notEmpty().withMessage('Title is required'),
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('category').isIn(['food', 'transportation', 'accommodation', 'activities', 'shopping', 'miscellaneous'])
    .withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { tripId, title, amount, category, subcategory, paymentMethod, date, notes, location } = req.body;

    // Verify trip belongs to user
    const trip = await Trip.findOne({ _id: tripId, user: req.user.id });
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    const expense = await Expense.create({
      user: req.user.id,
      trip: tripId,
      title,
      amount,
      category,
      subcategory,
      paymentMethod,
      date: date || Date.now(),
      notes,
      location
    });

    // Update trip's spent budget
    const totalSpent = await Expense.aggregate([
      { $match: { trip: trip._id } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    trip.budget.spent = totalSpent[0]?.total || 0;
    trip.budget.remaining = trip.budget.total - trip.budget.spent;
    await trip.save();

    // Check if budget exceeded
    const budgetExceeded = trip.budget.spent > trip.budget.total;

    res.status(201).json({
      success: true,
      expense,
      tripBudget: {
        total: trip.budget.total,
        spent: trip.budget.spent,
        remaining: trip.budget.remaining,
        exceeded: budgetExceeded
      },
      alert: budgetExceeded ? 'Warning: You have exceeded your budget!' : null
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/expenses/trip/:tripId
// @desc    Get all expenses for a trip
// @access  Private
router.get('/trip/:tripId', protect, async (req, res) => {
  try {
    // Verify trip belongs to user
    const trip = await Trip.findOne({ _id: req.params.tripId, user: req.user.id });
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    const expenses = await Expense.find({ trip: req.params.tripId })
      .sort({ date: -1 });

    // Get category breakdown
    const categoryBreakdown = await Expense.aggregate([
      { $match: { trip: trip._id } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }
    ]);

    // Get daily spending
    const dailySpending = await Expense.aggregate([
      { $match: { trip: trip._id } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      count: expenses.length,
      expenses,
      summary: {
        total: trip.budget.spent,
        budget: trip.budget.total,
        remaining: trip.budget.remaining,
        categoryBreakdown: categoryBreakdown.map(c => ({
          category: c._id,
          amount: c.total,
          count: c.count,
          percentage: Math.round((c.total / trip.budget.spent) * 100) || 0
        })),
        dailySpending
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/expenses/:id
// @desc    Get single expense
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    res.json({
      success: true,
      expense
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/expenses/:id
// @desc    Update expense
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let expense = await Expense.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    const oldAmount = expense.amount;
    
    expense = await Expense.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    // Update trip budget if amount changed
    if (req.body.amount && req.body.amount !== oldAmount) {
      const trip = await Trip.findById(expense.trip);
      const totalSpent = await Expense.aggregate([
        { $match: { trip: trip._id } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      trip.budget.spent = totalSpent[0]?.total || 0;
      trip.budget.remaining = trip.budget.total - trip.budget.spent;
      await trip.save();
    }

    res.json({
      success: true,
      expense
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   DELETE /api/expenses/:id
// @desc    Delete expense
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    const tripId = expense.trip;
    await expense.deleteOne();

    // Update trip budget
    const trip = await Trip.findById(tripId);
    const totalSpent = await Expense.aggregate([
      { $match: { trip: trip._id } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    trip.budget.spent = totalSpent[0]?.total || 0;
    trip.budget.remaining = trip.budget.total - trip.budget.spent;
    await trip.save();

    res.json({
      success: true,
      message: 'Expense deleted successfully',
      tripBudget: {
        total: trip.budget.total,
        spent: trip.budget.spent,
        remaining: trip.budget.remaining
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/expenses/stats/overview
// @desc    Get overall expense statistics
// @access  Private
router.get('/stats/overview', protect, async (req, res) => {
  try {
    // Get total spending across all trips
    const totalStats = await Expense.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: null,
          totalSpent: { $sum: '$amount' },
          totalExpenses: { $sum: 1 },
          avgExpense: { $avg: '$amount' }
        }
      }
    ]);

    // Get spending by category
    const categoryStats = await Expense.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }
    ]);

    // Get monthly spending trend
    const monthlyTrend = await Expense.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: -1 } },
      { $limit: 12 }
    ]);

    res.json({
      success: true,
      stats: {
        overview: totalStats[0] || { totalSpent: 0, totalExpenses: 0, avgExpense: 0 },
        byCategory: categoryStats,
        monthlyTrend
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
