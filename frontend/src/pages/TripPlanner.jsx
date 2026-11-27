import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { 
  MapPin, 
  Calendar, 
  Wallet, 
  Users, 
  Plane,
  Car,
  Train,
  Bus,
  Bike,
  ArrowRight,
  Sparkles,
  AlertCircle,
  CheckCircle,
  Info,
  Zap,
  Sun,
  Cloud,
  Droplets
} from 'lucide-react';

function TripPlanner() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [formData, setFormData] = useState({
    destination: searchParams.get('destination') || '',
    startDate: '',
    endDate: '',
    budget: '',
    numberOfPeople: 1,
    tripType: 'solo',
    travelMode: 'mixed'
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [destinationDetails, setDestinationDetails] = useState(null);
  const [budgetError, setBudgetError] = useState('');
  const [seasonalSuggestions, setSeasonalSuggestions] = useState([]);
  const [currentSeason, setCurrentSeason] = useState(null);
  const [allDestinations, setAllDestinations] = useState([]);

  const tripTypes = [
    { value: 'solo', label: 'Solo', icon: '🧭' },
    { value: 'couple', label: 'Couple', icon: '💑' },
    { value: 'family', label: 'Family', icon: '👨‍👩‍👧‍👦' },
    { value: 'friends', label: 'Friends', icon: '👥' },
    { value: 'business', label: 'Business', icon: '💼' },
  ];

  const travelModes = [
    { value: 'flight', label: 'Flight', icon: Plane },
    { value: 'train', label: 'Train', icon: Train },
    { value: 'bus', label: 'Bus', icon: Bus },
    { value: 'car', label: 'Car', icon: Car },
    { value: 'bike', label: 'Bike', icon: Bike },
    { value: 'mixed', label: 'Mixed', icon: ArrowRight },
  ];

  const popularDestinations = ['Goa', 'Jaipur', 'Munnar', 'Udaipur', 'Shimla', 'Manali'];

  // Function to detect season from date
  const detectSeason = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const month = date.getMonth() + 1; // 1-12

    if (month >= 3 && month <= 5) return 'spring';
    if (month >= 6 && month <= 8) return 'monsoon';
    if (month >= 9 && month <= 11) return 'autumn';
    return 'winter';
  };

  // Function to get season emoji and name
  const getSeasonInfo = (season) => {
    const seasons = {
      spring: { icon: '🌸', name: 'Spring', color: 'text-green-600', bg: 'bg-green-50' },
      monsoon: { icon: '🌧️', name: 'Monsoon', color: 'text-blue-600', bg: 'bg-blue-50' },
      autumn: { icon: '🍂', name: 'Autumn', color: 'text-amber-600', bg: 'bg-amber-50' },
      winter: { icon: '❄️', name: 'Winter', color: 'text-cyan-600', bg: 'bg-cyan-50' }
    };
    return seasons[season] || seasons.spring;
  };

  // Function to check if destination is good for season
  const isDestinationGoodForSeason = (destination, season) => {
    if (!destination.bestTimeToVisit?.months || destination.bestTimeToVisit.months.length === 0) return false;
    const bestMonths = destination.bestTimeToVisit.months.map(m => m.toLowerCase());
    
    const seasonMonthMap = {
      spring: ['march', 'april', 'may'],
      monsoon: ['june', 'july', 'august'],
      autumn: ['september', 'october', 'november'],
      winter: ['december', 'january', 'february']
    };

    const seasonMonths = seasonMonthMap[season] || [];
    return bestMonths.some(month => seasonMonths.some(sm => sm.includes(month.substring(0, 3))));
  };

  // Fetch all destinations on component mount
  useEffect(() => {
    const fetchAllDestinations = async () => {
      try {
        const res = await axios.get('/destinations');
        setAllDestinations(res.data.data || []);
      } catch (err) {
        console.error('Error fetching destinations:', err);
      }
    };
    fetchAllDestinations();
  }, []);

  // Update seasonal suggestions when dates change
  useEffect(() => {
    const season = detectSeason(formData.startDate);
    setCurrentSeason(season);

    if (season && allDestinations.length > 0) {
      const suggestions = allDestinations
        .filter(dest => isDestinationGoodForSeason(dest, season))
        .slice(0, 4);
      setSeasonalSuggestions(suggestions);
    } else {
      setSeasonalSuggestions([]);
    }
  }, [formData.startDate, allDestinations]);

  // Fetch destination details to get minimum budget
  useEffect(() => {
    if (formData.destination) {
      const fetchDestinationDetails = async () => {
        try {
          const res = await axios.get(`/destinations/name/${formData.destination}`);
          setDestinationDetails(res.data.destination);
          setBudgetError('');
        } catch (err) {
          console.error('Error fetching destination:', err);
          setDestinationDetails(null);
        }
      };
      fetchDestinationDetails();
    }
  }, [formData.destination]);

  // Calculate budget based on multiple factors
  const calculateBudget = () => {
    if (!formData.startDate || !formData.endDate || !destinationDetails?.estimatedBudget) {
      return null;
    }

    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

    if (days <= 0) return null;

    const numPeople = formData.numberOfPeople;

    // ===== 1. TRANSPORTATION COST =====
    // Base on travel mode and number of people
    const travelModeTransportCost = {
      flight: { perPerson: 3000 }, // Flight ticket + local travel
      train: { perPerson: 1500 },   // Train ticket + local travel
      bus: { perPerson: 800 },      // Bus ticket + local travel
      car: { perPerson: 1200 },     // Car rental cost per person
      bike: { perPerson: 500 },     // Bike rental
      mixed: { perPerson: 1800 }    // Average of mixed transport
    };
    const transportPerPerson = travelModeTransportCost[formData.travelMode]?.perPerson || 1500;
    const transportationCost = transportPerPerson * numPeople;

    // ===== 2. ACCOMMODATION COST =====
    // Based on trip type and duration
    const accommodationRates = {
      solo: { perNight: 1200 },           // Budget hotel for 1 person
      couple: { perNight: 1500 },         // Budget double room
      family: { perNight: 3000 },         // 2 rooms or family room
      friends: { perNight: 2000 },        // Shared accommodation
      business: { perNight: 4000 }        // Mid-range hotel
    };
    const accommPerNight = accommodationRates[formData.tripType]?.perNight || 1500;
    const accommodationCost = accommPerNight * (days - 1); // -1 because last day checkout

    // ===== 3. FOOD COST =====
    // Breakfast: 200, Lunch: 300-400, Dinner: 300-400, Snacks: 150 = ~1000-1200 per person
    const foodPerPersonPerDay = 1000;
    const foodCost = foodPerPersonPerDay * numPeople * days;

    // ===== 4. SIGHTSEEING COST =====
    // Entry fees, guide charges, etc.
    const sightseeingPerPersonPerDay = 300; // Average entry fee
    const sightseeingCost = sightseeingPerPersonPerDay * numPeople * days;

    // ===== 5. SHOPPING & MISCELLANEOUS =====
    // Souvenirs, local items, tips, emergencies
    const shoppingPerPerson = Math.min(2000, days * 300); // Max 2000 per person
    const shoppingCost = shoppingPerPerson * numPeople;

    // ===== TOTAL BUDGET =====
    const totalBudget = Math.ceil(
      transportationCost + accommodationCost + foodCost + sightseeingCost + shoppingCost
    );

    // Ensure it meets minimum destination budget if available
    const minDestinationBudget = destinationDetails?.estimatedBudget?.min || 0;
    const finalBudget = Math.max(totalBudget, minDestinationBudget);

    return {
      calculatedBudget: finalBudget,
      days,
      totalPeople: numPeople,
      breakdown: {
        transportation: Math.ceil(transportationCost),
        accommodation: Math.ceil(accommodationCost),
        food: Math.ceil(foodCost),
        sightseeing: Math.ceil(sightseeingCost),
        shopping: Math.ceil(shoppingCost)
      },
      perPersonTotal: Math.ceil(totalBudget / numPeople),
      minDestinationBudget
    };
  };

  const budgetCalculation = calculateBudget();

  // Auto-apply calculated budget whenever it changes (including when travelers count changes)
  useEffect(() => {
    if (budgetCalculation) {
      setFormData(prev => ({ ...prev, budget: budgetCalculation.calculatedBudget.toString() }));
    }
  }, [budgetCalculation?.calculatedBudget, formData.numberOfPeople, formData.travelMode, formData.tripType]);

  // Validate budget whenever it changes or destination changes
  useEffect(() => {
    if (formData.budget && destinationDetails?.estimatedBudget?.min) {
      if (parseInt(formData.budget) < destinationDetails.estimatedBudget.min) {
        setBudgetError(`Budget must be at least ₹${destinationDetails.estimatedBudget.min} for ${formData.destination}`);
      } else {
        setBudgetError('');
      }
    }
  }, [formData.budget, destinationDetails, formData.destination]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      setError('End date must be after start date');
      return;
    }

    // Check budget validation
    if (budgetError) {
      setError(budgetError);
      return;
    }

    if (destinationDetails?.estimatedBudget?.min && parseInt(formData.budget) < destinationDetails.estimatedBudget.min) {
      setError(`Your budget of ₹${formData.budget} is not enough. Minimum required for ${formData.destination} is ₹${destinationDetails.estimatedBudget.min}`);
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post('/trips', formData);
      navigate(`/trip/${res.data.trip._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create trip. Please try again.');
      setLoading(false);
    }
  };

  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mb-4">
          <Sparkles className="h-8 w-8 text-primary-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Plan Your Trip</h1>
        <p className="text-gray-600 mt-2">
          Fill in the details and we'll create a personalized itinerary for you
        </p>
      </div>

      {/* Form */}
      <div className="card">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2 text-red-700">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Destination */}
          <div>
            <label className="label">
              <MapPin className="h-4 w-4 inline mr-1" />
              Destination
            </label>
            <input
              type="text"
              value={formData.destination}
              onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
              placeholder="Where do you want to go?"
              required
              className="input"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {popularDestinations.map((dest) => (
                <button
                  key={dest}
                  type="button"
                  onClick={() => setFormData({ ...formData, destination: dest })}
                  className={`px-3 py-1 rounded-full text-sm transition-colors ${
                    formData.destination === dest
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {dest}
                </button>
              ))}
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">
                <Calendar className="h-4 w-4 inline mr-1" />
                Start Date
              </label>
              <input
                type="date"
                value={formData.startDate}
                min={getTodayDate()}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                required
                className="input"
              />
            </div>
            <div>
              <label className="label">
                <Calendar className="h-4 w-4 inline mr-1" />
                End Date
              </label>
              <input
                type="date"
                value={formData.endDate}
                min={formData.startDate || getTodayDate()}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                required
                className="input"
              />
            </div>
          </div>

          {/* Seasonal Suggestions */}
          {currentSeason && seasonalSuggestions.length > 0 && (
            <div className={`p-4 rounded-lg border ${getSeasonInfo(currentSeason).bg} border-opacity-30`}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">{getSeasonInfo(currentSeason).icon}</span>
                <div>
                  <p className="font-semibold text-gray-900">
                    Perfect {getSeasonInfo(currentSeason).name} Destinations
                  </p>
                  <p className="text-sm text-gray-600">Best places to visit during this season</p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {seasonalSuggestions.map((dest) => (
                  <button
                    key={dest._id}
                    type="button"
                    onClick={() => setFormData({ ...formData, destination: dest.name })}
                    className={`p-2 rounded-lg text-left transition-all border ${
                      formData.destination === dest.name
                        ? 'bg-primary-500 text-white border-primary-500'
                        : `${getSeasonInfo(currentSeason).bg} text-gray-800 border-gray-300 hover:border-primary-500 hover:shadow-md`
                    }`}
                  >
                    <p className="text-sm font-semibold truncate">{dest.name}</p>
                    <p className="text-xs opacity-75 truncate">{dest.category}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Budget and People */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">
                <Wallet className="h-4 w-4 inline mr-1" />
                Total Budget (₹)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  placeholder="Enter your budget"
                  min="1000"
                  required
                  className={`input flex-1 ${budgetError ? 'border-red-500 focus:ring-red-500' : ''}`}
                />
                {budgetCalculation && (
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, budget: budgetCalculation.calculatedBudget.toString() }))}
                    className="btn-primary-outline px-4 py-2 whitespace-nowrap"
                    title="Auto-calculate budget based on days and travelers"
                  >
                    Auto-Calculate
                  </button>
                )}
              </div>

              {/* Budget Calculation Breakdown */}
              {budgetCalculation && (
                <div className="mt-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg">
                  <p className="text-sm font-bold text-green-900 mb-3 flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    Detailed Budget Breakdown
                  </p>
                  
                  {/* Main Total */}
                  <div className="bg-white rounded p-3 mb-3 border-2 border-green-400">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-600">Total Budget</p>
                        <p className="text-2xl font-bold text-green-600">₹{budgetCalculation.calculatedBudget.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600">Per Person</p>
                        <p className="text-2xl font-bold text-green-600">₹{budgetCalculation.perPersonTotal.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>

                  {/* Category Breakdown */}
                  <div className="space-y-2 text-sm mb-3">
                    {/* Transportation */}
                    <div className="flex items-center gap-2 p-3 bg-white rounded border border-green-100 hover:shadow-md transition-shadow">
                      <div className="text-2xl">✈️</div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">Transportation</p>
                        <p className="text-xs text-gray-500">{formData.travelMode} • {budgetCalculation.totalPeople} person(s)</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">₹{budgetCalculation.breakdown.transportation.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">{((budgetCalculation.breakdown.transportation / budgetCalculation.calculatedBudget) * 100).toFixed(0)}%</p>
                      </div>
                    </div>

                    {/* Accommodation */}
                    <div className="flex items-center gap-2 p-3 bg-white rounded border border-green-100 hover:shadow-md transition-shadow">
                      <div className="text-2xl">🏨</div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">Accommodation</p>
                        <p className="text-xs text-gray-500">{budgetCalculation.days - 1} nights</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">₹{budgetCalculation.breakdown.accommodation.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">{((budgetCalculation.breakdown.accommodation / budgetCalculation.calculatedBudget) * 100).toFixed(0)}%</p>
                      </div>
                    </div>

                    {/* Food */}
                    <div className="flex items-center gap-2 p-3 bg-white rounded border border-green-100 hover:shadow-md transition-shadow">
                      <div className="text-2xl">🍽️</div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">Food & Dining</p>
                        <p className="text-xs text-gray-500">~₹1000/person/day</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">₹{budgetCalculation.breakdown.food.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">{((budgetCalculation.breakdown.food / budgetCalculation.calculatedBudget) * 100).toFixed(0)}%</p>
                      </div>
                    </div>

                    {/* Sightseeing */}
                    <div className="flex items-center gap-2 p-3 bg-white rounded border border-green-100 hover:shadow-md transition-shadow">
                      <div className="text-2xl">🎫</div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">Sightseeing & Activities</p>
                        <p className="text-xs text-gray-500">Entry fees, guides</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">₹{budgetCalculation.breakdown.sightseeing.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">{((budgetCalculation.breakdown.sightseeing / budgetCalculation.calculatedBudget) * 100).toFixed(0)}%</p>
                      </div>
                    </div>

                    {/* Shopping */}
                    <div className="flex items-center gap-2 p-3 bg-white rounded border border-green-100 hover:shadow-md transition-shadow">
                      <div className="text-2xl">🛍️</div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">Shopping & Misc</p>
                        <p className="text-xs text-gray-500">Souvenirs, tips, emergencies</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">₹{budgetCalculation.breakdown.shopping.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">{((budgetCalculation.breakdown.shopping / budgetCalculation.calculatedBudget) * 100).toFixed(0)}%</p>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-green-700 italic px-3">
                    💡 Based on realistic costs for {budgetCalculation.days} days with {budgetCalculation.totalPeople} {budgetCalculation.totalPeople > 1 ? 'travelers' : 'traveler'}
                  </p>
                </div>
              )}

              {destinationDetails?.estimatedBudget?.min && (
                <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-2">
                  <Info className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-700">
                    <p className="font-semibold">Minimum Budget Required</p>
                    <p>₹{destinationDetails.estimatedBudget.min} for {formData.destination}</p>
                  </div>
                </div>
              )}
              {budgetError && (
                <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{budgetError}</p>
                </div>
              )}
              {formData.budget && !budgetError && destinationDetails?.estimatedBudget?.min && (
                <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-green-700">Budget is sufficient!</p>
                </div>
              )}
            </div>
            <div>
              <label className="label">
                <Users className="h-4 w-4 inline mr-1" />
                Number of People
              </label>
              <input
                type="number"
                value={formData.numberOfPeople}
                onChange={(e) => setFormData({ ...formData, numberOfPeople: parseInt(e.target.value) })}
                min="1"
                max="20"
                required
                className="input"
              />
            </div>
          </div>

          {/* Trip Type */}
          <div>
            <label className="label">Trip Type</label>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
              {tripTypes.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, tripType: type.value })}
                  className={`p-3 rounded-xl border-2 text-center transition-all ${
                    formData.tripType === type.value
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="text-2xl block mb-1">{type.icon}</span>
                  <span className={`text-sm font-medium ${
                    formData.tripType === type.value ? 'text-primary-700' : 'text-gray-600'
                  }`}>
                    {type.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Travel Mode */}
          <div>
            <label className="label">Preferred Travel Mode</label>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {travelModes.map((mode) => (
                <button
                  key={mode.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, travelMode: mode.value })}
                  className={`p-3 rounded-xl border-2 text-center transition-all ${
                    formData.travelMode === mode.value
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <mode.icon className={`h-6 w-6 mx-auto mb-1 ${
                    formData.travelMode === mode.value ? 'text-primary-600' : 'text-gray-500'
                  }`} />
                  <span className={`text-xs font-medium ${
                    formData.travelMode === mode.value ? 'text-primary-700' : 'text-gray-600'
                  }`}>
                    {mode.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center space-x-2 py-4"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                <span>Generating Your Itinerary...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                <span>Generate Trip Plan</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Tips */}
      <div className="mt-8 p-6 bg-primary-50 rounded-xl">
        <h3 className="font-semibold text-primary-800 mb-3">💡 Planning Tips</h3>
        <ul className="space-y-2 text-primary-700">
          <li>• Be realistic with your budget - include buffer for unexpected expenses</li>
          <li>• Consider travel time between destinations when planning dates</li>
          <li>• Peak season travels may require higher budgets</li>
          <li>• Our AI will create a day-wise plan based on your preferences</li>
        </ul>
      </div>
    </div>
  );
}

export default TripPlanner;
