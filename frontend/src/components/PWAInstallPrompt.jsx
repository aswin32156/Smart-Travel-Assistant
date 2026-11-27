import { useState, useEffect } from 'react';
import { usePWA } from '../context/PWAContext';
import { Download, X, Wifi, WifiOff, RefreshCw, Smartphone } from 'lucide-react';

const PWAInstallPrompt = () => {
  const { isInstallable, isInstalled, isOnline, needsUpdate, installApp, updateApp } = usePWA();
  const [showBanner, setShowBanner] = useState(false);
  const [showOfflineToast, setShowOfflineToast] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Check if user has previously dismissed the banner
    const wasDismissed = localStorage.getItem('pwa-install-dismissed');
    if (!wasDismissed && isInstallable && !isInstalled) {
      // Show banner after a short delay
      const timer = setTimeout(() => setShowBanner(true), 3000);
      return () => clearTimeout(timer);
    }
  }, [isInstallable, isInstalled]);

  useEffect(() => {
    // Show offline toast when going offline
    if (!isOnline) {
      setShowOfflineToast(true);
    } else {
      // Hide toast after coming back online
      const timer = setTimeout(() => setShowOfflineToast(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isOnline]);

  const handleInstall = async () => {
    const success = await installApp();
    if (success) {
      setShowBanner(false);
    }
  };

  const handleDismiss = () => {
    setShowBanner(false);
    setDismissed(true);
    localStorage.setItem('pwa-install-dismissed', 'true');
  };

  const handleUpdate = () => {
    updateApp();
  };

  return (
    <>
      {/* Install Banner */}
      {showBanner && !dismissed && (
        <div className="fixed bottom-0 left-0 right-0 z-50 p-4 animate-slide-up">
          <div className="max-w-md mx-auto bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl shadow-2xl overflow-hidden">
            <div className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 bg-white/20 rounded-lg p-2">
                  <Smartphone className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold text-lg">Install Travel App</h3>
                  <p className="text-blue-100 text-sm mt-1">
                    Add to your home screen for quick access and offline features
                  </p>
                </div>
                <button
                  onClick={handleDismiss}
                  className="flex-shrink-0 p-1 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-white/80" />
                </button>
              </div>
              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleInstall}
                  className="flex-1 flex items-center justify-center gap-2 bg-white text-blue-600 font-semibold py-2.5 px-4 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  <Download className="w-5 h-5" />
                  Install Now
                </button>
                <button
                  onClick={handleDismiss}
                  className="px-4 py-2.5 text-white/90 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  Maybe Later
                </button>
              </div>
            </div>
            {/* Feature highlights */}
            <div className="bg-blue-800/50 px-4 py-3 flex justify-around text-xs text-blue-100">
              <span className="flex items-center gap-1">
                <WifiOff className="w-3 h-3" /> Works Offline
              </span>
              <span className="flex items-center gap-1">
                <RefreshCw className="w-3 h-3" /> Auto Updates
              </span>
              <span className="flex items-center gap-1">
                <Smartphone className="w-3 h-3" /> Native Feel
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Update Available Banner */}
      {needsUpdate && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 animate-slide-down">
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3">
            <RefreshCw className="w-5 h-5 animate-spin-slow" />
            <span className="font-medium">New version available!</span>
            <button
              onClick={handleUpdate}
              className="bg-white text-emerald-600 px-3 py-1 rounded-lg text-sm font-semibold hover:bg-emerald-50 transition-colors"
            >
              Update
            </button>
          </div>
        </div>
      )}

      {/* Offline Toast */}
      {showOfflineToast && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 animate-slide-down">
          <div className={`${isOnline ? 'bg-emerald-500' : 'bg-amber-500'} text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2`}>
            {isOnline ? (
              <>
                <Wifi className="w-5 h-5" />
                <span>You're back online!</span>
              </>
            ) : (
              <>
                <WifiOff className="w-5 h-5" />
                <span>You're offline - Some features may be limited</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Installed Success Toast */}
      {isInstalled && !localStorage.getItem('pwa-installed-shown') && (
        <InstalledToast />
      )}
    </>
  );
};

// Separate component for installed toast to handle localStorage
const InstalledToast = () => {
  const [show, setShow] = useState(true);

  useEffect(() => {
    localStorage.setItem('pwa-installed-shown', 'true');
    const timer = setTimeout(() => setShow(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 animate-slide-up">
      <div className="bg-emerald-500 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2">
        <Smartphone className="w-5 h-5" />
        <span>App installed successfully!</span>
      </div>
    </div>
  );
};

export default PWAInstallPrompt;
