import { WifiOff, Home, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

const OfflinePage = () => {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4">
      <div className="text-center max-w-md">
        <div className="bg-amber-100 rounded-full p-6 inline-block mb-6">
          <WifiOff className="w-16 h-16 text-amber-600" />
        </div>
        
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          You're Offline
        </h1>
        
        <p className="text-gray-600 mb-8">
          It looks like you've lost your internet connection. Some features may not be available until you're back online.
        </p>
        
        <div className="space-y-4">
          <button
            onClick={handleRetry}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-5 h-5" />
            Try Again
          </button>
          
          <Link
            to="/"
            className="w-full flex items-center justify-center gap-2 border-2 border-gray-300 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            <Home className="w-5 h-5" />
            Go to Home
          </Link>
        </div>
        
        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">Available Offline:</h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• View saved trips</li>
            <li>• Access offline places</li>
            <li>• Review cached weather data</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default OfflinePage;
