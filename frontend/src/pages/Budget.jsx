import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Wallet, 
  Plus, 
  TrendingUp, 
  PieChart,
  AlertTriangle,
  X,
  Receipt,
  Utensils,
  Car,
  Home,
  Ticket,
  ShoppingBag,
  MoreHorizontal
} from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

function Budget() {
  const { tripId } = useParams();
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(tripId || '');
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newExpense, setNewExpense] = useState({
    title: '',
    amount: '',
    category: 'food',
    paymentMethod: 'cash',
    notes: ''
  });

  const categories = [
    { value: 'food', label: 'Food', icon: Utensils, color: 'bg-orange-500' },
    { value: 'transportation', label: 'Transport', icon: Car, color: 'bg-blue-500' },
    { value: 'accommodation', label: 'Stay', icon: Home, color: 'bg-purple-500' },
    { value: 'activities', label: 'Activities', icon: Ticket, color: 'bg-green-500' },
    { value: 'shopping', label: 'Shopping', icon: ShoppingBag, color: 'bg-pink-500' },
    { value: 'miscellaneous', label: 'Other', icon: MoreHorizontal, color: 'bg-gray-500' }
  ];

  useEffect(() => {
    fetchTrips();
  }, []);

  useEffect(() => {
    if (selectedTrip) {
      fetchExpenses();
    }
  }, [selectedTrip]);

  const fetchTrips = async () => {
    try {
      const res = await axios.get('/trips');
      setTrips(res.data.trips);
      if (!tripId && res.data.trips.length > 0) {
        setSelectedTrip(res.data.trips[0]._id);
      }
    } catch (error) {
      console.error('Error fetching trips:', error);
    }
  };

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/expenses/trip/${selectedTrip}`);
      setExpenses(res.data.expenses);
      setSummary(res.data.summary);
    } catch (error) {
      console.error('Error fetching expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/expenses', {
        tripId: selectedTrip,
        ...newExpense,
        amount: parseFloat(newExpense.amount)
      });
      setShowAddModal(false);
      setNewExpense({ title: '', amount: '', category: 'food', paymentMethod: 'cash', notes: '' });
      fetchExpenses();
    } catch (error) {
      console.error('Error adding expense:', error);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      await axios.delete(`/expenses/${expenseId}`);
      fetchExpenses();
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  const getCategoryIcon = (category) => {
    const cat = categories.find(c => c.value === category);
    return cat ? cat.icon : MoreHorizontal;
  };

  const getCategoryColor = (category) => {
    const cat = categories.find(c => c.value === category);
    return cat ? cat.color : 'bg-gray-500';
  };

  const pieChartData = {
    labels: summary?.categoryBreakdown?.map(c => c.category) || [],
    datasets: [{
      data: summary?.categoryBreakdown?.map(c => c.amount) || [],
      backgroundColor: [
        '#f97316', '#3b82f6', '#8b5cf6', '#22c55e', '#ec4899', '#6b7280'
      ],
      borderWidth: 0
    }]
  };

  const barChartData = {
    labels: summary?.dailySpending?.map(d => d._id) || [],
    datasets: [{
      label: 'Daily Spending',
      data: summary?.dailySpending?.map(d => d.total) || [],
      backgroundColor: '#3b82f6',
      borderRadius: 8
    }]
  };

  const currentTrip = trips.find(t => t._id === selectedTrip);
  const budgetPercentage = summary ? (summary.total / summary.budget) * 100 : 0;
  const isOverBudget = summary?.total > summary?.budget;

  if (trips.length === 0 && !loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <Wallet className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Trips Yet</h2>
        <p className="text-gray-600 mb-6">Create a trip first to start tracking expenses</p>
        <Link to="/plan-trip" className="btn-primary inline-flex items-center space-x-2">
          <Plus className="h-5 w-5" />
          <span>Create Trip</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Budget Tracker</h1>
          <p className="text-gray-600 mt-1">Track and manage your trip expenses</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedTrip}
            onChange={(e) => setSelectedTrip(e.target.value)}
            className="input max-w-xs"
          >
            {trips.map((trip) => (
              <option key={trip._id} value={trip._id}>{trip.title}</option>
            ))}
          </select>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
        </div>
      ) : (
        <>
          {/* Budget Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-gray-600">Total Budget</span>
                <Wallet className="h-5 w-5 text-primary-500" />
              </div>
              <p className="text-3xl font-bold text-gray-900">₹{summary?.budget?.toLocaleString() || 0}</p>
            </div>

            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-gray-600">Spent Amount</span>
                <TrendingUp className="h-5 w-5 text-orange-500" />
              </div>
              <p className="text-3xl font-bold text-gray-900">₹{summary?.total?.toLocaleString() || 0}</p>
              <div className="mt-3">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all ${isOverBudget ? 'bg-red-500' : 'bg-primary-500'}`}
                    style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-500 mt-1">{budgetPercentage.toFixed(1)}% used</p>
              </div>
            </div>

            <div className={`card ${isOverBudget ? 'border-2 border-red-200 bg-red-50' : ''}`}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-gray-600">Remaining</span>
                {isOverBudget ? (
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                ) : (
                  <PieChart className="h-5 w-5 text-green-500" />
                )}
              </div>
              <p className={`text-3xl font-bold ${isOverBudget ? 'text-red-600' : 'text-green-600'}`}>
                {isOverBudget ? '-' : ''}₹{Math.abs(summary?.remaining || 0).toLocaleString()}
              </p>
              {isOverBudget && (
                <p className="text-sm text-red-600 mt-2">Budget exceeded!</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Charts */}
            <div className="lg:col-span-2 space-y-6">
              {/* Category Breakdown */}
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Spending by Category</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="h-64 flex items-center justify-center">
                    {summary?.categoryBreakdown?.length > 0 ? (
                      <Pie data={pieChartData} options={{ maintainAspectRatio: false }} />
                    ) : (
                      <p className="text-gray-500">No expenses yet</p>
                    )}
                  </div>
                  <div className="space-y-3">
                    {summary?.categoryBreakdown?.map((cat) => (
                      <div key={cat.category} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className={`w-3 h-3 rounded-full ${getCategoryColor(cat.category)}`}></div>
                          <span className="text-gray-600 capitalize">{cat.category}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-medium">₹{cat.amount.toLocaleString()}</span>
                          <span className="text-sm text-gray-500 ml-2">({cat.percentage}%)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Daily Spending */}
              {summary?.dailySpending?.length > 0 && (
                <div className="card">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Spending</h3>
                  <div className="h-64">
                    <Bar 
                      data={barChartData} 
                      options={{ 
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: {
                          y: { beginAtZero: true }
                        }
                      }} 
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Recent Expenses */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Expenses</h3>
              {expenses.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {expenses.slice(0, 10).map((expense) => {
                    const Icon = getCategoryIcon(expense.category);
                    return (
                      <div key={expense._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getCategoryColor(expense.category)}`}>
                            <Icon className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{expense.title}</p>
                            <p className="text-sm text-gray-500 capitalize">{expense.category}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">₹{expense.amount.toLocaleString()}</p>
                          <button
                            onClick={() => handleDeleteExpense(expense._id)}
                            className="text-xs text-red-500 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Receipt className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No expenses recorded yet</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Add Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full animate-slide-up">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Add Expense</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="label">Title</label>
                <input
                  type="text"
                  value={newExpense.title}
                  onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
                  placeholder="What did you spend on?"
                  required
                  className="input"
                />
              </div>

              <div>
                <label className="label">Amount (₹)</label>
                <input
                  type="number"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                  placeholder="0"
                  min="1"
                  required
                  className="input"
                />
              </div>

              <div>
                <label className="label">Category</label>
                <div className="grid grid-cols-3 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setNewExpense({ ...newExpense, category: cat.value })}
                      className={`p-2 rounded-lg border-2 text-center transition-all ${
                        newExpense.category === cat.value
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <cat.icon className={`h-5 w-5 mx-auto mb-1 ${
                        newExpense.category === cat.value ? 'text-primary-600' : 'text-gray-500'
                      }`} />
                      <span className="text-xs">{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Payment Method</label>
                <select
                  value={newExpense.paymentMethod}
                  onChange={(e) => setNewExpense({ ...newExpense, paymentMethod: e.target.value })}
                  className="input"
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="upi">UPI</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="label">Notes (Optional)</label>
                <textarea
                  value={newExpense.notes}
                  onChange={(e) => setNewExpense({ ...newExpense, notes: e.target.value })}
                  placeholder="Any additional notes..."
                  rows={2}
                  className="input"
                ></textarea>
              </div>

              <button type="submit" className="btn-primary w-full">
                Add Expense
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Budget;
