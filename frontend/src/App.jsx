import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect, createContext } from 'react';
import axios from 'axios';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PWAInstallPrompt from './components/PWAInstallPrompt';
import AIAssistant from './components/AIAssistant';

// Context
import { PWAProvider } from './context/PWAContext';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import TripPlanner from './pages/TripPlanner';
import TripDetails from './pages/TripDetails';
import MyTrips from './pages/MyTrips';
import Budget from './pages/Budget';
import Profile from './pages/Profile';
import OfflineTrips from './pages/OfflineTrips';
import Weather from './pages/Weather';
import Destinations from './pages/Destinations';

// Create Auth Context
export const AuthContext = createContext(null);

// API base URL - dynamically set based on hostname
const getAPIBaseURL = () => {
  const hostname = window.location.hostname;
  const protocol = window.location.protocol;
  
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:5000/api';
  }
  
  // For remote access, use same IP as frontend with port 5000
  return `${protocol}//${hostname}:5000/api`;
};

axios.defaults.baseURL = getAPIBaseURL();

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const res = await axios.get('/auth/me');
      setUser(res.data.user);
    } catch (error) {
      console.error('Error fetching user:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await axios.post('/auth/login', { email, password });
    const { token: newToken, user: userData } = res.data;
    localStorage.setItem('token', newToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    setToken(newToken);
    setUser(userData);
    return res.data;
  };

  const register = async (name, email, password) => {
    const res = await axios.post('/auth/register', { name, email, password });
    const { token: newToken, user: userData } = res.data;
    localStorage.setItem('token', newToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    setToken(newToken);
    setUser(userData);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
  };

  const updateUser = (userData) => {
    setUser(userData);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <PWAProvider>
      <AuthContext.Provider value={{ user, login, register, logout, updateUser }}>
        <Router>
          <div className="min-h-screen flex flex-col bg-gray-50">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
                <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
                <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
                <Route path="/my-trips" element={user ? <MyTrips /> : <Navigate to="/login" />} />
                <Route path="/plan-trip" element={user ? <TripPlanner /> : <Navigate to="/login" />} />
                <Route path="/trip/:id" element={user ? <TripDetails /> : <Navigate to="/login" />} />
                <Route path="/budget" element={user ? <Budget /> : <Navigate to="/login" />} />
                <Route path="/budget/:tripId" element={user ? <Budget /> : <Navigate to="/login" />} />
                <Route path="/destinations" element={<Destinations />} />
                <Route path="/weather" element={<Weather />} />
                <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" />} />
                <Route path="/offline" element={user ? <OfflineTrips /> : <Navigate to="/login" />} />
              </Routes>
            </main>
            <Footer />
            <PWAInstallPrompt />
            <AIAssistant />
          </div>
        </Router>
      </AuthContext.Provider>
    </PWAProvider>
  );
}

export default App;
