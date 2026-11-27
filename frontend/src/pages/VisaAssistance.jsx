import { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertCircle, Loader, Check, X, Clock, DollarSign, TrendingUp } from 'lucide-react';

function VisaAssistance() {
  const [step, setStep] = useState('search'); // search, details, requirements
  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [visaTypes, setVisaTypes] = useState([]);
  const [selectedVisa, setSelectedVisa] = useState(null);
  const [visaDetails, setVisaDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCountries, setFilteredCountries] = useState([]);

  // Fetch countries on mount
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/visa/countries');
        if (response.data.success) {
          setCountries(response.data.data);
          setFilteredCountries(response.data.data);
        }
      } catch (err) {
        console.error('Error fetching countries:', err);
        setError('Failed to load countries');
      } finally {
        setLoading(false);
      }
    };

    fetchCountries();
  }, []);

  // Filter countries based on search
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredCountries(countries);
    } else {
      setFilteredCountries(
        countries.filter(country =>
          country.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }
  }, [searchQuery, countries]);

  // Fetch visa types for selected country
  const handleCountrySelect = async (country) => {
    try {
      setLoading(true);
      setError('');
      const response = await axios.get(`/api/visa/countries/${country}`);
      
      if (response.data.success) {
        setSelectedCountry(country);
        setVisaTypes(response.data.data);
        setStep('select-visa');
      }
    } catch (err) {
      console.error('Error fetching visa types:', err);
      setError(err.response?.data?.message || 'Failed to load visa types');
    } finally {
      setLoading(false);
    }
  };

  // Fetch detailed visa information
  const handleVisaSelect = async (visa) => {
    try {
      setLoading(true);
      setError('');
      const response = await axios.get(
        `/api/visa/info/${selectedCountry}/${visa.visaType}`
      );
      
      if (response.data.success) {
        setSelectedVisa(visa);
        setVisaDetails(response.data.data);
        setStep('details');
      }
    } catch (err) {
      console.error('Error fetching visa details:', err);
      setError(err.response?.data?.message || 'Failed to load visa details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
          <span className="text-3xl">🛂</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Visa Assistance</h1>
        <p className="text-gray-600 mt-2">
          Complete support for visa processing, documentation, and approvals
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-2 text-red-700">
          <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Step 1: Country Selection */}
      {step === 'search' && (
        <div className="max-w-2xl mx-auto">
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Select Your Destination Country</h2>

            {/* Search Box */}
            <input
              type="text"
              placeholder="Search countries..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {loading && (
              <div className="flex justify-center py-8">
                <Loader className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            )}

            {!loading && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {filteredCountries.map((country) => (
                  <button
                    key={country}
                    onClick={() => handleCountrySelect(country)}
                    className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left font-semibold text-gray-900 hover:text-blue-600"
                  >
                    {country}
                  </button>
                ))}
              </div>
            )}

            {!loading && filteredCountries.length === 0 && (
              <p className="text-center text-gray-600 py-8">No countries found</p>
            )}
          </div>
        </div>
      )}

      {/* Step 2: Visa Type Selection */}
      {step === 'select-visa' && selectedCountry && (
        <div>
          <div className="mb-6">
            <button
              onClick={() => setStep('search')}
              className="text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-2"
            >
              ← Back to countries
            </button>
          </div>

          <div className="card mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Visa Types for {selectedCountry}
            </h2>
            <p className="text-gray-600 mb-6">Select a visa type to view detailed information</p>

            {loading && (
              <div className="flex justify-center py-8">
                <Loader className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            )}

            {!loading && visaTypes.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {visaTypes.map((visa) => (
                  <button
                    key={visa._id}
                    onClick={() => handleVisaSelect(visa)}
                    className="p-6 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
                  >
                    <h3 className="font-bold text-gray-900 mb-2 capitalize">{visa.visaType} Visa</h3>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-600" />
                        <span className="text-gray-600">
                          {visa.processingTime.min}-{visa.processingTime.max} days
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <span className="text-gray-600">{visa.fees.amount} {visa.fees.currency}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-blue-600" />
                        <span className="text-gray-600">{visa.successRate}% success rate</span>
                      </div>

                      <div className="mt-3 inline-block px-3 py-1 rounded-full text-xs font-semibold"
                        style={{
                          backgroundColor: visa.difficulty === 'easy' ? '#d1fae5' :
                                         visa.difficulty === 'moderate' ? '#fef3c7' : '#fee2e2',
                          color: visa.difficulty === 'easy' ? '#065f46' :
                                visa.difficulty === 'moderate' ? '#92400e' : '#991b1b'
                        }}>
                        {visa.difficulty.toUpperCase()}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 3: Visa Details */}
      {step === 'details' && visaDetails && (
        <div>
          <div className="mb-6">
            <button
              onClick={() => setStep('select-visa')}
              className="text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-2"
            >
              ← Back to visa types
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Header Card */}
              <div className="card">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  {selectedCountry} - {selectedVisa.visaType.toUpperCase()} Visa
                </h2>
              </div>

              {/* Key Details */}
              <div className="card">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Key Details</h3>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Processing Time</p>
                    <p className="text-lg font-bold text-gray-900">
                      {visaDetails.processingTime.min}-{visaDetails.processingTime.max} days
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 mb-1">Visa Fee</p>
                    <p className="text-lg font-bold text-green-600">
                      ₹{visaDetails.fees.amount}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 mb-1">Validity</p>
                    <p className="text-lg font-bold text-gray-900">
                      {visaDetails.validity.duration} {visaDetails.validity.unit}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 mb-1">Max Stay</p>
                    <p className="text-lg font-bold text-gray-900">
                      {visaDetails.stayDuration.max} {visaDetails.stayDuration.unit}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 mb-1">Success Rate</p>
                    <p className="text-lg font-bold text-blue-600">
                      {visaDetails.successRate}%
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 mb-1">Difficulty</p>
                    <p className="text-lg font-bold capitalize">
                      {visaDetails.difficulty}
                    </p>
                  </div>
                </div>
              </div>

              {/* Common Documents */}
              <div className="card">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Must-Have Documents</h3>
                
                <div className="space-y-3">
                  {visaDetails.commonDocuments && visaDetails.commonDocuments.map((doc, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                      <Check className="h-5 w-5 text-blue-600 flex-shrink-0" />
                      <span className="text-gray-900">{doc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Requirements Checklist */}
              <div className="card">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Full Requirements Checklist</h3>
                
                <div className="space-y-3">
                  {visaDetails.requirements && visaDetails.requirements.map((req, idx) => (
                    <div key={idx} className="border-l-4 border-blue-500 pl-4 py-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-gray-900">{req.document}</p>
                          <p className="text-sm text-gray-600">{req.description}</p>
                          {req.notes && (
                            <p className="text-xs text-blue-600 mt-1 italic">💡 {req.notes}</p>
                          )}
                        </div>
                        {req.isRequired ? (
                          <span className="inline-block px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-semibold">
                            Required
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-semibold">
                            Optional
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Approval Tips */}
              <div className="card bg-green-50">
                <h3 className="text-xl font-bold text-green-900 mb-4">✨ Tips for Approval</h3>
                
                <ul className="space-y-3">
                  {visaDetails.tips && visaDetails.tips.map((tip, idx) => (
                    <li key={idx} className="flex gap-3">
                      <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Common Denial Reasons */}
              <div className="card bg-red-50">
                <h3 className="text-xl font-bold text-red-900 mb-4">⚠️ Common Reasons for Rejection</h3>
                
                <ul className="space-y-3">
                  {visaDetails.denialReasons && visaDetails.denialReasons.map((reason, idx) => (
                    <li key={idx} className="flex gap-3">
                      <X className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Restrictions */}
              {visaDetails.restrictions && visaDetails.restrictions.length > 0 && (
                <div className="card bg-yellow-50">
                  <h3 className="text-xl font-bold text-yellow-900 mb-4">📋 Visa Restrictions</h3>
                  
                  <ul className="space-y-2">
                    {visaDetails.restrictions.map((restriction, idx) => (
                      <li key={idx} className="text-yellow-800">• {restriction}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Quick Stats */}
              <div className="card sticky top-8">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Summary</h3>
                
                <div className="space-y-4">
                  <div className="border-l-4 border-blue-500 pl-4">
                    <p className="text-xs text-gray-600 uppercase font-semibold">Processing</p>
                    <p className="text-lg font-bold text-gray-900">
                      {visaDetails.processingTime.min}-{visaDetails.processingTime.max} days
                    </p>
                  </div>

                  <div className="border-l-4 border-green-500 pl-4">
                    <p className="text-xs text-gray-600 uppercase font-semibold">Fee (INR)</p>
                    <p className="text-lg font-bold text-green-600">
                      ₹{visaDetails.fees.amount}
                    </p>
                  </div>

                  <div className="border-l-4 border-purple-500 pl-4">
                    <p className="text-xs text-gray-600 uppercase font-semibold">Difficulty</p>
                    <p className="text-lg font-bold capitalize text-gray-900">
                      {visaDetails.difficulty}
                    </p>
                  </div>

                  <div className="border-l-4 border-blue-600 pl-4">
                    <p className="text-xs text-gray-600 uppercase font-semibold">Success Rate</p>
                    <p className="text-lg font-bold text-blue-600">
                      {visaDetails.successRate}%
                    </p>
                  </div>
                </div>

                <button className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-all">
                  Start Application Process
                </button>
              </div>

              {/* On-Arrival Visa */}
              {visaDetails.onArrivalVisa && visaDetails.onArrivalVisa.available && (
                <div className="card bg-blue-50 border-2 border-blue-200">
                  <h3 className="text-lg font-bold text-blue-900 mb-3">✈️ On-Arrival Visa Available</h3>
                  
                  <p className="text-sm text-blue-700 mb-3">
                    You can also get a visa on arrival at {selectedCountry}
                  </p>

                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-blue-600 font-semibold">FEE</p>
                      <p className="text-lg font-bold text-blue-900">₹{visaDetails.onArrivalVisa.fee}</p>
                    </div>
                    <div>
                      <p className="text-xs text-blue-600 font-semibold">PROCESSING TIME</p>
                      <p className="text-sm text-blue-900">{visaDetails.onArrivalVisa.processingTime}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default VisaAssistance;
