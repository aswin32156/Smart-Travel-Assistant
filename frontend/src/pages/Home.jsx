import { Link } from 'react-router-dom';
import { useContext, useState } from 'react';
import { AuthContext } from '../App';
import { 
  Plane, 
  MapPin, 
  Calendar, 
  Wallet, 
  Star, 
  CloudSun,
  Search,
  ArrowRight,
  CheckCircle,
  Users,
  Globe
} from 'lucide-react';

function Home() {
  const { user } = useContext(AuthContext);
  const [searchQuery, setSearchQuery] = useState('');

  const features = [
    {
      icon: Calendar,
      title: 'Smart Trip Planning',
      description: 'Get AI-powered day-wise itineraries based on your preferences and budget.'
    },
    {
      icon: MapPin,
      title: 'Place Recommendations',
      description: 'Discover amazing destinations filtered by budget, category, and ratings.'
    },
    {
      icon: Wallet,
      title: 'Budget Tracking',
      description: 'Track every expense with visual reports and budget alerts.'
    },
    {
      icon: CloudSun,
      title: 'Weather Updates',
      description: 'Get real-time weather information for your destinations.'
    }
  ];

  const popularDestinations = [
    { name: 'Goa', image: '🏖️', category: 'Beach', rating: 4.5 },
    { name: 'Jaipur', image: '🏰', category: 'Heritage', rating: 4.7 },
    { name: 'Munnar', image: '🌿', category: 'Hill Station', rating: 4.6 },
    { name: 'Udaipur', image: '🏛️', category: 'Lakes', rating: 4.8 },
  ];

  const stats = [
    { value: '500+', label: 'Places', icon: MapPin },
    { value: '10K+', label: 'Users', icon: Users },
    { value: '50K+', label: 'Trips Planned', icon: Globe },
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-white/5"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Your Smart
              <span className="block text-accent-300"> Travel Assistant</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
              Plan perfect trips, discover amazing places, track expenses, and create 
              unforgettable memories with our intelligent travel companion.
            </p>

            {/* Search Box */}
            <div className="bg-white rounded-xl p-2 shadow-2xl max-w-2xl mx-auto mb-8">
              <div className="flex items-center">
                <div className="flex-1 flex items-center px-4">
                  <Search className="h-5 w-5 text-gray-400 mr-3" />
                  <input
                    type="text"
                    placeholder="Where do you want to go?"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full py-3 text-gray-800 placeholder-gray-400 focus:outline-none"
                  />
                </div>
                <Link
                  to={user ? `/plan-trip?destination=${searchQuery}` : '/login'}
                  className="btn-primary flex items-center space-x-2"
                >
                  <span>Plan Trip</span>
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="flex justify-center space-x-8 md:space-x-16">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="flex items-center justify-center mb-1">
                    <stat.icon className="h-5 w-5 mr-2 text-accent-300" />
                    <span className="text-2xl md:text-3xl font-bold">{stat.value}</span>
                  </div>
                  <span className="text-primary-200 text-sm">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Wave SVG */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#f9fafb"/>
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Everything You Need for Perfect Trips
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              From planning to tracking, we've got all the tools to make your travel experience seamless.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="card text-center group hover:-translate-y-2 transition-all duration-300"
              >
                <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-primary-500 transition-colors duration-300">
                  <feature.icon className="h-8 w-8 text-primary-600 group-hover:text-white transition-colors duration-300" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                Popular Destinations
              </h2>
              <p className="text-gray-600">Explore trending places loved by travelers</p>
            </div>
            <Link to="/places" className="btn-outline hidden md:flex items-center space-x-2">
              <span>View All</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {popularDestinations.map((dest, index) => (
              <Link 
                key={index} 
                to={`/places?search=${dest.name}`}
                className="group relative bg-gradient-to-br from-primary-50 to-secondary-50 rounded-2xl p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
              >
                <div className="text-6xl mb-4">{dest.image}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-1">{dest.name}</h3>
                <p className="text-gray-500 text-sm mb-2">{dest.category}</p>
                <div className="flex items-center text-amber-500">
                  <Star className="h-4 w-4 fill-current" />
                  <span className="ml-1 text-sm font-medium">{dest.rating}</span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 text-center md:hidden">
            <Link to="/places" className="btn-outline inline-flex items-center space-x-2">
              <span>View All Places</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Plan your perfect trip in just 4 simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '01', title: 'Choose Destination', desc: 'Select where you want to go' },
              { step: '02', title: 'Set Your Budget', desc: 'Define your travel budget' },
              { step: '03', title: 'Get Itinerary', desc: 'Receive a customized plan' },
              { step: '04', title: 'Enjoy Your Trip', desc: 'Travel with confidence' },
            ].map((item, index) => (
              <div key={index} className="relative">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                    {item.step}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-600">{item.desc}</p>
                </div>
                {index < 3 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-primary-200">
                    <div className="absolute right-0 -top-1 w-3 h-3 bg-primary-200 rotate-45"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Start Your Journey?
          </h2>
          <p className="text-primary-100 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of travelers who plan their trips with Smart Travel Assistant. 
            Sign up now and get started for free!
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to={user ? '/plan-trip' : '/register'} className="btn-secondary inline-flex items-center justify-center space-x-2">
              <span>{user ? 'Plan Your Trip' : 'Get Started Free'}</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link to="/places" className="bg-white/10 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200 inline-flex items-center justify-center space-x-2">
              <span>Explore Places</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
