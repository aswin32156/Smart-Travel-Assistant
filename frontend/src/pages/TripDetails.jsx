import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { 
  MapPin, 
  Calendar, 
  Wallet, 
  Users, 
  Clock,
  ChevronDown,
  ChevronUp,
  Coffee,
  Utensils,
  Moon,
  Car,
  Home,
  Edit,
  Trash2,
  Download,
  Plus,
  AlertTriangle,
  Check,
  Share2,
  Plane
} from 'lucide-react';
import ShareModal from '../components/ShareModal';
import BookingLinks from '../components/BookingLinks';

function TripDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedDays, setExpandedDays] = useState([1]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [activeTab, setActiveTab] = useState('itinerary');

  useEffect(() => {
    fetchTrip();
  }, [id]);

  const fetchTrip = async () => {
    try {
      const res = await axios.get(`/trips/${id}`);
      setTrip(res.data.trip);
    } catch (error) {
      console.error('Error fetching trip:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = (day) => {
    setExpandedDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`/trips/${id}`);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error deleting trip:', error);
    }
  };

  const handleStatusChange = async (status) => {
    try {
      await axios.put(`/trips/${id}/status`, { status });
      setTrip({ ...trip, status });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const saveForOffline = async () => {
    try {
      await axios.put(`/trips/${id}/offline`, {
        emergencyNumbers: [
          { service: 'Police', number: '100' },
          { service: 'Ambulance', number: '102' },
          { service: 'Fire', number: '101' }
        ]
      });
      setTrip({ ...trip, savedOffline: true });
      // Save to localStorage for offline access
      localStorage.setItem(`trip_${id}`, JSON.stringify(trip));
    } catch (error) {
      console.error('Error saving for offline:', error);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      planning: 'bg-blue-100 text-blue-800 border-blue-200',
      upcoming: 'bg-purple-100 text-purple-800 border-purple-200',
      ongoing: 'bg-green-100 text-green-800 border-green-200',
      completed: 'bg-gray-100 text-gray-800 border-gray-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!trip) return null;

  const budgetPercentage = Math.min((trip.budget.spent / trip.budget.total) * 100, 100);
  const isOverBudget = trip.budget.spent > trip.budget.total;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{trip.title}</h1>
            <div className="flex items-center mt-2 text-gray-600">
              <MapPin className="h-5 w-5 mr-1" />
              <span>{trip.destination?.name}</span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={trip.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className={`px-4 py-2 rounded-lg border font-medium ${getStatusColor(trip.status)}`}
            >
              <option value="planning">Planning</option>
              <option value="upcoming">Upcoming</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <button
              onClick={saveForOffline}
              className={`btn-outline py-2 px-4 flex items-center space-x-2 ${
                trip.savedOffline ? 'bg-green-50 border-green-500 text-green-700' : ''
              }`}
            >
              {trip.savedOffline ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
              <span>{trip.savedOffline ? 'Saved' : 'Save Offline'}</span>
            </button>
            <button
              onClick={() => setShowShareModal(true)}
              className="btn-outline py-2 px-4 flex items-center space-x-2"
            >
              <Share2 className="h-4 w-4" />
              <span>Share</span>
            </button>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex gap-1 overflow-x-auto">
          {[
            { id: 'itinerary', label: 'Itinerary', icon: Calendar },
            { id: 'booking', label: 'Book Now', icon: Plane },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'itinerary' && (
        <>
          {/* Trip Info Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="card text-center">
              <Calendar className="h-6 w-6 text-primary-600 mx-auto mb-2" />
              <p className="text-xs text-gray-500 dark:text-gray-400">Duration</p>
              <p className="font-semibold dark:text-white">{trip.duration} Days</p>
            </div>
            <div className="card text-center">
              <Users className="h-6 w-6 text-primary-600 mx-auto mb-2" />
              <p className="text-xs text-gray-500 dark:text-gray-400">Travelers</p>
              <p className="font-semibold dark:text-white">{trip.numberOfPeople}</p>
            </div>
            <div className="card text-center">
              <Wallet className="h-6 w-6 text-primary-600 mx-auto mb-2" />
              <p className="text-xs text-gray-500 dark:text-gray-400">Budget</p>
              <p className="font-semibold dark:text-white">₹{trip.budget.total.toLocaleString()}</p>
            </div>
            <div className="card text-center">
              <Clock className="h-6 w-6 text-primary-600 mx-auto mb-2" />
              <p className="text-xs text-gray-500 dark:text-gray-400">Daily Avg</p>
              <p className="font-semibold text-sm dark:text-white">₹{Math.round(trip.budget.total / trip.duration).toLocaleString()}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Day Plans */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Day-wise Itinerary</h2>
            <button 
              onClick={() => setExpandedDays(trip.dayPlans.map(d => d.day))}
              className="text-primary-600 text-sm hover:underline"
            >
              Expand All
            </button>
          </div>

          {trip.dayPlans?.map((dayPlan) => (
            <div key={dayPlan.day} className="card">
              {/* Day Header */}
              <button
                onClick={() => toggleDay(dayPlan.day)}
                className="w-full flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-600 font-bold">{dayPlan.day}</span>
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900 dark:text-white">Day {dayPlan.day}</h3>
                    <p className="text-sm text-gray-500">{formatDate(dayPlan.date)}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      ₹{dayPlan.totalDayCost?.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">
                      of ₹{Math.round(dayPlan.dailyBudget)?.toLocaleString()}
                    </p>
                  </div>
                  {expandedDays.includes(dayPlan.day) ? (
                    <ChevronUp className="h-5 w-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-400" />
                  )}
                </div>
              </button>

              {/* Budget Progress Bar */}
              <div className="mt-2">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all ${
                      dayPlan.budgetPercentageUsed > 100 
                        ? 'bg-red-500' 
                        : dayPlan.budgetPercentageUsed > 80 
                        ? 'bg-yellow-500' 
                        : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(dayPlan.budgetPercentageUsed, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {dayPlan.budgetPercentageUsed}% used • Remaining: ₹{Math.max(dayPlan.budgetRemaining, 0).toLocaleString()}
                </p>
              </div>

              {/* Day Content */}
              {expandedDays.includes(dayPlan.day) && (
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 space-y-4">
                  {/* Daily Budget Breakdown */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Budget Allocation</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {dayPlan.expenseBreakdown && [
                        { key: 'accommodation', label: '🏨 Accommodation', icon: '🏨' },
                        { key: 'food', label: '🍱 Food', icon: '🍱' },
                        { key: 'activities', label: '🎯 Activities', icon: '🎯' },
                        { key: 'transportation', label: '🚕 Transport', icon: '🚕' },
                        { key: 'miscellaneous', label: '💰 Misc', icon: '💰' }
                      ].map(cat => (
                        <div key={cat.key} className="p-2 bg-gray-50 dark:bg-gray-800 rounded-lg text-center">
                          <span className="text-lg">{cat.icon}</span>
                          <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mt-1">{cat.label.split(' ')[1]}</p>
                          <p className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                            ₹{dayPlan.expenseBreakdown[cat.key]?.toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Activities */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">Activities</h4>
                    <div className="space-y-3">
                      {dayPlan.activities?.map((activity, idx) => (
                        <div key={idx} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="w-16 text-xs font-medium text-primary-600 dark:text-primary-400 pt-1">
                            {activity.time}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 dark:text-white">{activity.activity}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{activity.description}</p>
                            {activity.tips && (
                              <p className="text-xs text-primary-600 dark:text-primary-400 mt-1">💡 {activity.tips}</p>
                            )}
                          </div>
                          {activity.estimatedCost > 0 && (
                            <span className="text-sm font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                              ₹{activity.estimatedCost.toLocaleString()}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Meals */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">Meals</h4>
                    <div className="grid grid-cols-3 gap-3">
                      {dayPlan.meals?.map((meal, idx) => (
                        <div key={idx} className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg text-center">
                          <span className="text-2xl">
                            {meal.type === 'breakfast' ? '🍳' : 
                             meal.type === 'lunch' ? '🍱' : 
                             meal.type === 'dinner' ? '🍽️' : '🍿'}
                          </span>
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-1 capitalize">{meal.type}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">₹{meal.estimatedCost?.toLocaleString()}</p>
                          <p className="text-xs text-gray-600 dark:text-gray-500 mt-1">{meal.suggestion}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Accommodation */}
                  {dayPlan.accommodation && (
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center space-x-3">
                      <Home className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 dark:text-white">{dayPlan.accommodation.name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{dayPlan.accommodation.type}</p>
                      </div>
                      <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                        ₹{dayPlan.accommodation.estimatedCost?.toLocaleString()}
                      </span>
                    </div>
                  )}

                  {/* Transportation */}
                  {dayPlan.transportation && dayPlan.transportation.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">Transportation</h4>
                      {dayPlan.transportation.map((transport, idx) => (
                        <div key={idx} className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center space-x-3">
                          <span className="text-xl">🚕</span>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 dark:text-white">{transport.mode}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{transport.from} → {transport.to}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Duration: {transport.duration}</p>
                          </div>
                          <span className="text-sm font-medium text-green-600 dark:text-green-400">
                            ₹{transport.estimatedCost?.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Budget Overview */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Budget Overview</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Total Budget</span>
                  <span className="font-semibold">₹{trip.budget.total.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className={`h-3 rounded-full transition-all ${
                      isOverBudget ? 'bg-red-500' : 'bg-primary-500'
                    }`}
                    style={{ width: `${budgetPercentage}%` }}
                  ></div>
                </div>
                <div className="flex justify-between mt-2 text-sm">
                  <span className="text-gray-500">Spent: ₹{trip.budget.spent.toLocaleString()}</span>
                  <span className={isOverBudget ? 'text-red-600' : 'text-green-600'}>
                    {isOverBudget ? 'Over' : 'Left'}: ₹{Math.abs(trip.budget.remaining).toLocaleString()}
                  </span>
                </div>
              </div>

              {isOverBudget && (
                <div className="p-3 bg-red-50 rounded-lg flex items-center space-x-2 text-red-700">
                  <AlertTriangle className="h-5 w-5" />
                  <span className="text-sm">Budget exceeded!</span>
                </div>
              )}

              <Link 
                to={`/budget/${trip._id}`}
                className="btn-outline w-full flex items-center justify-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add Expense</span>
              </Link>
            </div>
          </div>

          {/* Estimated Costs & Daily Budget */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Budget Allocation</h3>
            <div className="space-y-4">
              {/* Daily Budget */}
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-xs text-gray-600 dark:text-gray-400">Average Daily Budget</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  ₹{trip.dayPlans?.[0]?.dailyBudget ? Math.round(trip.dayPlans[0].dailyBudget).toLocaleString() : '0'}
                </p>
              </div>

              {/* Category Breakdown */}
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">Expense Categories (Daily Avg)</p>
                <div className="space-y-2">
                  {trip.estimatedCosts?.allocation && [
                    { key: 'accommodation', label: '🏨 Accommodation', color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' },
                    { key: 'food', label: '🍱 Food', color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' },
                    { key: 'activities', label: '🎯 Activities', color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' },
                    { key: 'transportation', label: '🚕 Transportation', color: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' },
                    { key: 'miscellaneous', label: '💰 Miscellaneous', color: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400' }
                  ].map(cat => {
                    const dailyAmount = Math.round(
                      (trip.estimatedCosts.perDay * trip.estimatedCosts.allocation[cat.key])
                    );
                    const percentage = (trip.estimatedCosts.allocation[cat.key] * 100).toFixed(0);
                    return (
                      <div key={cat.key}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm text-gray-700 dark:text-gray-300">{cat.label}</span>
                          <span className="text-sm font-semibold text-gray-900 dark:text-white">₹{dailyAmount.toLocaleString()} ({percentage}%)</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${cat.color}`}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Trip Summary */}
              <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600 dark:text-gray-400">Total Estimated</span>
                  <span className="font-bold text-primary-600 dark:text-primary-400">
                    ₹{trip.estimatedCosts?.total?.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Days of Travel</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{trip.duration} days</span>
                </div>
              </div>
            </div>
          </div>

          {/* Budget Overview */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Trip Budget Status</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600 dark:text-gray-400">Total Budget</span>
                  <span className="font-semibold text-gray-900 dark:text-white">₹{trip.budget.total.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div 
                    className={`h-3 rounded-full transition-all ${
                      isOverBudget ? 'bg-red-500' : 'bg-primary-500'
                    }`}
                    style={{ width: `${budgetPercentage}%` }}
                  ></div>
                </div>
                <div className="flex justify-between mt-2 text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Spent: ₹{trip.budget.spent.toLocaleString()}</span>
                  <span className={isOverBudget ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-green-600 dark:text-green-400 font-semibold'}>
                    {isOverBudget ? 'Over' : 'Left'}: ₹{Math.abs(trip.budget.remaining).toLocaleString()}
                  </span>
                </div>
              </div>

              {isOverBudget && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg flex items-center space-x-2 text-red-700 dark:text-red-400">
                  <AlertTriangle className="h-5 w-5" />
                  <span className="text-sm">Budget exceeded by ₹{Math.abs(trip.budget.remaining).toLocaleString()}</span>
                </div>
              )}

              <Link 
                to={`/budget/${trip._id}`}
                className="btn-outline w-full flex items-center justify-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add Expense</span>
              </Link>
            </div>
          </div>

          {/* Notes */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Trip Notes</h3>
            {trip.notes?.length > 0 ? (
              <div className="space-y-2">
                {trip.notes.map((note, idx) => (
                  <div key={idx} className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-900">{note.title}</p>
                    <p className="text-sm text-gray-600">{note.content}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No notes yet</p>
            )}
          </div>
        </div>
      </div>
        </>
      )}

      {/* Booking Tab */}
      {activeTab === 'booking' && (
        <BookingLinks 
          destination={trip.destination?.name} 
          dates={{ start: trip.startDate, end: trip.endDate }}
        />
      )}

      {/* Share Modal */}
      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        trip={trip}
      />

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 animate-slide-up">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Delete Trip?</h3>
            <p className="text-gray-600 mb-6">
              This action cannot be undone. All trip data including itinerary and expenses will be deleted.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="btn-outline flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TripDetails;
