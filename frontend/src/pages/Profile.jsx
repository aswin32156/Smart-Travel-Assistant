import { useState, useContext } from 'react';
import { AuthContext } from '../App';
import axios from 'axios';
import { 
  User, 
  Mail, 
  Phone, 
  Save, 
  Settings,
  Heart,
  AlertCircle,
  CheckCircle,
  Wallet,
  Compass,
  Utensils,
  Home
} from 'lucide-react';

function Profile() {
  const { user, updateUser } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || ''
  });

  const [preferences, setPreferences] = useState({
    budget: user?.preferences?.budget || 'moderate',
    travelStyle: user?.preferences?.travelStyle || [],
    foodPreference: user?.preferences?.foodPreference || 'no-preference',
    accommodationType: user?.preferences?.accommodationType || 'any'
  });

  const [emergencyContacts, setEmergencyContacts] = useState(
    user?.emergencyContacts || [{ name: '', phone: '', relationship: '' }]
  );

  const budgetOptions = [
    { value: 'budget', label: 'Budget Traveler', icon: '💰', desc: 'Prefer affordable options' },
    { value: 'moderate', label: 'Moderate', icon: '💵', desc: 'Balance of comfort and cost' },
    { value: 'luxury', label: 'Luxury', icon: '💎', desc: 'Best experiences matter more' }
  ];

  const travelStyles = [
    { value: 'adventure', label: 'Adventure', icon: '🏔️' },
    { value: 'relaxation', label: 'Relaxation', icon: '🧘' },
    { value: 'cultural', label: 'Cultural', icon: '🏛️' },
    { value: 'nature', label: 'Nature', icon: '🌿' },
    { value: 'beach', label: 'Beach', icon: '🏖️' },
    { value: 'mountains', label: 'Mountains', icon: '⛰️' },
    { value: 'city', label: 'City', icon: '🏙️' }
  ];

  const foodOptions = [
    { value: 'vegetarian', label: 'Vegetarian', icon: '🥗' },
    { value: 'non-vegetarian', label: 'Non-Vegetarian', icon: '🍖' },
    { value: 'vegan', label: 'Vegan', icon: '🥬' },
    { value: 'no-preference', label: 'No Preference', icon: '🍽️' }
  ];

  const accommodationOptions = [
    { value: 'hotel', label: 'Hotel', icon: '🏨' },
    { value: 'hostel', label: 'Hostel', icon: '🛏️' },
    { value: 'resort', label: 'Resort', icon: '🏝️' },
    { value: 'homestay', label: 'Homestay', icon: '🏠' },
    { value: 'any', label: 'Any', icon: '✨' }
  ];

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await axios.put('/users/profile', profileData);
      updateUser(res.data.user);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update profile' });
    } finally {
      setLoading(false);
    }
  };

  const handlePreferencesUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await axios.put('/users/preferences', preferences);
      setMessage({ type: 'success', text: 'Preferences updated successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update preferences' });
    } finally {
      setLoading(false);
    }
  };

  const handleEmergencyContactsUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await axios.put('/users/emergency-contacts', { emergencyContacts });
      setMessage({ type: 'success', text: 'Emergency contacts updated!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update emergency contacts' });
    } finally {
      setLoading(false);
    }
  };

  const toggleTravelStyle = (style) => {
    setPreferences(prev => ({
      ...prev,
      travelStyle: prev.travelStyle.includes(style)
        ? prev.travelStyle.filter(s => s !== style)
        : [...prev.travelStyle, style]
    }));
  };

  const addEmergencyContact = () => {
    setEmergencyContacts([...emergencyContacts, { name: '', phone: '', relationship: '' }]);
  };

  const removeEmergencyContact = (index) => {
    setEmergencyContacts(emergencyContacts.filter((_, i) => i !== index));
  };

  const updateEmergencyContact = (index, field, value) => {
    const updated = [...emergencyContacts];
    updated[index][field] = value;
    setEmergencyContacts(updated);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'preferences', label: 'Preferences', icon: Settings },
    { id: 'emergency', label: 'Emergency', icon: Phone }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Account Settings</h1>
        <p className="text-gray-600 mt-1">Manage your profile and preferences</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-xl mb-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-lg transition-all ${
              activeTab === tab.id
                ? 'bg-white text-primary-600 shadow-sm font-medium'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon className="h-5 w-5" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Message */}
      {message.text && (
        <div className={`mb-6 p-4 rounded-lg flex items-center space-x-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' :
          'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="h-5 w-5" />
          ) : (
            <AlertCircle className="h-5 w-5" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="card">
          <form onSubmit={handleProfileUpdate} className="space-y-6">
            {/* Avatar */}
            <div className="flex items-center space-x-4">
              <div className="w-20 h-20 bg-primary-500 rounded-full flex items-center justify-center">
                <span className="text-3xl text-white font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{user?.name}</h3>
                <p className="text-gray-500">{user?.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">
                  <User className="h-4 w-4 inline mr-1" />
                  Full Name
                </label>
                <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="label">
                  <Phone className="h-4 w-4 inline mr-1" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  placeholder="+91 XXXXXXXXXX"
                  className="input"
                />
              </div>
            </div>

            <div>
              <label className="label">
                <Mail className="h-4 w-4 inline mr-1" />
                Email Address
              </label>
              <input
                type="email"
                value={user?.email}
                disabled
                className="input bg-gray-50 cursor-not-allowed"
              />
              <p className="text-sm text-gray-500 mt-1">Email cannot be changed</p>
            </div>

            <button type="submit" disabled={loading} className="btn-primary flex items-center space-x-2">
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && (
        <div className="card">
          <form onSubmit={handlePreferencesUpdate} className="space-y-8">
            {/* Budget Preference */}
            <div>
              <label className="label flex items-center">
                <Wallet className="h-4 w-4 mr-2" />
                Budget Preference
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {budgetOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setPreferences({ ...preferences, budget: option.value })}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      preferences.budget === option.value
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-2xl">{option.icon}</span>
                    <h4 className="font-semibold text-gray-900 mt-2">{option.label}</h4>
                    <p className="text-sm text-gray-500">{option.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Travel Style */}
            <div>
              <label className="label flex items-center">
                <Compass className="h-4 w-4 mr-2" />
                Travel Style (Select multiple)
              </label>
              <div className="flex flex-wrap gap-3">
                {travelStyles.map((style) => (
                  <button
                    key={style.value}
                    type="button"
                    onClick={() => toggleTravelStyle(style.value)}
                    className={`px-4 py-2 rounded-full border-2 transition-all flex items-center space-x-2 ${
                      preferences.travelStyle.includes(style.value)
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span>{style.icon}</span>
                    <span>{style.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Food Preference */}
            <div>
              <label className="label flex items-center">
                <Utensils className="h-4 w-4 mr-2" />
                Food Preference
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {foodOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setPreferences({ ...preferences, foodPreference: option.value })}
                    className={`p-3 rounded-xl border-2 text-center transition-all ${
                      preferences.foodPreference === option.value
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-2xl">{option.icon}</span>
                    <p className={`text-sm mt-1 ${
                      preferences.foodPreference === option.value ? 'text-primary-700 font-medium' : 'text-gray-600'
                    }`}>{option.label}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Accommodation */}
            <div>
              <label className="label flex items-center">
                <Home className="h-4 w-4 mr-2" />
                Preferred Accommodation
              </label>
              <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                {accommodationOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setPreferences({ ...preferences, accommodationType: option.value })}
                    className={`p-3 rounded-xl border-2 text-center transition-all ${
                      preferences.accommodationType === option.value
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-xl">{option.icon}</span>
                    <p className={`text-xs mt-1 ${
                      preferences.accommodationType === option.value ? 'text-primary-700 font-medium' : 'text-gray-600'
                    }`}>{option.label}</p>
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary flex items-center space-x-2">
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  <span>Save Preferences</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Emergency Contacts Tab */}
      {activeTab === 'emergency' && (
        <div className="card">
          <form onSubmit={handleEmergencyContactsUpdate} className="space-y-6">
            <p className="text-gray-600">
              Add emergency contacts that will be accessible during your trips, even offline.
            </p>

            {emergencyContacts.map((contact, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-xl space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700">Contact {index + 1}</span>
                  {emergencyContacts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeEmergencyContact(index)}
                      className="text-red-500 text-sm hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    placeholder="Name"
                    value={contact.name}
                    onChange={(e) => updateEmergencyContact(index, 'name', e.target.value)}
                    className="input"
                  />
                  <input
                    type="tel"
                    placeholder="Phone"
                    value={contact.phone}
                    onChange={(e) => updateEmergencyContact(index, 'phone', e.target.value)}
                    className="input"
                  />
                  <input
                    type="text"
                    placeholder="Relationship"
                    value={contact.relationship}
                    onChange={(e) => updateEmergencyContact(index, 'relationship', e.target.value)}
                    className="input"
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addEmergencyContact}
              className="text-primary-600 hover:underline flex items-center space-x-1"
            >
              <span>+ Add Another Contact</span>
            </button>

            <button type="submit" disabled={loading} className="btn-primary flex items-center space-x-2">
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  <span>Save Contacts</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default Profile;
