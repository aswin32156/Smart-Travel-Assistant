import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { MapPin, Calendar, Wallet, Users, ChevronRight, AlertCircle } from 'lucide-react';

function MyTrips() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [trips, setTrips] = useState([]);
  const [filteredTrips, setFilteredTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('planning');

  useEffect(() => {
    fetchTrips();
  }, []);

  useEffect(() => {
    if (activeFilter === 'all') {
      setFilteredTrips(trips);
    } else {
      setFilteredTrips(trips.filter(trip => trip.status === activeFilter));
    }
  }, [trips, activeFilter]);

  const fetchTrips = async () => {
    try {
      const res = await axios.get('/trips');
      setTrips(res.data.trips || []);
    } catch (error) {
      console.error('Error fetching trips:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const calculateDays = (startDate, endDate) => {
    return Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1;
  };

  const getStatusColor = (status) => {
    const colors = {
      planning: 'bg-blue-100 text-blue-800',
      upcoming: 'bg-purple-100 text-purple-800',
      ongoing: 'bg-green-100 text-green-800',
      completed: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const handleTripClick = (tripId) => {
    navigate(`/trip/${tripId}`);
  };

  const filterTabs = [
    { id: 'planning', label: 'Planning', count: trips.filter(t => t.status === 'planning').length },
    { id: 'upcoming', label: 'Upcoming', count: trips.filter(t => t.status === 'upcoming').length },
    { id: 'ongoing', label: 'Ongoing', count: trips.filter(t => t.status === 'ongoing').length },
    { id: 'completed', label: 'Completed', count: trips.filter(t => t.status === 'completed').length },
    { id: 'all', label: 'All Trips', count: trips.length }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your trips...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Trips</h1>
          <p className="text-gray-600">Plan, track, and manage all your adventures</p>
        </div>

        {/* Filter Tabs */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2 border-b border-gray-200">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`px-4 py-3 font-medium text-sm transition-all border-b-2 ${
                  activeFilter === tab.id
                    ? 'border-primary-500 text-primary-600 bg-primary-50'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
                <span className="ml-2 inline-block bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full text-xs font-semibold">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Trips Grid or Empty State */}
        {filteredTrips.length === 0 ? (
          <div className="text-center py-12">
            <AlertCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No trips yet</h3>
            <p className="text-gray-500 mb-6">
              {activeFilter === 'planning' && "You haven't planned any trips yet. Start planning your next adventure!"}
              {activeFilter === 'upcoming' && "No upcoming trips scheduled."}
              {activeFilter === 'ongoing' && "No ongoing trips at the moment."}
              {activeFilter === 'completed' && "You haven't completed any trips yet."}
              {activeFilter === 'all' && "Create your first trip to get started."}
            </p>
            <button
              onClick={() => navigate('/plan-trip')}
              className="inline-block bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
            >
              Plan a Trip
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrips.map((trip) => (
              <div
                key={trip._id}
                onClick={() => handleTripClick(trip._id)}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer group"
              >
                {/* Trip Image */}
                {trip.destination?.image && (
                  <div className="relative h-48 overflow-hidden bg-gray-200">
                    <img
                      src={trip.destination.image}
                      alt={trip.destination.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-4 right-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(trip.status)}`}>
                        {getStatusLabel(trip.status)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Trip Info */}
                <div className="p-5">
                  {/* Destination Name */}
                  <h3 className="text-xl font-bold text-gray-900 mb-1 truncate">
                    {trip.destination?.name || trip.destination}
                  </h3>
                  
                  {/* Trip Type */}
                  <p className="text-sm text-gray-500 mb-4 capitalize">
                    {trip.tripType} Trip
                  </p>

                  {/* Details Grid */}
                  <div className="space-y-3 mb-4">
                    {/* Duration */}
                    <div className="flex items-center text-gray-700">
                      <Calendar className="h-4 w-4 text-primary-600 mr-3 flex-shrink-0" />
                      <span className="text-sm">
                        {calculateDays(trip.startDate, trip.endDate)} days
                      </span>
                    </div>

                    {/* Dates */}
                    <div className="flex items-center text-gray-700">
                      <Calendar className="h-4 w-4 text-primary-600 mr-3 flex-shrink-0" />
                      <span className="text-sm">
                        {formatDate(trip.startDate)} to {formatDate(trip.endDate)}
                      </span>
                    </div>

                    {/* Budget */}
                    <div className="flex items-center text-gray-700">
                      <Wallet className="h-4 w-4 text-primary-600 mr-3 flex-shrink-0" />
                      <span className="text-sm font-semibold">
                        ₹{trip.budget?.toLocaleString() || 'N/A'}
                      </span>
                    </div>

                    {/* Travelers */}
                    <div className="flex items-center text-gray-700">
                      <Users className="h-4 w-4 text-primary-600 mr-3 flex-shrink-0" />
                      <span className="text-sm">
                        {trip.numberOfPeople} {trip.numberOfPeople === 1 ? 'traveler' : 'travelers'}
                      </span>
                    </div>
                  </div>

                  {/* View Details Button */}
                  <button className="w-full bg-primary-50 text-primary-600 py-2 rounded-lg font-medium text-sm hover:bg-primary-100 transition-colors flex items-center justify-center group-hover:gap-2">
                    View Details
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyTrips;
