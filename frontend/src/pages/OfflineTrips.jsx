import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { 
  WifiOff, 
  MapPin, 
  Phone, 
  FileText, 
  Download,
  Trash2,
  Calendar,
  AlertCircle,
  CheckCircle,
  RefreshCw
} from 'lucide-react';

function OfflineTrips() {
  const { user } = useContext(AuthContext);
  const [offlineTrips, setOfflineTrips] = useState([]);
  const [savedTrips, setSavedTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchOfflineTrips();
    loadLocalTrips();
  }, []);

  const fetchOfflineTrips = async () => {
    try {
      const res = await axios.get('/trips?status=upcoming');
      const offline = res.data.trips.filter(t => t.savedOffline);
      setOfflineTrips(offline);
    } catch (error) {
      console.error('Error fetching offline trips:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLocalTrips = () => {
    const localTrips = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('trip_')) {
        try {
          const trip = JSON.parse(localStorage.getItem(key));
          localTrips.push(trip);
        } catch (e) {
          console.error('Error parsing local trip:', e);
        }
      }
    }
    setSavedTrips(localTrips);
  };

  const saveForOffline = async (tripId) => {
    setSyncing(true);
    try {
      const res = await axios.get(`/trips/${tripId}`);
      const trip = res.data.trip;
      
      // Save to localStorage
      localStorage.setItem(`trip_${tripId}`, JSON.stringify(trip));
      
      // Mark as offline in backend
      await axios.put(`/trips/${tripId}/offline`, {
        emergencyNumbers: [
          { service: 'Police', number: '100' },
          { service: 'Ambulance', number: '102' },
          { service: 'Fire', number: '101' },
          { service: 'Women Helpline', number: '1091' }
        ]
      });
      
      fetchOfflineTrips();
      loadLocalTrips();
    } catch (error) {
      console.error('Error saving for offline:', error);
    } finally {
      setSyncing(false);
    }
  };

  const removeOfflineTrip = (tripId) => {
    localStorage.removeItem(`trip_${tripId}`);
    loadLocalTrips();
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const emergencyNumbers = [
    { service: 'Police', number: '100', icon: '👮' },
    { service: 'Ambulance', number: '102', icon: '🚑' },
    { service: 'Fire', number: '101', icon: '🚒' },
    { service: 'Women Helpline', number: '1091', icon: '👩' },
    { service: 'Tourist Helpline', number: '1363', icon: '🎒' },
    { service: 'Road Accident', number: '1073', icon: '🚗' }
  ];

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <WifiOff className="h-8 w-8 text-primary-600" />
          <h1 className="text-3xl font-bold text-gray-900">Offline Access</h1>
        </div>
        <p className="text-gray-600">
          Save trips and important information for offline access during your travels
        </p>
      </div>

      {/* Info Card */}
      <div className="card bg-primary-50 border border-primary-100 mb-8">
        <div className="flex items-start space-x-3">
          <AlertCircle className="h-6 w-6 text-primary-600 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-primary-800">How Offline Access Works</h3>
            <ul className="mt-2 text-primary-700 text-sm space-y-1">
              <li>• Save trips to access itineraries without internet</li>
              <li>• Emergency contacts are always available</li>
              <li>• Trip notes and day plans work offline</li>
              <li>• Sync when you're back online to ensure data is current</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Saved Trips */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">Saved Trips</h2>
            <button
              onClick={() => { fetchOfflineTrips(); loadLocalTrips(); }}
              className="flex items-center space-x-1 text-primary-600 hover:underline"
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {savedTrips.length > 0 ? (
            <div className="space-y-4">
              {savedTrips.map((trip) => (
                <div key={trip._id} className="card border-2 border-green-100">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <h3 className="font-semibold text-gray-900">{trip.title}</h3>
                      </div>
                      <div className="flex items-center text-gray-500 text-sm mb-2">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span>{trip.destination?.name}</span>
                      </div>
                      <div className="flex items-center text-gray-500 text-sm">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span>{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Link 
                        to={`/trip/${trip._id}`}
                        className="btn-outline py-2 px-3 text-sm"
                      >
                        View
                      </Link>
                      <button
                        onClick={() => removeOfflineTrip(trip._id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>

                  {/* Quick Info */}
                  <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-3 gap-4 text-center text-sm">
                    <div>
                      <p className="text-gray-500">Days</p>
                      <p className="font-semibold">{trip.dayPlans?.length || 0}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Budget</p>
                      <p className="font-semibold">₹{trip.budget?.total?.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Notes</p>
                      <p className="font-semibold">{trip.notes?.length || 0}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card text-center py-12">
              <WifiOff className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Saved Trips</h3>
              <p className="text-gray-500 mb-4">Save trips to access them offline during your travels</p>
              <Link to="/dashboard" className="btn-primary inline-flex items-center space-x-2">
                <span>Go to Dashboard</span>
              </Link>
            </div>
          )}

          {/* Available to Save */}
          {offlineTrips.length === 0 && (
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Trips</h3>
              <p className="text-gray-500 text-sm">
                Your upcoming trips will appear here. Visit the dashboard to create or view trips.
              </p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Emergency Numbers */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Phone className="h-5 w-5 mr-2 text-red-500" />
              Emergency Numbers
            </h3>
            <div className="space-y-3">
              {emergencyNumbers.map((item) => (
                <a
                  key={item.service}
                  href={`tel:${item.number}`}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">{item.icon}</span>
                    <span className="font-medium text-gray-700">{item.service}</span>
                  </div>
                  <span className="font-bold text-primary-600">{item.number}</span>
                </a>
              ))}
            </div>
          </div>

          {/* User Emergency Contacts */}
          {user?.emergencyContacts?.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Contacts</h3>
              <div className="space-y-3">
                {user.emergencyContacts.map((contact, index) => (
                  <a
                    key={index}
                    href={`tel:${contact.phone}`}
                    className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <p className="font-medium text-gray-900">{contact.name}</p>
                    <p className="text-sm text-gray-500">{contact.relationship}</p>
                    <p className="text-primary-600 font-medium">{contact.phone}</p>
                  </a>
                ))}
              </div>
              <Link 
                to="/profile" 
                className="block mt-4 text-center text-primary-600 text-sm hover:underline"
              >
                Manage Contacts
              </Link>
            </div>
          )}

          {/* Tips */}
          <div className="card bg-yellow-50 border border-yellow-100">
            <h3 className="font-semibold text-yellow-800 mb-2">💡 Offline Tips</h3>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• Download offline maps</li>
              <li>• Save hotel confirmation PDFs</li>
              <li>• Screenshot important bookings</li>
              <li>• Keep passport copies</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OfflineTrips;
