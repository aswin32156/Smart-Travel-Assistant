import { Link } from 'react-router-dom';
import { Plane, Mail, Phone, MapPin, Github, Twitter, Instagram } from 'lucide-react';

function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <Plane className="h-8 w-8 text-primary-500" />
              <span className="text-xl font-bold text-white">
                Travel<span className="text-primary-500">Assistant</span>
              </span>
            </Link>
            <p className="text-gray-400 mb-4 max-w-md">
              Your smart travel companion. Plan trips, discover amazing places, 
              track expenses, and create unforgettable memories.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
                <Github className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/places" className="hover:text-primary-500 transition-colors">
                  Explore Places
                </Link>
              </li>
              <li>
                <Link to="/plan-trip" className="hover:text-primary-500 transition-colors">
                  Plan a Trip
                </Link>
              </li>
              <li>
                <Link to="/budget" className="hover:text-primary-500 transition-colors">
                  Budget Tracker
                </Link>
              </li>
              <li>
                <Link to="/offline" className="hover:text-primary-500 transition-colors">
                  Offline Access
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-primary-500" />
                <span>support@travelassistant.com</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-primary-500" />
                <span>+91 1234 567 890</span>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin className="h-4 w-4 text-primary-500 mt-1" />
                <span>Mumbai, Maharashtra, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-500">
          <p>&copy; {new Date().getFullYear()} Smart Travel Assistant. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
