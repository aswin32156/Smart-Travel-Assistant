import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Search, X, Loader2 } from 'lucide-react';

const VoiceSearch = ({ onSearch, placeholder = "Search destinations..." }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [textInput, setTextInput] = useState('');
  const [error, setError] = useState('');
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Check for browser support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      setTranscript(finalTranscript || interimTranscript);
      
      if (finalTranscript) {
        setTextInput(finalTranscript);
        // Auto-search after getting final transcript
        setTimeout(() => {
          if (onSearch && finalTranscript.trim()) {
            onSearch(finalTranscript.trim());
          }
          setIsListening(false);
        }, 500);
      }
    };

    recognitionRef.current.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setError(getErrorMessage(event.error));
      setIsListening(false);
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
    };

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [onSearch]);

  const getErrorMessage = (error) => {
    switch (error) {
      case 'no-speech':
        return 'No speech detected. Please try again.';
      case 'audio-capture':
        return 'No microphone detected. Please connect a microphone.';
      case 'not-allowed':
        return 'Microphone permission denied. Please allow microphone access.';
      case 'network':
        return 'Network error. Please check your connection.';
      default:
        return 'An error occurred. Please try again.';
    }
  };

  const startListening = () => {
    setError('');
    setTranscript('');
    
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error('Error starting recognition:', err);
        setError('Could not start voice recognition');
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const handleTextSearch = (e) => {
    e.preventDefault();
    if (textInput.trim() && onSearch) {
      onSearch(textInput.trim());
    }
  };

  const clearInput = () => {
    setTextInput('');
    setTranscript('');
  };

  return (
    <div className="relative w-full">
      <form onSubmit={handleTextSearch} className="relative">
        {/* Search Input */}
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-gray-400 dark:text-gray-500" />
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={isListening ? 'Listening...' : placeholder}
            className={`w-full pl-12 pr-24 py-3 bg-gray-100 dark:bg-gray-700 border-2 border-transparent rounded-xl text-gray-800 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-gray-600 transition-all ${
              isListening ? 'border-blue-500 bg-white dark:bg-gray-600' : ''
            }`}
          />
          
          {/* Right Side Buttons */}
          <div className="absolute right-2 flex items-center gap-1">
            {/* Clear Button */}
            {textInput && (
              <button
                type="button"
                onClick={clearInput}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            
            {/* Voice Button */}
            {isSupported && (
              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                className={`p-2 rounded-lg transition-all ${
                  isListening 
                    ? 'bg-red-100 dark:bg-red-900/30 text-red-600 animate-pulse' 
                    : 'text-gray-500 hover:bg-blue-100 dark:hover:bg-blue-900/30 hover:text-blue-600'
                }`}
                title={isListening ? 'Stop listening' : 'Search by voice'}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Listening Indicator */}
      {isListening && (
        <div className="absolute top-full left-0 right-0 mt-2 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 z-10">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Mic className="w-8 h-8 text-blue-600" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-500 dark:text-gray-400">Listening...</p>
              {transcript && (
                <p className="text-gray-800 dark:text-gray-200 font-medium">{transcript}</p>
              )}
              {!transcript && (
                <div className="flex gap-1 mt-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              )}
            </div>
            <button
              onClick={stopListening}
              className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            >
              Stop
            </button>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm flex items-center gap-2 z-10">
          <MicOff className="w-4 h-4 flex-shrink-0" />
          {error}
          <button
            onClick={() => setError('')}
            className="ml-auto p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Browser Support Notice */}
      {!isSupported && (
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Voice search is not supported in your browser. Please use Chrome or Edge.
        </p>
      )}
    </div>
  );
};

export default VoiceSearch;
