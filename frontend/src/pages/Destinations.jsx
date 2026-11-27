import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, Globe, MapPin, Clock, DollarSign, MapIcon, Star } from 'lucide-react';

const Destinations = () => {
  const navigate = useNavigate();
  const [destinations, setDestinations] = useState([]);
  const [filteredDestinations, setFilteredDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // all, domestic, international
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [selectedDestination, setSelectedDestination] = useState(null);

  // Fetch all destinations
  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/destinations');
        setDestinations(response.data.data);
        setFilteredDestinations(response.data.data);
        
        // Extract unique categories
        const uniqueCategories = [...new Set(response.data.data.map(d => d.category))];
        setCategories(uniqueCategories);
      } catch (error) {
        console.error('Error fetching destinations:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDestinations();
  }, []);

  // Filter destinations based on tab, category, and search
  useEffect(() => {
    let filtered = destinations;

    // Filter by type
    if (activeTab === 'domestic') {
      filtered = filtered.filter(d => d.destinationType === 'Domestic');
    } else if (activeTab === 'international') {
      filtered = filtered.filter(d => d.destinationType === 'International');
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(d => d.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(d =>
        d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.region.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredDestinations(filtered);
  }, [activeTab, selectedCategory, searchQuery, destinations]);

  const domesticCount = destinations.filter(d => d.destinationType === 'Domestic').length;
  const internationalCount = destinations.filter(d => d.destinationType === 'International').length;

  const handleBookTrip = (destination) => {
    // Navigate to trip planner with destination pre-filled
    navigate(`/plan-trip?destination=${encodeURIComponent(destination.name)}`);
    setSelectedDestination(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold mb-2">🌍 Travel Destinations</h1>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Search and Filter Section */}
        <div className="mb-8">
          {/* Search Bar */}
          <div className="relative mb-6">
            <Search className="absolute left-4 top-3 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search destinations, regions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-6 py-3 font-semibold border-b-2 transition ${
                activeTab === 'all'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              All Destinations ({destinations.length})
            </button>
            <button
              onClick={() => setActiveTab('domestic')}
              className={`px-6 py-3 font-semibold border-b-2 transition ${
                activeTab === 'domestic'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              🇮🇳 Domestic ({domesticCount})
            </button>
            <button
              onClick={() => setActiveTab('international')}
              className={`px-6 py-3 font-semibold border-b-2 transition ${
                activeTab === 'international'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              🌎 International ({internationalCount})
            </button>
          </div>

          {/* Category Filter */}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-full font-medium transition ${
                selectedCategory === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              All Categories
            </button>
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full font-medium transition ${
                  selectedCategory === category
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin mb-4">
                <Globe size={48} className="text-blue-600" />
              </div>
              <p className="text-gray-600">Loading destinations...</p>
            </div>
          </div>
        ) : filteredDestinations.length === 0 ? (
          <div className="text-center py-12">
            <MapIcon size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg">No destinations found matching your criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDestinations.map(destination => (
              <div
                key={destination._id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition cursor-pointer"
                onClick={() => setSelectedDestination(destination)}
              >
                {/* Image */}
                <div className="relative h-48 bg-gray-300 overflow-hidden flex items-center justify-center">
                  {destination.imageUrl ? (
                    <img
                      src={destination.imageUrl}
                      alt={destination.name}
                      loading="lazy"
                      onError={(e) => {
                        console.error('Image failed to load:', destination.imageUrl, 'Status:', e.target.status);
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = '<div class="flex items-center justify-center h-full"><p class="text-gray-500 text-center">Image unavailable</p></div>';
                      }}
                      onLoad={() => console.log('✓ Image loaded:', destination.name)}
                      className="w-full h-full object-cover hover:scale-105 transition duration-300"
                      style={{ imageRendering: 'auto' }}
                    />
                  ) : (
                    <div className="text-center text-gray-500">
                      <p>No image available</p>
                    </div>
                  )}
                  <div className="absolute top-4 right-4">
                    <span className={`px-3 py-1 rounded-full text-white text-sm font-semibold ${
                      destination.destinationType === 'Domestic' ? 'bg-green-500' : 'bg-purple-500'
                    }`}>
                      {destination.destinationType}
                    </span>
                  </div>
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">
                      {destination.category}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-xl font-bold text-gray-800">{destination.name}</h3>
                    <div className="flex items-center">
                      <Star size={16} className="text-yellow-500 fill-current" />
                      <span className="ml-1 text-sm font-semibold">{destination.rating.average}</span>
                    </div>
                  </div>

                  <div className="flex items-center text-gray-600 mb-3">
                    <MapPin size={16} className="mr-2" />
                    <span className="text-sm">{destination.region}, {destination.country}</span>
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {destination.description}
                  </p>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="flex items-center text-sm text-gray-700">
                      <Clock size={16} className="mr-2 text-blue-500" />
                      <span>{destination.idealDuration.min}-{destination.idealDuration.max} {destination.idealDuration.unit}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-700">
                      <DollarSign size={16} className="mr-2 text-blue-500" />
                      <span>₹{destination.estimatedBudget.min/1000}K - {destination.estimatedBudget.max/1000}K</span>
                    </div>
                  </div>

                  {/* Best Time */}
                  <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-xs font-semibold text-blue-800 mb-1">Best Time: {destination.bestTimeToVisit.months.join(', ')}</p>
                    <p className="text-xs text-blue-700">{destination.bestTimeToVisit.reason}</p>
                  </div>

                  {/* Highlights */}
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-gray-700 mb-2">Top Highlights:</p>
                    <div className="flex flex-wrap gap-2">
                      {destination.highlights.slice(0, 3).map((highlight, idx) => (
                        <span key={idx} className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                          {highlight}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* View Details Button */}
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => setSelectedDestination(destination)}
                      className="bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold transition"
                    >
                      View Details
                    </button>
                    <button 
                      onClick={() => handleBookTrip(destination)}
                      className="bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-semibold transition"
                    >
                      Book Trip
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal for Detailed View */}
        {selectedDestination && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="relative h-64 bg-gray-300 flex items-center justify-center overflow-hidden">
                {selectedDestination.imageUrl ? (
                  <img
                    src={selectedDestination.imageUrl}
                    alt={selectedDestination.name}
                    loading="lazy"
                    onError={(e) => {
                      console.error('Modal image failed to load:', selectedDestination.imageUrl);
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = '<div class="flex items-center justify-center h-full"><p class="text-gray-500">Image unavailable</p></div>';
                    }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center text-gray-500">
                    <p>No image available</p>
                  </div>
                )}
                <button
                  onClick={() => setSelectedDestination(null)}
                  className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white rounded-full p-2"
                >
                  ✕
                </button>
              </div>

              {/* Content */}
              <div className="p-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-3xl font-bold text-gray-800">{selectedDestination.name}</h2>
                  <div className="flex items-center">
                    <Star size={24} className="text-yellow-500 fill-current" />
                    <span className="ml-2 text-xl font-bold">{selectedDestination.rating.average} ({selectedDestination.rating.reviews} reviews)</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center text-gray-700">
                    <MapPin className="mr-2 text-blue-500" />
                    <span>{selectedDestination.region}, {selectedDestination.country}</span>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <span className={`px-3 py-1 rounded-full text-white font-semibold ${
                      selectedDestination.destinationType === 'Domestic' ? 'bg-green-500' : 'bg-purple-500'
                    }`}>
                      {selectedDestination.destinationType}
                    </span>
                  </div>
                </div>

                <p className="text-gray-600 mb-6 leading-relaxed">{selectedDestination.description}</p>

                {/* Key Details */}
                <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-blue-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Duration</p>
                    <p className="text-lg font-semibold">{selectedDestination.idealDuration.min}-{selectedDestination.idealDuration.max} {selectedDestination.idealDuration.unit}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Budget</p>
                    <p className="text-lg font-semibold">₹{selectedDestination.estimatedBudget.min} - ₹{selectedDestination.estimatedBudget.max}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Best Time</p>
                    <p className="text-lg font-semibold">{selectedDestination.bestTimeToVisit.months.slice(0, 2).join(', ')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Category</p>
                    <p className="text-lg font-semibold">{selectedDestination.category}</p>
                  </div>
                </div>

                {/* Highlights */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-3">Top Highlights</h3>
                  <ul className="grid grid-cols-2 gap-2">
                    {selectedDestination.highlights.map((highlight, idx) => (
                      <li key={idx} className="flex items-center text-gray-700">
                        <span className="text-blue-500 mr-2">✓</span>
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Popular Activities */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-3">Popular Activities</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedDestination.popularActivities.map((activity, idx) => (
                      <span key={idx} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                        {activity}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Best For */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-3">Best For</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedDestination.bestFor.map((category, idx) => (
                      <span key={idx} className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                        {category}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Travel Tips */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-3">💡 Travel Tips</h3>
                  <ul className="space-y-2">
                    {selectedDestination.travelTips.map((tip, idx) => (
                      <li key={idx} className="text-gray-700 flex items-start">
                        <span className="text-yellow-500 mr-3">•</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Visa Info */}
                {selectedDestination.visaRequirement && (
                  <div className="mb-6 p-4 bg-yellow-50 rounded-lg">
                    <p className="font-semibold text-gray-800">
                      {selectedDestination.visaRequirement.visaNeeded
                        ? `✓ Visa Required (${selectedDestination.visaRequirement.visaType})`
                        : '✓ No Visa Required (or Visa on Arrival)'}
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setSelectedDestination(null)}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 py-3 rounded-lg font-semibold transition"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => handleBookTrip(selectedDestination)}
                    className="bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold transition flex items-center justify-center gap-2"
                  >
                    <span>📅</span>
                    Book Trip
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Destinations;
