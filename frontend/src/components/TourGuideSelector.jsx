import { useState, useEffect } from 'react';
import axios from 'axios';
import { Star, MapPin, Languages, AlertCircle, Loader, Calendar, Users, DollarSign } from 'lucide-react';

function TourGuideSelector({ destination, startDate, endDate, numberOfPeople }) {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    specialization: '',
    language: '',
    minRating: 0
  });
  const [selectedGuide, setSelectedGuide] = useState(null);
  const [bookingData, setBookingData] = useState({
    guideType: 'full-day',
    customHours: 4,
    specialRequirements: ''
  });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    if (destination) {
      fetchGuides();
    }
  }, [destination, filters]);

  const fetchGuides = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        destination,
        ...(filters.specialization && { specialization: filters.specialization }),
        ...(filters.language && { language: filters.language }),
        ...(filters.minRating && { minRating: filters.minRating })
      });

      const response = await axios.get(`/api/services/guides?${params}`);
      
      if (response.data.success) {
        setGuides(response.data.data);
        setError('');
      }
    } catch (err) {
      console.error('Error fetching guides:', err);
      setError(err.response?.data?.message || 'Failed to load tour guides');
      setGuides([]);
    } finally {
      setLoading(false);
    }
  };

  const handleBookGuide = async () => {
    if (!selectedGuide || !startDate || !endDate) {
      setError('Please select a guide and provide dates');
      return;
    }

    try {
      setBookingLoading(true);
      const response = await axios.post(
        '/api/services/guides/book',
        {
          guideId: selectedGuide._id,
          destination,
          startDate,
          endDate,
          numberOfPeople,
          ...bookingData
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      if (response.data.success) {
        setBookingSuccess(true);
        setSelectedGuide(null);
        setTimeout(() => setBookingSuccess(false), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book guide');
    } finally {
      setBookingLoading(false);
    }
  };

  if (!destination) {
    return (
      <div className="p-4 bg-gray-50 rounded-lg text-center text-gray-600">
        Select a destination first to see available tour guides
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-4">Professional Tour Guides Available</h3>
        
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <select
            value={filters.specialization}
            onChange={(e) => setFilters({ ...filters, specialization: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Specializations</option>
            <option value="beach">Beach</option>
            <option value="hill-station">Hill Station</option>
            <option value="cultural">Cultural</option>
            <option value="adventure">Adventure</option>
            <option value="wildlife">Wildlife</option>
            <option value="historical">Historical</option>
          </select>

          <select
            value={filters.language}
            onChange={(e) => setFilters({ ...filters, language: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Languages</option>
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Spanish">Spanish</option>
            <option value="French">French</option>
          </select>

          <select
            value={filters.minRating}
            onChange={(e) => setFilters({ ...filters, minRating: parseFloat(e.target.value) })}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value={0}>All Ratings</option>
            <option value={3.5}>3.5+ Stars</option>
            <option value={4}>4+ Stars</option>
            <option value={4.5}>4.5+ Stars</option>
          </select>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-2 text-red-700">
            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {bookingSuccess && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
            ✅ Guide booking created successfully! You'll receive an email confirmation shortly.
          </div>
        )}
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <Loader className="h-8 w-8 animate-spin text-primary-600" />
        </div>
      )}

      {/* Guides list */}
      {!loading && guides.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guides.map((guide) => (
            <div
              key={guide._id}
              className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                selectedGuide?._id === guide._id
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setSelectedGuide(guide)}
            >
              <div className="flex items-start space-x-4">
                {guide.photo && (
                  <img 
                    src={guide.photo} 
                    alt={guide.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                )}
                
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900">{guide.name}</h4>
                  
                  <div className="flex items-center gap-1 mb-2">
                    <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                    <span className="text-sm font-semibold text-gray-900">
                      {guide.rating.average.toFixed(1)}
                    </span>
                    <span className="text-xs text-gray-500">
                      ({guide.rating.count} reviews)
                    </span>
                  </div>

                  <div className="space-y-1 text-xs text-gray-600 mb-2">
                    <div className="flex items-center gap-1">
                      <span className="font-semibold">📍</span>
                      {guide.specialization}
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-semibold">🌐</span>
                      {guide.languages.join(', ')}
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-semibold">📅</span>
                      {guide.yearsExperience} years experience
                    </div>
                  </div>

                  <div className="flex gap-2 text-xs font-semibold">
                    <div className="flex items-center gap-1 text-green-700 bg-green-50 px-2 py-1 rounded">
                      <DollarSign className="h-3 w-3" />
                      Full: ₹{guide.dailyRate}
                    </div>
                    <div className="flex items-center gap-1 text-blue-700 bg-blue-50 px-2 py-1 rounded">
                      Half: ₹{guide.halfDayRate}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No guides found */}
      {!loading && guides.length === 0 && destination && (
        <div className="text-center py-8 text-gray-600">
          <p className="mb-2">No guides available for {destination}</p>
          <p className="text-sm">Try adjusting your filters or contact us for custom arrangements</p>
        </div>
      )}

      {/* Booking form */}
      {selectedGuide && (
        <div className="border-2 border-primary-200 bg-primary-50 p-6 rounded-lg">
          <h4 className="font-bold text-lg mb-4">Confirm Booking with {selectedGuide.name}</h4>

          <div className="space-y-4 mb-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Duration:</span>
                <p className="font-semibold">{startDate} to {endDate}</p>
              </div>
              <div>
                <span className="text-gray-600">Number of People:</span>
                <p className="font-semibold">{numberOfPeople} {numberOfPeople === 1 ? 'person' : 'people'}</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Guide Type
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['full-day', 'half-day', 'custom'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setBookingData({ ...bookingData, guideType: type })}
                    className={`px-3 py-2 rounded text-sm font-semibold transition-all ${
                      bookingData.guideType === type
                        ? 'bg-primary-600 text-white'
                        : 'bg-white border border-gray-300 text-gray-700 hover:border-primary-500'
                    }`}
                  >
                    {type === 'full-day' ? '8 Hours' : type === 'half-day' ? '4 Hours' : 'Custom'}
                  </button>
                ))}
              </div>
            </div>

            {bookingData.guideType === 'custom' && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Hours Needed (1-12)
                </label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={bookingData.customHours}
                  onChange={(e) => setBookingData({ ...bookingData, customHours: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Special Requirements (Optional)
              </label>
              <textarea
                value={bookingData.specialRequirements}
                onChange={(e) => setBookingData({ ...bookingData, specialRequirements: e.target.value })}
                placeholder="E.g., photography, vegetarian meals, specific stops..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                rows="3"
              />
            </div>
          </div>

          <button
            onClick={handleBookGuide}
            disabled={bookingLoading}
            className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition-all"
          >
            {bookingLoading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader className="h-5 w-5 animate-spin" />
                Booking...
              </span>
            ) : (
              'Confirm Booking'
            )}
          </button>
        </div>
      )}
    </div>
  );
}

export default TourGuideSelector;
