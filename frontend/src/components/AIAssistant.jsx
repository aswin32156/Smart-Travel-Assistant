import { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, X, Bot, User, Sparkles, MapPin, Utensils, Cloud, Wallet, Zap } from 'lucide-react';
import axios from 'axios';

const CHAT_STORAGE_KEY = 'travel_assistant_chat_v1';
const INITIAL_MESSAGE = {
  type: 'bot',
  text: "Hi! I'm your AI travel assistant 🌍 Ask me anything about travel - destinations, itineraries, packing lists, food recommendations, budget tips, and more!",
  suggestions: ['Plan a Goa trip', 'Best time for Manali', 'Budget travel tips', 'Dubai guide']
};

const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [messages, setMessages] = useState(() => {
    try {
      const stored = localStorage.getItem(CHAT_STORAGE_KEY);
      if (!stored) return [INITIAL_MESSAGE];

      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : [INITIAL_MESSAGE];
    } catch {
      return [INITIAL_MESSAGE];
    }
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Check if real AI is configured
  useEffect(() => {
    const checkAIStatus = async () => {
      try {
        const res = await axios.get('/ai/status');
        setAiConfigured(res.data.aiConfigured);
      } catch (error) {
        console.log('AI status check failed');
      }
    };
    checkAIStatus();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // ignore storage errors
    }
  }, [messages]);

  const clearChat = () => {
    setMessages([INITIAL_MESSAGE]);
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const handleSend = async (text = input) => {
    if (!text.trim() || loading) return;

    const userMessage = { type: 'user', text };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post('/ai/travel-assistant', {
        message: text,
        context: nextMessages.slice(-12).map(m => ({ role: m.type, content: m.text }))
      });

      const botMessage = {
        type: 'bot',
        text: res.data.response,
        suggestions: res.data.suggestions,
        links: res.data.links
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      // Fallback response if API fails
      const fallbackResponse = getFallbackResponse(text);
      setMessages(prev => [...prev, {
        type: 'bot',
        text: fallbackResponse.text,
        suggestions: fallbackResponse.suggestions
      }]);
    } finally {
      setLoading(false);
    }
  };

  const getFallbackResponse = (message) => {
    const msg = message.toLowerCase();
    
    if (msg.includes('budget') || msg.includes('cheap') || msg.includes('affordable') || msg.includes('cost')) {
      return {
        text: "For budget-friendly travel:\n\n1. ✈️ Book flights 2-3 months in advance\n2. 🏨 Stay in hostels or homestays\n3. 🍜 Eat at local dhabas\n4. 🚌 Use public transport\n5. 📱 Use apps like MakeMyTrip for deals\n\nAverage daily budget:\n• Budget: ₹1,500-3,000\n• Mid-range: ₹3,000-6,000\n• Luxury: ₹6,000+",
        suggestions: ['Budget destinations', 'Hostel recommendations', 'Local food tips']
      };
    }
    
    if (msg.includes('pack') || msg.includes('bring') || msg.includes('carry') || msg.includes('luggage')) {
      return {
        text: "Essential packing list:\n\n📝 Documents: ID, tickets, insurance\n👕 Clothing: Weather-appropriate\n💊 Medicine: First aid, prescriptions\n🔌 Electronics: Charger, power bank\n🧴 Toiletries: Travel-size essentials\n💰 Money: Cash + cards\n📱 Apps: Maps, translator, booking apps",
        suggestions: ['Beach packing', 'Mountain packing', 'City trip packing']
      };
    }
    
    if (msg.includes('best time') || msg.includes('when') || msg.includes('season') || msg.includes('weather')) {
      return {
        text: "Best times to visit:\n\n🏖️ Beaches (Goa, Kerala): Nov-Feb\n🏔️ Mountains (Manali, Shimla): Apr-Jun, Dec-Jan\n🏛️ Cities (Delhi, Jaipur): Oct-Mar\n🌴 South India: Year-round\n🌧️ Monsoon destinations: Jul-Sep\n🌸 Northeast: Mar-May, Sep-Nov",
        suggestions: ['Goa weather', 'Manali weather', 'Kerala seasons']
      };
    }
    
    if (msg.includes('food') || msg.includes('eat') || msg.includes('restaurant') || msg.includes('cuisine')) {
      return {
        text: "Food recommendations:\n\n🍛 Try local specialties at each destination\n🍜 Street food is often the best\n📱 Use Zomato/Swiggy for reviews\n💧 Stick to sealed water bottles\n🌶️ Start mild if not used to spices\n\nMust-try by region:\n• North: Chole bhature, Butter chicken\n• South: Dosa, Hyderabadi biryani\n• West: Vada pav, Thali\n• East: Fish curry, Rasgulla",
        suggestions: ['Goa food', 'Mumbai street food', 'South Indian cuisine']
      };
    }

    if (msg.includes('goa')) {
      return {
        text: "🏖️ Goa Travel Guide:\n\nBest time: November to February\n\nMust visit:\n• Calangute & Baga beaches\n• Old Goa churches\n• Dudhsagar Falls\n• Anjuna Flea Market\n\nFood: Fish curry rice, Bebinca, Feni\nBudget: ₹2,500-4,000/day",
        suggestions: ['Goa beaches', 'Goa nightlife', 'Goa food']
      };
    }

    if (msg.includes('manali') || msg.includes('shimla') || msg.includes('hill') || msg.includes('mountain')) {
      return {
        text: "🏔️ Hill Station Guide:\n\nManali best time: Mar-Jun, Dec-Feb\nShimla best time: Mar-Jun, Dec-Feb\n\nMust do:\n• Solang Valley activities\n• Rohtang Pass\n• Mall Road shopping\n• Hadimba Temple\n\nBudget: ₹2,000-4,000/day",
        suggestions: ['Manali activities', 'Rohtang Pass', 'Shimla guide']
      };
    }

    if (msg.includes('dubai') || msg.includes('international')) {
      return {
        text: "🌍 Dubai Travel Guide:\n\nBest time: November to March\nVisa: On arrival for Indians\n\nMust visit:\n• Burj Khalifa\n• Dubai Mall\n• Desert Safari\n• Palm Jumeirah\n\nBudget: ₹8,000-15,000/day",
        suggestions: ['Dubai shopping', 'Desert safari', 'Visa requirements']
      };
    }

    if (msg.includes('safe') || msg.includes('safety') || msg.includes('precaution')) {
      return {
        text: "🔒 Travel Safety Tips:\n\n1. Keep copies of all documents\n2. Share itinerary with family\n3. Avoid isolated areas at night\n4. Keep emergency numbers saved\n5. Get travel insurance\n6. Register with local embassy (international)\n7. Trust your instincts",
        suggestions: ['Emergency numbers', 'Travel insurance', 'Safety checklist']
      };
    }

    if (msg.includes('plan') || msg.includes('itinerary') || msg.includes('trip')) {
      return {
        text: "📋 Trip Planning Guide:\n\n1. Choose destination based on season\n2. Set a budget (transport 30%, stay 30%, food 20%, activities 20%)\n3. Book flights/trains early\n4. Research local attractions\n5. Pack appropriately\n6. Download offline maps\n\nUse our Trip Planner for AI-generated itineraries!",
        suggestions: ['Popular destinations', 'Budget planning', 'Packing list']
      };
    }

    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
      return {
        text: "Hello! 👋 I'm your AI travel assistant. I can help you with:\n\n✈️ Trip planning & itineraries\n💰 Budget optimization\n🗺️ Destination recommendations\n📋 Packing lists\n🍽️ Food suggestions\n⛅ Weather & best times\n\nWhat would you like to know?",
        suggestions: ['Plan a trip', 'Best destinations', 'Budget tips']
      };
    }
    
    return {
      text: "I can help you with:\n\n✈️ Trip planning & itineraries\n💰 Budget optimization\n📋 Packing lists\n🍽️ Food recommendations\n⛅ Weather & best times to visit\n🔒 Safety tips\n🏨 Accommodation suggestions\n\nTry asking about a specific destination or travel topic!",
      suggestions: ['Plan a trip', 'Budget tips', 'Weather info', 'Food guide']
    };
  };

  const handleSuggestionClick = (suggestion) => {
    handleSend(suggestion);
  };

  const quickActions = [
    { icon: MapPin, label: 'Destinations', query: 'Suggest popular destinations' },
    { icon: Utensils, label: 'Food', query: 'Local food recommendations' },
    { icon: Cloud, label: 'Weather', query: 'Best time to visit' },
    { icon: Wallet, label: 'Budget', query: 'Budget travel tips' },
  ];

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-40 p-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all transform hover:scale-110 ${isOpen ? 'hidden' : ''}`}
      >
        <Bot className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-pulse"></span>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-3rem)] h-[600px] max-h-[calc(100vh-6rem)] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold">AI Travel Assistant</h3>
                <p className="text-xs text-white/80 flex items-center gap-1">
                  {aiConfigured ? (
                    <>
                      <Zap className="w-3 h-3 text-yellow-300" />
                      <span className="text-yellow-200">Powered by AI</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                      Online
                    </>
                  )}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-white/20 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <button
              onClick={clearChat}
              className="ml-2 px-2 py-1 text-xs bg-white/20 hover:bg-white/30 rounded-md transition-colors"
              title="Start new chat"
            >
              New chat
            </button>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2 p-3 bg-gray-50 dark:bg-gray-700/50 overflow-x-auto">
            {quickActions.map((action, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(action.query)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-700 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap border border-gray-200 dark:border-gray-600"
              >
                <action.icon className="w-4 h-4" />
                {action.label}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message, idx) => (
              <div
                key={idx}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    message.type === 'user'
                      ? 'bg-blue-600 text-white rounded-br-md'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-md'
                  }`}
                >
                  <p className="whitespace-pre-line text-sm">{message.text}</p>
                  
                  {/* Suggestions */}
                  {message.suggestions && message.suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {message.suggestions.map((suggestion, sIdx) => (
                        <button
                          key={sIdx}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
                            message.type === 'user'
                              ? 'bg-white/20 hover:bg-white/30 text-white'
                              : 'bg-blue-100 dark:bg-blue-900/30 hover:bg-blue-200 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300'
                          }`}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {/* Loading */}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-gray-700 rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t dark:border-gray-700">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything about travel..."
                className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-gray-700 rounded-xl border-none focus:ring-2 focus:ring-blue-500 text-gray-800 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
            <p className="text-xs text-center text-gray-400 dark:text-gray-500 mt-2">
              {aiConfigured ? (
                <>
                  <Zap className="w-3 h-3 inline mr-1 text-yellow-500" />
                  Powered by Gemini AI - Ask anything!
                </>
              ) : (
                <>
                  <Sparkles className="w-3 h-3 inline mr-1" />
                  Add GEMINI_API_KEY for real AI responses
                </>
              )}
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default AIAssistant;
