import { useState, useEffect, useContext } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { 
  Search, 
  MapPin, 
  Star, 
  Filter,
  Heart,
  ChevronDown,
  X,
  ImageOff
} from 'lucide-react';

function Places() {
  const { user } = useContext(AuthContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imageErrors, setImageErrors] = useState({});
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: '',
    budget: '',
    rating: '',
    sort: 'popularity'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);

  // Curated high-quality images for popular Indian destinations
  const curatedImages = {
    // Famous Monuments
    'taj mahal': 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=400&h=300&fit=crop',
    'red fort': 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=400&h=300&fit=crop',
    'qutub minar': 'https://images.unsplash.com/photo-1548013146-72479768bada?w=400&h=300&fit=crop',
    'india gate': 'https://images.unsplash.com/photo-1597040663342-45b6af3d91a5?w=400&h=300&fit=crop',
    'gateway of india': 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=400&h=300&fit=crop',
    'hawa mahal': 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=400&h=300&fit=crop',
    'golden temple': 'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=400&h=300&fit=crop',
    'mysore palace': 'https://images.unsplash.com/photo-1600100397608-e2193acf4948?w=400&h=300&fit=crop',
    'amber fort': 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=400&h=300&fit=crop',
    'meenakshi temple': 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=400&h=300&fit=crop',
    
    // Cities
    'jaipur': 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=400&h=300&fit=crop',
    'udaipur': 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=400&h=300&fit=crop',
    'varanasi': 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=400&h=300&fit=crop',
    'delhi': 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=400&h=300&fit=crop',
    'mumbai': 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=400&h=300&fit=crop',
    'kolkata': 'https://images.unsplash.com/photo-1558431382-27e303142255?w=400&h=300&fit=crop',
    'chennai': 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=400&h=300&fit=crop',
    'bangalore': 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=400&h=300&fit=crop',
    'hyderabad': 'https://images.unsplash.com/photo-1603813507806-0d3148583f4e?w=400&h=300&fit=crop',
    
    // Beaches
    'goa': 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400&h=300&fit=crop',
    'kovalam': 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=400&h=300&fit=crop',
    'varkala': 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=400&h=300&fit=crop',
    'andaman': 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop',
    'pondicherry': 'https://images.unsplash.com/photo-1582972236019-ea4af5edd63d?w=400&h=300&fit=crop',
    
    // Hill Stations
    'manali': 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=400&h=300&fit=crop',
    'shimla': 'https://images.unsplash.com/photo-1597074866923-dc0589150f00?w=400&h=300&fit=crop',
    'darjeeling': 'https://images.unsplash.com/photo-1622308644420-b20142dc993c?w=400&h=300&fit=crop',
    'ooty': 'https://images.unsplash.com/photo-1623684225959-c4da12e3c8f5?w=400&h=300&fit=crop',
    'munnar': 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=400&h=300&fit=crop',
    'mussoorie': 'https://images.unsplash.com/photo-1597074866923-dc0589150f00?w=400&h=300&fit=crop',
    'nainital': 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=400&h=300&fit=crop',
    'kodaikanal': 'https://images.unsplash.com/photo-1623684225959-c4da12e3c8f5?w=400&h=300&fit=crop',
    
    // Nature & Wildlife
    'kerala backwaters': 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=400&h=300&fit=crop',
    'ranthambore': 'https://images.unsplash.com/photo-1549366021-9f761d450615?w=400&h=300&fit=crop',
    'jim corbett': 'https://images.unsplash.com/photo-1549366021-9f761d450615?w=400&h=300&fit=crop',
    'kaziranga': 'https://images.unsplash.com/photo-1534567153574-2b12153a87f0?w=400&h=300&fit=crop',
    
    // International (if needed)
    'dubai': 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400&h=300&fit=crop',
    'singapore': 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=400&h=300&fit=crop',
    'thailand': 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=400&h=300&fit=crop',
    'bali': 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=300&fit=crop',
    'maldives': 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=400&h=300&fit=crop',
  };

  // Category-based fallback images
  const categoryImages = {
    'temple': 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=400&h=300&fit=crop',
    'beach': 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop',
    'hill-station': 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=400&h=300&fit=crop',
    'historical': 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=400&h=300&fit=crop',
    'wildlife': 'https://images.unsplash.com/photo-1549366021-9f761d450615?w=400&h=300&fit=crop',
    'adventure': 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=400&h=300&fit=crop',
    'city': 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=400&h=300&fit=crop',
    'lake': 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=400&h=300&fit=crop',
    'waterfall': 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=400&h=300&fit=crop',
    'museum': 'https://images.unsplash.com/photo-1554907984-15263bfd63bd?w=400&h=300&fit=crop',
    'park': 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
    'shopping': 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=400&h=300&fit=crop',
    'restaurant': 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop',
  };

  // Get image URL for a place
  const getPlaceImage = (place) => {
    // If place has stored images, use the first one
    if (place.images && place.images.length > 0 && place.images[0]) {
      return place.images[0];
    }
    
    // Check curated images by place name (case insensitive)
    const placeName = place.name.toLowerCase();
    for (const [key, url] of Object.entries(curatedImages)) {
      if (placeName.includes(key) || key.includes(placeName)) {
        return url;
      }
    }
    
    // Check by city name
    const cityName = place.location?.city?.toLowerCase() || '';
    if (curatedImages[cityName]) {
      return curatedImages[cityName];
    }
    
    // Fallback to category image
    if (categoryImages[place.category]) {
      return categoryImages[place.category];
    }
    
    // Final fallback - Unsplash with specific search
    const searchTerm = encodeURIComponent(`${place.name} india`);
    return `https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400&h=300&fit=crop`;
  };

  // Handle image load error - show fallback
  const handleImageError = (placeId) => {
    setImageErrors(prev => ({ ...prev, [placeId]: true }));
  };

  const openMap = (place) => {
    const query = encodeURIComponent(
      place.location?.address || `${place.name}, ${place.location?.city || ''}, ${place.location?.state || ''}`
    );
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank', 'noopener,noreferrer');
  };

  const budgetOptions = [
    { value: '', label: 'All Budgets' },
    { value: 'free', label: 'Free' },
    { value: 'budget', label: 'Budget' },
    { value: 'moderate', label: 'Moderate' },
    { value: 'expensive', label: 'Expensive' },
    { value: 'luxury', label: 'Luxury' }
  ];

  const sortOptions = [
    { value: 'popularity', label: 'Most Popular' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'newest', label: 'Newest' }
  ];

  const categoryEmojis = {
    'temple': '🛕',
    'beach': '🏖️',
    'hill-station': '⛰️',
    'historical': '🏛️',
    'wildlife': '🦁',
    'adventure': '🎢',
    'city': '🏙️',
    'lake': '🌊',
    'waterfall': '💧',
    'museum': '🏛️',
    'park': '🌳',
    'shopping': '🛍️',
    'restaurant': '🍽️'
  };

  useEffect(() => {
    fetchCategories();
    if (user) fetchFavorites();
  }, [user]);

  useEffect(() => {
    fetchPlaces();
  }, [filters]);

  const fetchCategories = async () => {
    try {
      const res = await axios.get('/places/categories');
      setCategories(res.data.categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchFavorites = async () => {
    try {
      const res = await axios.get('/users/favorites');
      setFavorites(res.data.favoritePlaces?.map(p => p._id) || []);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    }
  };

  const fetchPlaces = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.category) params.append('category', filters.category);
      if (filters.budget) params.append('budget', filters.budget);
      if (filters.rating) params.append('rating', filters.rating);
      params.append('sort', filters.sort);
      params.append('limit', '20');

      const res = await axios.get(`/places?${params.toString()}`);
      setPlaces(res.data.places);
    } catch (error) {
      console.error('Error fetching places:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (placeId) => {
    if (!user) return;
    
    try {
      if (favorites.includes(placeId)) {
        await axios.delete(`/users/favorites/${placeId}`);
        setFavorites(favorites.filter(id => id !== placeId));
      } else {
        await axios.post(`/users/favorites/${placeId}`);
        setFavorites([...favorites, placeId]);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPlaces();
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      budget: '',
      rating: '',
      sort: 'popularity'
    });
  };

  const activeFiltersCount = [filters.category, filters.budget, filters.rating].filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Explore Places</h1>
        <p className="text-gray-600 mt-2">Discover amazing destinations for your next adventure</p>
      </div>

      {/* Search and Filters */}
      <div className="mb-8">
        <form onSubmit={handleSearch} className="flex gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search places, cities, or states..."
              className="input pl-12"
            />
          </div>
          <button type="submit" className="btn-primary">
            Search
          </button>
          <button 
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="btn-outline flex items-center space-x-2 relative"
          >
            <Filter className="h-5 w-5" />
            <span>Filters</span>
            {activeFiltersCount > 0 && (
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-primary-500 text-white text-xs rounded-full flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </form>

        {/* Filter Panel */}
        {showFilters && (
          <div className="card animate-slide-up mb-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-gray-900">Filters</h3>
              <button onClick={clearFilters} className="text-primary-600 text-sm hover:underline">
                Clear All
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="label">Category</label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  className="input"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.name} value={cat.name}>
                      {categoryEmojis[cat.name] || '📍'} {cat.name.replace('-', ' ')} ({cat.count})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Budget</label>
                <select
                  value={filters.budget}
                  onChange={(e) => setFilters({ ...filters, budget: e.target.value })}
                  className="input"
                >
                  {budgetOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Minimum Rating</label>
                <select
                  value={filters.rating}
                  onChange={(e) => setFilters({ ...filters, rating: e.target.value })}
                  className="input"
                >
                  <option value="">Any Rating</option>
                  <option value="4.5">4.5+ Stars</option>
                  <option value="4">4+ Stars</option>
                  <option value="3.5">3.5+ Stars</option>
                  <option value="3">3+ Stars</option>
                </select>
              </div>
              <div>
                <label className="label">Sort By</label>
                <select
                  value={filters.sort}
                  onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
                  className="input"
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilters({ ...filters, category: '' })}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              !filters.category ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          {categories.slice(0, 8).map((cat) => (
            <button
              key={cat.name}
              onClick={() => setFilters({ ...filters, category: cat.name })}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center space-x-1 ${
                filters.category === cat.name 
                  ? 'bg-primary-500 text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <span>{categoryEmojis[cat.name] || '📍'}</span>
              <span className="capitalize">{cat.name.replace('-', ' ')}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
        </div>
      ) : places.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {places.map((place) => (
            <div key={place._id} className="card group hover:-translate-y-2 transition-all duration-300 overflow-hidden">
              {/* Image */}
              <div className="relative h-48 -mx-6 -mt-6 mb-4 overflow-hidden">
                {imageErrors[place._id] ? (
                  <div className="w-full h-full bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center">
                    <div className="text-center">
                      <span className="text-5xl mb-2 block">{categoryEmojis[place.category] || '📍'}</span>
                      <span className="text-gray-500 text-sm">Image unavailable</span>
                    </div>
                  </div>
                ) : (
                  <img 
                    src={getPlaceImage(place)}
                    alt={place.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={() => handleImageError(place._id)}
                    loading="lazy"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                {user && (
                  <button
                    onClick={() => toggleFavorite(place._id)}
                    className={`absolute top-3 right-3 p-2 rounded-full transition-colors ${
                      favorites.includes(place._id)
                        ? 'bg-red-500 text-white'
                        : 'bg-white/80 text-gray-600 hover:bg-white'
                    }`}
                  >
                    <Heart className={`h-5 w-5 ${favorites.includes(place._id) ? 'fill-current' : ''}`} />
                  </button>
                )}
                <span className="absolute bottom-3 left-3 badge bg-white/90 text-gray-800 capitalize">
                  {categoryEmojis[place.category] || '📍'} {place.category.replace('-', ' ')}
                </span>
                <span className="absolute bottom-3 right-3 text-white font-semibold text-lg drop-shadow-lg">
                  {place.name}
                </span>
              </div>

              {/* Content */}
              <div className="flex items-center text-gray-500 text-sm mb-2">
                <MapPin className="h-4 w-4 mr-1" />
                <span>{place.location?.city}, {place.location?.state}</span>
              </div>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">{place.description}</p>

              {/* Footer */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1">
                  <Star className="h-5 w-5 text-amber-400 fill-current" />
                  <span className="font-semibold">{place.rating?.average?.toFixed(1) || 'N/A'}</span>
                  <span className="text-gray-400 text-sm">({place.rating?.count || 0})</span>
                </div>
                <span className={`badge ${
                  place.pricing?.budgetCategory === 'free' ? 'bg-green-100 text-green-800' :
                  place.pricing?.budgetCategory === 'budget' ? 'bg-blue-100 text-blue-800' :
                  place.pricing?.budgetCategory === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-purple-100 text-purple-800'
                }`}>
                  {place.pricing?.budgetCategory === 'free' ? 'Free' :
                   place.pricing?.budgetCategory ? `₹${place.pricing.averageSpend}` : 'Price N/A'}
                </span>
              </div>

              {/* Timings */}
              {place.timings?.bestTimeToVisit && (
                <p className="text-xs text-gray-500 mt-3">
                  Best time: {place.timings.bestTimeToVisit}
                </p>
              )}

              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setSelectedPlace(place)}
                  className="text-sm font-medium text-primary-600 hover:text-primary-700"
                >
                  View details
                </button>
                <button
                  type="button"
                  onClick={() => openMap(place)}
                  className="text-sm font-medium text-gray-600 hover:text-gray-800"
                >
                  Open map
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <MapPin className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No places found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your filters or search query</p>
          <button onClick={clearFilters} className="btn-primary">
            Clear Filters
          </button>
        </div>
      )}

      {selectedPlace && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="relative h-60">
              <img
                src={getPlaceImage(selectedPlace)}
                alt={selectedPlace.name}
                className="w-full h-full object-cover"
                onError={() => handleImageError(selectedPlace._id)}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
              <button
                type="button"
                onClick={() => setSelectedPlace(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white"
              >
                <X className="h-5 w-5 text-gray-700" />
              </button>
              <div className="absolute bottom-4 left-4 text-white">
                <h2 className="text-2xl font-bold">{selectedPlace.name}</h2>
                <p className="text-sm text-white/90 capitalize">{selectedPlace.category.replace('-', ' ')}</p>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-gray-700 leading-relaxed">{selectedPlace.description}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">Location</h3>
                  <p className="text-sm text-gray-600">
                    {selectedPlace.location?.address && `${selectedPlace.location.address}, `}
                    {selectedPlace.location?.city}, {selectedPlace.location?.state}, {selectedPlace.location?.country}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">Timings</h3>
                  <p className="text-sm text-gray-600">
                    {selectedPlace.timings?.openTime && selectedPlace.timings?.closeTime
                      ? `${selectedPlace.timings.openTime} - ${selectedPlace.timings.closeTime}`
                      : 'Timings not available'}
                  </p>
                  {selectedPlace.timings?.bestTimeToVisit && (
                    <p className="text-xs text-gray-500 mt-2">Best time: {selectedPlace.timings.bestTimeToVisit}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedPlace.features?.familyFriendly && <span className="badge bg-blue-100 text-blue-700">Family Friendly</span>}
                {selectedPlace.features?.wheelchairAccessible && <span className="badge bg-green-100 text-green-700">Wheelchair Accessible</span>}
                {selectedPlace.features?.parking && <span className="badge bg-purple-100 text-purple-700">Parking</span>}
                {selectedPlace.features?.foodAvailable && <span className="badge bg-orange-100 text-orange-700">Food Available</span>}
                {selectedPlace.features?.restrooms && <span className="badge bg-cyan-100 text-cyan-700">Restrooms</span>}
                {selectedPlace.features?.petFriendly && <span className="badge bg-pink-100 text-pink-700">Pet Friendly</span>}
              </div>

              {selectedPlace.tags?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedPlace.tags.slice(0, 8).map((tag) => (
                      <span key={tag} className="px-2.5 py-1 rounded-full text-xs bg-gray-100 text-gray-600">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center space-x-2">
                  <Star className="h-5 w-5 text-amber-400 fill-current" />
                  <span className="font-semibold text-gray-900">{selectedPlace.rating?.average?.toFixed(1) || 'N/A'}</span>
                  <span className="text-sm text-gray-500">({selectedPlace.rating?.count || 0} reviews)</span>
                </div>
                <button
                  type="button"
                  onClick={() => openMap(selectedPlace)}
                  className="btn-primary text-sm py-2 px-4"
                >
                  Open in Maps
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Places;
