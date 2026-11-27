const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const Trip = require('../models/Trip');
const { protect: auth } = require('../middleware/auth');

// @route   POST /api/expenses/:id/split
// @desc    Split an expense with collaborators
// @access  Private
router.post('/:id/split', auth, async (req, res) => {
  try {
    const { splitType, splits } = req.body;
    // splits = [{ userId, amount/percentage }]

    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    if (expense.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    expense.paidBy = req.user.id;
    expense.splitType = splitType;

    if (splitType === 'equal') {
      const perPerson = expense.amount / (splits.length + 1); // +1 for the payer
      expense.splitWith = splits.map(s => ({
        user: s.userId,
        amount: perPerson,
        settled: false
      }));
    } else if (splitType === 'exact') {
      expense.splitWith = splits.map(s => ({
        user: s.userId,
        amount: s.amount,
        settled: false
      }));
    } else if (splitType === 'percentage') {
      expense.splitWith = splits.map(s => ({
        user: s.userId,
        percentage: s.percentage,
        amount: (expense.amount * s.percentage) / 100,
        settled: false
      }));
    }

    await expense.save();

    const populatedExpense = await Expense.findById(expense._id)
      .populate('paidBy', 'name email')
      .populate('splitWith.user', 'name email');

    res.json(populatedExpense);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/expenses/:id/settle/:userId
// @desc    Mark a split as settled
// @access  Private
router.put('/:id/settle/:userId', auth, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Only payer or the person who owes can settle
    if (expense.paidBy?.toString() !== req.user.id && req.params.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const split = expense.splitWith.find(s => s.user.toString() === req.params.userId);
    
    if (!split) {
      return res.status(404).json({ message: 'Split not found' });
    }

    split.settled = true;
    split.settledAt = new Date();

    await expense.save();

    res.json({ message: 'Settlement recorded', expense });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/expenses/trip/:tripId/balances
// @desc    Get balance summary for a trip (who owes whom)
// @access  Private
router.get('/trip/:tripId/balances', auth, async (req, res) => {
  try {
    const expenses = await Expense.find({
      trip: req.params.tripId,
      splitType: { $ne: 'none' }
    })
    .populate('paidBy', 'name email')
    .populate('splitWith.user', 'name email');

    // Calculate balances
    const balances = {};

    expenses.forEach(expense => {
      if (!expense.paidBy) return;

      const payerId = expense.paidBy._id.toString();
      const payerName = expense.paidBy.name;

      if (!balances[payerId]) {
        balances[payerId] = { name: payerName, owes: {}, owed: {} };
      }

      expense.splitWith.forEach(split => {
        if (!split.user || split.settled) return;

        const debtor = split.user._id.toString();
        const debtorName = split.user.name;

        if (!balances[debtor]) {
          balances[debtor] = { name: debtorName, owes: {}, owed: {} };
        }

        // Debtor owes payer
        if (!balances[debtor].owes[payerId]) {
          balances[debtor].owes[payerId] = { name: payerName, amount: 0 };
        }
        balances[debtor].owes[payerId].amount += split.amount;

        // Payer is owed by debtor
        if (!balances[payerId].owed[debtor]) {
          balances[payerId].owed[debtor] = { name: debtorName, amount: 0 };
        }
        balances[payerId].owed[debtor].amount += split.amount;
      });
    });

    // Simplify balances (net out mutual debts)
    const simplified = [];
    const processed = new Set();

    Object.keys(balances).forEach(personA => {
      Object.keys(balances[personA].owes).forEach(personB => {
        const key = [personA, personB].sort().join('-');
        if (processed.has(key)) return;
        processed.add(key);

        const aOwesB = balances[personA].owes[personB]?.amount || 0;
        const bOwesA = balances[personB]?.owes[personA]?.amount || 0;
        const net = aOwesB - bOwesA;

        if (Math.abs(net) > 0.01) {
          simplified.push({
            from: net > 0 ? balances[personA].name : balances[personB]?.name || 'Unknown',
            fromId: net > 0 ? personA : personB,
            to: net > 0 ? balances[personB]?.name || 'Unknown' : balances[personA].name,
            toId: net > 0 ? personB : personA,
            amount: Math.abs(net)
          });
        }
      });
    });

    res.json({
      detailed: balances,
      simplified,
      totalExpenses: expenses.reduce((sum, e) => sum + e.amount, 0)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/expenses/user/summary
// @desc    Get user's overall expense summary across all trips
// @access  Private
router.get('/user/summary', auth, async (req, res) => {
  try {
    // What user paid for others
    const paidForOthers = await Expense.aggregate([
      { $match: { paidBy: require('mongoose').Types.ObjectId(req.user.id) } },
      { $unwind: '$splitWith' },
      { $match: { 'splitWith.settled': false } },
      { $group: { _id: null, total: { $sum: '$splitWith.amount' } } }
    ]);

    // What user owes others
    const owesToOthers = await Expense.aggregate([
      { $match: { 'splitWith.user': require('mongoose').Types.ObjectId(req.user.id) } },
      { $unwind: '$splitWith' },
      { $match: { 
        'splitWith.user': require('mongoose').Types.ObjectId(req.user.id),
        'splitWith.settled': false 
      }},
      { $group: { _id: null, total: { $sum: '$splitWith.amount' } } }
    ]);

    res.json({
      owed: paidForOthers[0]?.total || 0,
      owes: owesToOthers[0]?.total || 0,
      net: (paidForOthers[0]?.total || 0) - (owesToOthers[0]?.total || 0)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
