import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import { 
  Cloud, Sun, CloudRain, Wind, Droplets, Thermometer, 
  MapPin, Navigation, Clock, Plane, Train, Car, Bus,
  Search, RefreshCw, Eye, Umbrella, AlertCircle
} from 'lucide-react';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Map recenter component
const MapRecenter = ({ coords }) => {
  const map = useMap();
  useEffect(() => {
    if (coords) {
      map.setView([coords.lat, coords.lng], 10);
    }
  }, [coords, map]);
  return null;
};

const Weather = () => {
  const [selectedCity, setSelectedCity] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [fromSearch, setFromSearch] = useState('');
  const [toSearch, setToSearch] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [distance, setDistance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('weather');
  const [mapCenter, setMapCenter] = useState({ lat: 20.5937, lng: 78.9629 });
  const [routeCoords, setRouteCoords] = useState([]);

  const fetchWeatherByLocation = async (location) => {
    if (!location) {
      setError('Please enter a location');
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      const [weatherRes, forecastRes] = await Promise.all([
        axios.get(`/weather/search/${encodeURIComponent(location)}`),
        axios.get(`/weather/forecast/search/${encodeURIComponent(location)}`)
      ]);
      
      const weatherData = weatherRes.data;
      const forecastData = forecastRes.data;
      
      if (!weatherData.success) {
        setError(weatherData.message || 'Location not found. Try another search.');
        return;
      }
      
      setSelectedCity(location);
      setSearchInput(location);
      setWeather(weatherData);
      setMapCenter(weatherData.coordinates);
      
      if (forecastData.success) {
        setForecast(forecastData.forecast);
      }
    } catch (error) {
      setError('Error fetching weather. Please try again.');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDistance = async (from = fromCity, to = toCity) => {
    if (!from || !to) {
      setError('Please enter both locations');
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`/weather/distance/search`, {
        params: {
          from: from,
          to: to
        }
      });
      const data = res.data;
      
      if (!data.success) {
        setError(data.message || 'Could not find one or both locations');
        return;
      }

      setDistance(data);
      setFromCity(data.from.city);
      setToCity(data.to.city);
      setFromSearch(data.from.city);
      setToSearch(data.to.city);
      
      // Set route for map
      setRouteCoords(data.routeCoordinates);
      setMapCenter(data.from.coordinates);
    } catch (error) {
      setError('Error calculating distance. Please try again.');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIcon = (condition) => {
    const lowerCondition = condition?.toLowerCase() || '';
    if (lowerCondition.includes('rain')) return <CloudRain className="w-12 h-12 text-blue-500" />;
    if (lowerCondition.includes('cloud')) return <Cloud className="w-12 h-12 text-gray-500" />;
    if (lowerCondition.includes('sunny') || lowerCondition.includes('clear')) return <Sun className="w-12 h-12 text-yellow-500" />;
    return <Sun className="w-12 h-12 text-orange-500" />;
  };

  const getSmallWeatherIcon = (condition) => {
    const lowerCondition = condition?.toLowerCase() || '';
    if (lowerCondition.includes('rain')) return <CloudRain className="w-6 h-6 text-blue-500" />;
    if (lowerCondition.includes('cloud')) return <Cloud className="w-6 h-6 text-gray-500" />;
    return <Sun className="w-6 h-6 text-yellow-500" />;
  };

  const getTravelIcon = (mode) => {
    switch (mode) {
      case 'flight': return <Plane className="w-5 h-5" />;
      case 'train': return <Train className="w-5 h-5" />;
      case 'driving': return <Car className="w-5 h-5" />;
      case 'bus': return <Bus className="w-5 h-5" />;
      default: return <Car className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Weather & Location Assistant
          </h1>
          <p className="text-gray-600">
            Get real-time weather updates, calculate distances, and plan your route
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-full p-1 shadow-lg">
            <button
              onClick={() => setActiveTab('weather')}
              className={`px-6 py-2 rounded-full transition-all ${
                activeTab === 'weather'
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span className="flex items-center gap-2">
                <Cloud className="w-4 h-4" />
                Weather
              </span>
            </button>
            <button
              onClick={() => setActiveTab('distance')}
              className={`px-6 py-2 rounded-full transition-all ${
                activeTab === 'distance'
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span className="flex items-center gap-2">
                <Navigation className="w-4 h-4" />
                Distance & Route
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Controls & Data */}
          <div className="space-y-6">
            {activeTab === 'weather' ? (
              <>
                {/* Weather Search */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Search className="w-5 h-5 text-blue-500" />
                    Search Weather - Any Location
                  </h2>
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder="Enter any city or location (e.g., 'New York', 'Tokyo', 'London')..."
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      onKeyDown={(e) => e.key === 'Enter' && fetchWeatherByLocation(searchInput)}
                    />
                    <button
                      onClick={() => fetchWeatherByLocation(searchInput)}
                      disabled={!searchInput || loading}
                      className="w-full px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <RefreshCw className="w-5 h-5 animate-spin" />
                      ) : (
                        <Search className="w-5 h-5" />
                      )}
                      Get Weather
                    </button>
                    <p className="text-xs text-gray-500 text-center">Works for ANY location worldwide!</p>
                  </div>
                </div>

                {/* Error Message */}
                {error && activeTab === 'weather' && (
                  <div className="bg-red-50 border border-red-200 rounded-2xl shadow-lg p-6 text-red-700">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-semibold">Search Error</h3>
                        <p className="text-sm mt-1">{error}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Current Weather */}
                {weather && (
                  <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl shadow-lg p-6 text-white">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-2xl font-bold">{weather.city}</h3>
                        <p className="text-blue-100">{weather.condition}</p>
                      </div>
                      {getWeatherIcon(weather.condition)}
                    </div>
                    
                    <div className="text-6xl font-bold mb-4">
                      {weather.temp}°C
                    </div>
                    
                    <p className="text-blue-100 mb-6">
                      Feels like {weather.feelsLike}°C
                    </p>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white/20 rounded-xl p-3 backdrop-blur-sm">
                        <div className="flex items-center gap-2 text-blue-100 mb-1">
                          <Droplets className="w-4 h-4" />
                          <span className="text-sm">Humidity</span>
                        </div>
                        <span className="text-xl font-semibold">{weather.humidity}%</span>
                      </div>
                      <div className="bg-white/20 rounded-xl p-3 backdrop-blur-sm">
                        <div className="flex items-center gap-2 text-blue-100 mb-1">
                          <Wind className="w-4 h-4" />
                          <span className="text-sm">Wind</span>
                        </div>
                        <span className="text-xl font-semibold">{weather.wind} km/h</span>
                      </div>
                      <div className="bg-white/20 rounded-xl p-3 backdrop-blur-sm">
                        <div className="flex items-center gap-2 text-blue-100 mb-1">
                          <Eye className="w-4 h-4" />
                          <span className="text-sm">Visibility</span>
                        </div>
                        <span className="text-xl font-semibold">{weather.visibility} km</span>
                      </div>
                      <div className="bg-white/20 rounded-xl p-3 backdrop-blur-sm">
                        <div className="flex items-center gap-2 text-blue-100 mb-1">
                          <Thermometer className="w-4 h-4" />
                          <span className="text-sm">Last Updated</span>
                        </div>
                        <span className="text-sm font-semibold">
                          {new Date(weather.lastUpdated).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 5-Day Forecast */}
                {forecast.length > 0 && (
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">5-Day Forecast</h3>
                    <div className="space-y-3">
                      {forecast.map((day, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all"
                        >
                          <div className="flex items-center gap-3">
                            {getSmallWeatherIcon(day.condition)}
                            <div>
                              <p className="font-medium text-gray-800">{day.dayName}</p>
                              <p className="text-sm text-gray-500">{day.condition}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-800">
                              {day.tempHigh}° / {day.tempLow}°
                            </p>
                            <p className="text-sm text-blue-500">
                              <Droplets className="w-3 h-3 inline mr-1" />
                              {day.rainChance}%
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                {/* Distance Calculator */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Navigation className="w-5 h-5 text-blue-500" />
                    Calculate Distance & Route - Any Locations
                  </h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">
                        <MapPin className="w-4 h-4 inline mr-1 text-green-500" />
                        From (Any Location)
                      </label>
                      <input
                        type="text"
                        value={fromSearch}
                        onChange={(e) => setFromSearch(e.target.value)}
                        placeholder="e.g., 'Tokyo', 'New York', 'Mumbai'..."
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">
                        <MapPin className="w-4 h-4 inline mr-1 text-red-500" />
                        To (Any Location)
                      </label>
                      <input
                        type="text"
                        value={toSearch}
                        onChange={(e) => setToSearch(e.target.value)}
                        placeholder="e.g., 'London', 'Sydney', 'Dubai'..."
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                    
                    <button
                      onClick={() => fetchDistance(fromSearch, toSearch)}
                      disabled={!fromSearch || !toSearch || loading}
                      className="w-full px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <RefreshCw className="w-5 h-5 animate-spin" />
                      ) : (
                        <Navigation className="w-5 h-5" />
                      )}
                      Calculate Route
                    </button>
                    <p className="text-xs text-gray-500 text-center">Works for ANY locations worldwide!</p>
                  </div>
                </div>

                {/* Error Message */}
                {error && activeTab === 'distance' && (
                  <div className="bg-red-50 border border-red-200 rounded-2xl shadow-lg p-6 text-red-700">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-semibold">Route Error</h3>
                        <p className="text-sm mt-1">{error}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Distance Results */}
                {distance && (
                  <>
                    <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl shadow-lg p-6 text-white">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="text-green-100">From</p>
                          <h3 className="text-xl font-bold">{distance.from.city}</h3>
                        </div>
                        <Navigation className="w-8 h-8 text-green-200" />
                        <div className="text-right">
                          <p className="text-green-100">To</p>
                          <h3 className="text-xl font-bold">{distance.to.city}</h3>
                        </div>
                      </div>
                      
                      <div className="bg-white/20 rounded-xl p-4 text-center backdrop-blur-sm">
                        <p className="text-green-100 mb-1">Total Distance</p>
                        <p className="text-4xl font-bold">{distance.distance.km} km</p>
                        <p className="text-green-200">({distance.distance.miles} miles)</p>
                      </div>
                    </div>

                    {/* Travel Options */}
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-blue-500" />
                        Travel Options & Budget
                      </h3>
                      <div className="space-y-3">
                        {distance.travelOptions.map((option, index) => (
                          <div
                            key={index}
                            className="p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border-l-4 border-blue-500 hover:shadow-md transition-all"
                          >
                            {/* Header - Mode, Time, and Cost */}
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                                  {getTravelIcon(option.mode)}
                                </div>
                                <div>
                                  <p className="font-semibold capitalize text-gray-900">{option.mode}</p>
                                  <p className="text-xs text-gray-500">{option.speed} • {option.comfort}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-gray-500">Duration</p>
                                <p className="text-xl font-bold text-blue-600">{option.time}</p>
                              </div>
                            </div>

                            {/* Budget Section */}
                            <div className="bg-white rounded-lg p-3 mb-3">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <p className="text-xs text-gray-500 mb-1">Total Cost</p>
                                  <p className="text-2xl font-bold text-green-600">₹{option.cost.toLocaleString()}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-gray-500 mb-1">Per Km</p>
                                  <p className="text-2xl font-bold text-orange-600">₹{option.costPerKm}</p>
                                </div>
                              </div>
                            </div>

                            {/* Notes */}
                            <p className="text-xs text-gray-600 italic">{option.notes}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </div>

          {/* Right Panel - Map */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden h-[600px]">
            <div className="p-4 bg-gray-50 border-b">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-500" />
                Interactive Map
              </h3>
            </div>
            <MapContainer
              center={[mapCenter.lat, mapCenter.lng]}
              zoom={5}
              style={{ height: 'calc(100% - 56px)', width: '100%' }}
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapRecenter coords={mapCenter} />
              
              {/* Weather marker */}
              {weather && activeTab === 'weather' && (
                <Marker position={[weather.coordinates.lat, weather.coordinates.lng]}>
                  <Popup>
                    <div className="text-center">
                      <strong>{weather.city}</strong>
                      <br />
                      {weather.temp}°C - {weather.condition}
                    </div>
                  </Popup>
                </Marker>
              )}
              
              {/* Route markers and line */}
              {distance && activeTab === 'distance' && (
                <>
                  <Marker position={[distance.from.coordinates.lat, distance.from.coordinates.lng]}>
                    <Popup>
                      <strong>From: {distance.from.city}</strong>
                    </Popup>
                  </Marker>
                  <Marker position={[distance.to.coordinates.lat, distance.to.coordinates.lng]}>
                    <Popup>
                      <strong>To: {distance.to.city}</strong>
                    </Popup>
                  </Marker>
                  {routeCoords.length === 2 && (
                    <Polyline
                      positions={routeCoords}
                      color="blue"
                      weight={3}
                      dashArray="10, 10"
                    />
                  )}
                </>
              )}
            </MapContainer>
          </div>
        </div>

        {/* Quick Weather Cards */}
        <div className="mt-8">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Popular Destinations</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {['Dubai', 'Singapore', 'Bangkok', 'Paris', 'London', 'Goa'].map((city) => (
              <button
                key={city}
                onClick={() => {
                  setActiveTab('weather');
                  setTimeout(() => fetchWeatherByLocation(city), 100);
                }}
                className="p-4 bg-white rounded-xl shadow hover:shadow-lg transition-all text-center group"
              >
                <div className="w-10 h-10 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-500 transition-all">
                  <MapPin className="w-5 h-5 text-blue-500 group-hover:text-white" />
                </div>
                <p className="font-medium text-gray-800">{city}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Weather;
