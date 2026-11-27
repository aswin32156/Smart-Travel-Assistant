const express = require('express');
const router = express.Router();
const axios = require('axios');

/**
 * Geocode a location name to get coordinates
 * Uses OpenStreetMap Nominatim API (free, no key needed)
 */
const geocodeLocation = async (locationName) => {
  try {
    const res = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: locationName,
        format: 'json',
        limit: 1
      },
      headers: {
        'User-Agent': 'SmartTravelAssistant/1.0'
      }
    });
    
    if (res.data && res.data.length > 0) {
      const location = res.data[0];
      return {
        name: location.display_name,
        lat: parseFloat(location.lat),
        lng: parseFloat(location.lon),
        city: location.address?.city || location.address?.town || location.address?.village || locationName
      };
    }
    return null;
  } catch (error) {
    console.error('Geocoding error:', error.message);
    return null;
  }
};

/**
 * Get real weather data from OpenMeteo API (free, no key needed)
 */
const getRealWeatherData = async (lat, lng, locationName) => {
  try {
    const res = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: lat,
        longitude: lng,
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,visibility',
        hourly: 'temperature_2m,precipitation_probability,weather_code',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max',
        timezone: 'auto',
        forecast_days: 5
      }
    });

    const current = res.data.current;
    const daily = res.data.daily;
    
    // Weather code interpretation
    const weatherDescriptions = {
      0: 'Clear Sky',
      1: 'Partly Cloudy',
      2: 'Cloudy',
      3: 'Overcast',
      45: 'Foggy',
      48: 'Foggy',
      51: 'Light Rain',
      53: 'Moderate Rain',
      55: 'Heavy Rain',
      61: 'Light Rain',
      63: 'Moderate Rain',
      65: 'Heavy Rain',
      71: 'Light Snow',
      73: 'Moderate Snow',
      75: 'Heavy Snow',
      77: 'Snow',
      80: 'Light Showers',
      81: 'Moderate Showers',
      82: 'Heavy Showers',
      85: 'Light Snow Showers',
      86: 'Heavy Snow Showers',
      95: 'Thunderstorm',
      96: 'Thunderstorm with Hail',
      99: 'Thunderstorm with Hail'
    };

    const condition = weatherDescriptions[current.weather_code] || 'Unknown';

    return {
      city: locationName,
      temp: Math.round(current.temperature_2m),
      feelsLike: Math.round(current.apparent_temperature),
      humidity: current.relative_humidity_2m,
      condition: condition,
      wind: Math.round(current.wind_speed_10m),
      visibility: Math.round(current.visibility / 1000), // Convert to km
      coordinates: { lat, lng },
      lastUpdated: new Date(current.time).toISOString()
    };
  } catch (error) {
    console.error('Weather API error:', error.message);
    return null;
  }
};

/**
 * Get 5-day forecast
 */
const getForecast = async (lat, lng) => {
  try {
    const res = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: lat,
        longitude: lng,
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max',
        timezone: 'auto',
        forecast_days: 5
      }
    });

    const daily = res.data.daily;
    const weatherDescriptions = {
      0: 'Sunny',
      1: 'Partly Cloudy',
      2: 'Cloudy',
      3: 'Overcast',
      45: 'Foggy',
      51: 'Light Rain',
      55: 'Heavy Rain',
      61: 'Rain',
      65: 'Heavy Rain',
      71: 'Snow',
      80: 'Showers',
      95: 'Thunderstorm'
    };

    return daily.time.map((date, index) => ({
      date: date,
      dayName: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
      tempHigh: Math.round(daily.temperature_2m_max[index]),
      tempLow: Math.round(daily.temperature_2m_min[index]),
      condition: weatherDescriptions[daily.weather_code[index]] || 'Unknown',
      rainChance: daily.precipitation_probability_max[index],
      precipitation: Math.round(daily.precipitation_sum[index] * 10) / 10,
      wind: Math.round(daily.wind_speed_10m_max[index])
    }));
  } catch (error) {
    console.error('Forecast API error:', error.message);
    return [];
  }
};

/**
 * Calculate distance between two coordinates
 */
const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c); // Distance in km
};

/**
 * GET /api/weather/search/:location
 * Search and get weather for ANY location in the world
 */
router.get('/search/:location', async (req, res) => {
  try {
    const location = req.params.location;
    
    // Geocode the location
    const geolocation = await geocodeLocation(location);
    if (!geolocation) {
      return res.status(404).json({
        success: false,
        message: `Location "${location}" not found. Try searching for a city or place name.`
      });
    }

    // Get real weather data
    const weatherData = await getRealWeatherData(geolocation.lat, geolocation.lng, geolocation.city);
    if (!weatherData) {
      return res.status(500).json({
        success: false,
        message: 'Could not fetch weather data'
      });
    }

    res.status(200).json({
      success: true,
      ...weatherData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching weather',
      error: error.message
    });
  }
});

/**
 * GET /api/weather/forecast/search/:location
 * Get 5-day forecast for ANY location
 */
router.get('/forecast/search/:location', async (req, res) => {
  try {
    const location = req.params.location;
    
    // Geocode the location
    const geolocation = await geocodeLocation(location);
    if (!geolocation) {
      return res.status(404).json({
        success: false,
        message: `Location "${location}" not found`
      });
    }

    // Get forecast
    const forecast = await getForecast(geolocation.lat, geolocation.lng);

    res.status(200).json({
      success: true,
      location: geolocation.city,
      coordinates: { lat: geolocation.lat, lng: geolocation.lng },
      forecast: forecast
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching forecast',
      error: error.message
    });
  }
});

/**
 * GET /api/weather/distance/search
 * Calculate distance and get route between ANY two locations
 */
router.get('/distance/search', async (req, res) => {
  try {
    const { from, to } = req.query;

    if (!from || !to) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both "from" and "to" location parameters'
      });
    }

    // Geocode both locations
    const [fromGeo, toGeo] = await Promise.all([
      geocodeLocation(from),
      geocodeLocation(to)
    ]);

    if (!fromGeo || !toGeo) {
      return res.status(404).json({
        success: false,
        message: 'One or both locations could not be found'
      });
    }

    // Calculate distance
    const distance = calculateDistance(fromGeo.lat, fromGeo.lng, toGeo.lat, toGeo.lng);

    // Get weather for both locations
    const [fromWeather, toWeather] = await Promise.all([
      getRealWeatherData(fromGeo.lat, fromGeo.lng, fromGeo.city),
      getRealWeatherData(toGeo.lat, toGeo.lng, toGeo.city)
    ]);

    // Estimate travel times for different modes
    const estimateTravelTime = (km) => {
      const times = {
        flight: Math.round(km / 900 * 60 + 120), // minutes (900 km/hr + 2hr boarding)
        train: Math.round(km / 60 * 60), // minutes (60 km/hr)
        bus: Math.round(km / 50 * 60), // minutes (50 km/hr)
        car: Math.round(km / 80 * 60) // minutes (80 km/hr)
      };
      return times;
    };

    // Estimate travel costs for different modes
    const estimateTravelCost = (km) => {
      const costs = {
        flight: Math.round((km / 1.6) * 5 * 100) / 100, // ₹5 per km (approx)
        train: Math.round((km / 1.6) * 2 * 100) / 100, // ₹2 per km (approx) 
        bus: Math.round((km / 1.6) * 1.2 * 100) / 100, // ₹1.2 per km (approx)
        car: Math.round((km / 1.6) * 8 * 100) / 100 // ₹8 per km (fuel + maintenance)
      };
      return costs;
    };

    // Convert travel times to travel options array for frontend
    const travelTimes = estimateTravelTime(distance);
    const travelCosts = estimateTravelCost(distance);
    const formatTime = (minutes) => {
      if (minutes < 60) return `${minutes} min`;
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    };

    const travelOptions = [
      { 
        mode: 'flight', 
        time: formatTime(travelTimes.flight),
        cost: Math.round(travelCosts.flight),
        costPerKm: Math.round(travelCosts.flight / distance * 100) / 100,
        comfort: '⭐⭐⭐⭐⭐',
        speed: 'Fastest',
        notes: 'Includes flight cost, does not include airport transfers'
      },
      { 
        mode: 'train', 
        time: formatTime(travelTimes.train),
        cost: Math.round(travelCosts.train),
        costPerKm: Math.round(travelCosts.train / distance * 100) / 100,
        comfort: '⭐⭐⭐⭐',
        speed: 'Fast',
        notes: 'Comfortable and economical for long distances'
      },
      { 
        mode: 'bus', 
        time: formatTime(travelTimes.bus),
        cost: Math.round(travelCosts.bus),
        costPerKm: Math.round(travelCosts.bus / distance * 100) / 100,
        comfort: '⭐⭐⭐',
        speed: 'Moderate',
        notes: 'Most economical option'
      },
      { 
        mode: 'car', 
        time: formatTime(travelTimes.car),
        cost: Math.round(travelCosts.car),
        costPerKm: Math.round(travelCosts.car / distance * 100) / 100,
        comfort: '⭐⭐⭐⭐',
        speed: 'Moderate',
        notes: 'Includes fuel and vehicle maintenance'
      }
    ];

    res.status(200).json({
      success: true,
      from: {
        city: fromGeo.city,
        coordinates: { lat: fromGeo.lat, lng: fromGeo.lng },
        weather: fromWeather
      },
      to: {
        city: toGeo.city,
        coordinates: { lat: toGeo.lat, lng: toGeo.lng },
        weather: toWeather
      },
      distance: {
        km: distance,
        miles: Math.round(distance * 0.621371)
      },
      travelOptions: travelOptions,
      routeCoordinates: [
        [fromGeo.lat, fromGeo.lng],
        [toGeo.lat, toGeo.lng]
      ]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error calculating distance',
      error: error.message
    });
  }
});

module.exports = router;
