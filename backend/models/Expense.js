const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  trip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide an expense title'],
    trim: true
  },
  amount: {
    type: Number,
    required: [true, 'Please provide an amount']
  },
  category: {
    type: String,
    enum: ['food', 'transportation', 'accommodation', 'activities', 'shopping', 'miscellaneous'],
    required: true
  },
  subcategory: {
    type: String,
    default: ''
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'upi', 'other'],
    default: 'cash'
  },
  date: {
    type: Date,
    default: Date.now
  },
  // Expense splitting
  paidBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  splitType: {
    type: String,
    enum: ['equal', 'exact', 'percentage', 'none'],
    default: 'none'
  },
  splitWith: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    amount: Number,
    percentage: Number,
    settled: {
      type: Boolean,
      default: false
    },
    settledAt: Date
  }],
  notes: {
    type: String,
    default: ''
  },
  receipt: {
    type: String,
    default: ''
  },
  location: {
    type: String,
    default: ''
  },
  currency: {
    type: String,
    default: 'INR'
  },
  isRecurring: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Update trip's spent budget after saving expense
ExpenseSchema.post('save', async function() {
  const Trip = require('./Trip');
  const expenses = await this.constructor.aggregate([
    { $match: { trip: this.trip } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  
  if (expenses.length > 0) {
    await Trip.findByIdAndUpdate(this.trip, {
      'budget.spent': expenses[0].total
    });
  }
});

// Static method to get category breakdown
ExpenseSchema.statics.getCategoryBreakdown = async function(tripId) {
  return await this.aggregate([
    { $match: { trip: mongoose.Types.ObjectId(tripId) } },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { total: -1 } }
  ]);
};

module.exports = mongoose.model('Expense', ExpenseSchema);
