import { useState } from 'react';
import { X, Share2, MessageCircle, Twitter, Facebook, Link, Check, Send, Copy } from 'lucide-react';
import { shareTripTo, copyToClipboard } from '../utils/socialShare';

const ShareModal = ({ isOpen, onClose, trip }) => {
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(null);

  if (!isOpen) return null;

  const shareOptions = [
    { id: 'whatsapp', name: 'WhatsApp', icon: MessageCircle, color: 'bg-green-500 hover:bg-green-600' },
    { id: 'twitter', name: 'Twitter', icon: Twitter, color: 'bg-blue-400 hover:bg-blue-500' },
    { id: 'facebook', name: 'Facebook', icon: Facebook, color: 'bg-blue-600 hover:bg-blue-700' },
    { id: 'telegram', name: 'Telegram', icon: Send, color: 'bg-sky-500 hover:bg-sky-600' },
  ];

  const handleShare = async (platform) => {
    setSharing(platform);
    await shareTripTo(platform, trip);
    setSharing(null);
  };

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/trip/${trip._id}`;
    const success = await copyToClipboard(url);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      setSharing('native');
      await shareTripTo('native', trip);
      setSharing(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Share2 className="w-5 h-5" />
            Share Trip
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Trip Preview */}
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-4">
            <h4 className="font-semibold text-gray-900 dark:text-white">{trip.title}</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
              {trip.destination?.name}, {trip.destination?.country || 'India'}
            </p>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
              <span>📅 {trip.dayPlans?.length || 0} days</span>
              <span>👥 {trip.numberOfPeople} travelers</span>
            </div>
          </div>

          {/* Share Options */}
          <div className="grid grid-cols-4 gap-3 mb-4">
            {shareOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => handleShare(option.id)}
                disabled={sharing === option.id}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl ${option.color} text-white transition-all transform hover:scale-105 disabled:opacity-70`}
              >
                <option.icon className="w-6 h-6" />
                <span className="text-xs font-medium">{option.name}</span>
              </button>
            ))}
          </div>

          {/* Native Share (Mobile) */}
          {navigator.share && (
            <button
              onClick={handleNativeShare}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg mb-3 transition-colors"
            >
              <Share2 className="w-5 h-5" />
              <span className="font-medium">More options</span>
            </button>
          )}

          {/* Copy Link */}
          <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="flex-1 truncate text-sm text-gray-600 dark:text-gray-300">
              {window.location.origin}/trip/{trip._id}
            </div>
            <button
              onClick={handleCopyLink}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium text-sm transition-colors ${
                copied
                  ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t dark:border-gray-700 text-center text-sm text-gray-500 dark:text-gray-400">
          Anyone with the link can view this trip
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
