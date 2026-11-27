import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { 
  Calendar, 
  MapPin, 
  Wallet, 
  Plus, 
  ArrowRight,
  Plane,
  TrendingUp,
  Clock,
  Globe
} from 'lucide-react';

function Dashboard() {
  const { user } = useContext(AuthContext);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await axios.get('/users/dashboard');
      setDashboard(res.data.dashboard);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUniqueDestinations = () => {
    if (!dashboard?.upcomingTrips && !dashboard?.ongoingTrip) return 0;
    const destinations = new Set();
    if (dashboard?.upcomingTrips) {
      dashboard.upcomingTrips.forEach(trip => {
        if (trip.destination?.name) destinations.add(trip.destination.name);
      });
    }
    if (dashboard?.ongoingTrip?.destination?.name) {
      destinations.add(dashboard.ongoingTrip.destination.name);
    }
    return destinations.size;
  };



  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      planning: 'bg-blue-100 text-blue-800',
      upcoming: 'bg-purple-100 text-purple-800',
      ongoing: 'bg-green-100 text-green-800',
      completed: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800'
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p className="text-gray-600 mt-1">Here's your travel dashboard</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-primary-500 to-primary-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-100">Total Trips</p>
              <p className="text-3xl font-bold mt-1">{dashboard?.stats?.totalTrips || 0}</p>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Plane className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100">Destinations Explored</p>
              <p className="text-3xl font-bold mt-1">{getUniqueDestinations()}</p>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Globe className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-accent-500 to-accent-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-accent-100">Total Spent</p>
              <p className="text-3xl font-bold mt-1">
                ₹{(dashboard?.stats?.totalSpent || 0).toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Wallet className="h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upcoming Trips */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Upcoming Trips</h2>
              <Link to="/plan-trip" className="btn-primary text-sm py-2 px-4 flex items-center space-x-2">
                <Plus className="h-4 w-4" />
                <span>New Trip</span>
              </Link>
            </div>

            {dashboard?.upcomingTrips?.length > 0 ? (
              <div className="space-y-4">
                {dashboard.upcomingTrips.map((trip) => (
                  <Link 
                    key={trip._id} 
                    to={`/trip/${trip._id}`}
                    className="block p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                          <MapPin className="h-6 w-6 text-primary-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{trip.title}</h3>
                          <p className="text-sm text-gray-500">{trip.destination?.name}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`badge ${getStatusColor(trip.status)}`}>
                          {trip.status}
                        </span>
                        <p className="text-sm text-gray-500 mt-1">
                          <Clock className="h-3 w-3 inline mr-1" />
                          {formatDate(trip.startDate)}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-gray-900 font-medium mb-2">No upcoming trips</h3>
                <p className="text-gray-500 mb-4">Start planning your next adventure!</p>
                <Link to="/plan-trip" className="btn-primary inline-flex items-center space-x-2">
                  <Plus className="h-4 w-4" />
                  <span>Plan a Trip</span>
                </Link>
              </div>
            )}
          </div>

          {/* Ongoing Trip */}
          {dashboard?.ongoingTrip && (
            <div className="card mt-6 border-2 border-green-200 bg-green-50">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <h2 className="text-lg font-semibold text-green-800">Ongoing Trip</h2>
              </div>
              <Link to={`/trip/${dashboard.ongoingTrip._id}`} className="block">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{dashboard.ongoingTrip.title}</h3>
                    <p className="text-gray-600">{dashboard.ongoingTrip.destination?.name}</p>
                  </div>
                  <ArrowRight className="h-6 w-6 text-green-600" />
                </div>
              </Link>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link 
                to="/plan-trip" 
                className="flex items-center p-3 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
              >
                <Plus className="h-5 w-5 text-primary-600 mr-3" />
                <span className="font-medium text-primary-700">Create New Trip</span>
              </Link>
              <Link 
                to="/budget" 
                className="flex items-center p-3 bg-secondary-50 rounded-lg hover:bg-secondary-100 transition-colors"
              >
                <Wallet className="h-5 w-5 text-secondary-600 mr-3" />
                <span className="font-medium text-secondary-700">Track Expenses</span>
              </Link>
              <Link 
                to="/places" 
                className="flex items-center p-3 bg-accent-50 rounded-lg hover:bg-accent-100 transition-colors"
              >
                <MapPin className="h-5 w-5 text-accent-600 mr-3" />
                <span className="font-medium text-accent-700">Explore Places</span>
              </Link>
            </div>
          </div>



          {/* Budget Overview */}
          {dashboard?.upcomingTrips?.[0] && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Next Trip Budget</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Budget</span>
                  <span className="font-semibold">₹{dashboard.upcomingTrips[0].budget?.total?.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-primary-500 h-2 rounded-full"
                    style={{ 
                      width: `${Math.min((dashboard.upcomingTrips[0].budget?.spent / dashboard.upcomingTrips[0].budget?.total) * 100, 100)}%` 
                    }}
                  ></div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Spent: ₹{dashboard.upcomingTrips[0].budget?.spent?.toLocaleString()}</span>
                  <span className="text-green-600">Left: ₹{dashboard.upcomingTrips[0].budget?.remaining?.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
