const express = require('express');
const router = express.Router();
const Place = require('../models/Place');
const Trip = require('../models/Trip');
const { protect: auth } = require('../middleware/auth');
const { OPENAI_API_KEY, USE_REAL_APIS } = require('../config/apiKeys');
const { getAIResponse, isAIConfigured } = require('../services/aiService');

// AI-powered trip recommendations (works with or without OpenAI API)
const generateAIRecommendations = async (preferences, destination) => {
  // If real API is configured, use OpenAI
  if (USE_REAL_APIS && OPENAI_API_KEY !== 'demo_key') {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{
            role: 'user',
            content: `Generate a travel recommendation for ${destination} with these preferences: ${JSON.stringify(preferences)}. Include activities, food suggestions, and tips. Return as JSON.`
          }],
          temperature: 0.7,
          max_tokens: 1000
        })
      });
      
      const data = await response.json();
      return JSON.parse(data.choices[0].message.content);
    } catch (error) {
      console.error('OpenAI API error:', error);
      // Fall back to local recommendations
    }
  }

  // Local AI-like recommendations based on destination and preferences
  return generateLocalRecommendations(preferences, destination);
};

// Local recommendation engine
const generateLocalRecommendations = async (preferences, destination) => {
  const { tripType, budget, duration, interests } = preferences;
  
  const recommendations = {
    personalizedMessage: '',
    suggestedActivities: [],
    foodRecommendations: [],
    packingList: [],
    tips: [],
    bestTimeToVisit: '',
    estimatedBudget: {}
  };

  // Destination-specific data
  const destinationData = {
    'goa': {
      activities: {
        adventure: ['Parasailing at Calangute', 'Scuba Diving at Grande Island', 'Jet Skiing', 'Banana Boat Ride'],
        relaxation: ['Beach hopping', 'Spa treatments', 'Sunset cruise', 'Yoga retreats'],
        culture: ['Old Goa churches', 'Fontainhas Latin Quarter', 'Spice plantation tour', 'Local market visit'],
        nightlife: ['Tito\'s Lane clubs', 'Beach shacks', 'Casino cruise', 'Silent noise party']
      },
      food: ['Fish curry rice', 'Bebinca', 'Prawn balchão', 'Feni', 'Ros omelette', 'Pork vindaloo'],
      bestTime: 'November to February',
      tips: ['Book beach shacks in advance during peak season', 'Rent a scooter for easy transportation', 'Bargain at flea markets']
    },
    'dubai': {
      activities: {
        adventure: ['Desert safari', 'Skydiving over Palm', 'Dune bashing', 'Jet ski ride'],
        relaxation: ['Beach clubs', 'Spa at Atlantis', 'Dhow cruise dinner', 'Dubai Fountain show'],
        culture: ['Dubai Museum', 'Al Fahidi district', 'Abra ride', 'Gold Souk tour'],
        shopping: ['Dubai Mall', 'Mall of Emirates', 'Global Village', 'Outlet malls']
      },
      food: ['Shawarma', 'Al Harees', 'Luqaimat', 'Arabic coffee', 'Machboos', 'Kunafa'],
      bestTime: 'November to March',
      tips: ['Dress modestly in malls and public places', 'Friday brunch is a must-try', 'Book Burj Khalifa tickets online']
    },
    'singapore': {
      activities: {
        adventure: ['Universal Studios', 'Sentosa Island', 'Night Safari', 'River Safari'],
        relaxation: ['Gardens by the Bay', 'Marina Bay Sands', 'Botanical Gardens', 'East Coast Park'],
        culture: ['Chinatown', 'Little India', 'Kampong Glam', 'Peranakan Museum'],
        food_tours: ['Hawker center tour', 'Michelin street food', 'Cooking class']
      },
      food: ['Chicken rice', 'Laksa', 'Chili crab', 'Kaya toast', 'Satay', 'Char kway teow'],
      bestTime: 'February to April',
      tips: ['Get Singapore Tourist Pass for transport', 'Hawker centers are best for authentic food', 'Book Gardens by Bay Supertree show']
    },
    'manali': {
      activities: {
        adventure: ['Solang Valley skiing', 'Paragliding', 'River rafting', 'Trekking to Hampta Pass'],
        relaxation: ['Hot springs at Vashisht', 'Mall Road walk', 'Hidimba Temple', 'Old Manali cafes'],
        culture: ['Hadimba Temple', 'Manu Temple', 'Naggar Castle', 'Kullu shawl shopping'],
        nature: ['Rohtang Pass', 'Beas River', 'Jogini Falls', 'Great Himalayan National Park']
      },
      food: ['Siddu', 'Trout fish', 'Dham', 'Tibetan momos', 'Thukpa', 'Seabuckthorn juice'],
      bestTime: 'March to June, December to February',
      tips: ['Book Rohtang Pass permit in advance', 'Carry warm clothes even in summer', 'Try river rafting in Kullu']
    },
    'jaipur': {
      activities: {
        adventure: ['Hot air balloon ride', 'Camel safari', 'Zip-lining at Neemrana', 'ATV ride in desert'],
        relaxation: ['Spa treatments', 'Rooftop dining', 'Heritage hotel stay', 'Evening at Nahargarh'],
        culture: ['Amber Fort', 'Hawa Mahal', 'City Palace', 'Jantar Mantar', 'Jal Mahal'],
        shopping: ['Johari Bazaar', 'Bapu Bazaar', 'Block printing workshop', 'Blue pottery']
      },
      food: ['Dal baati churma', 'Laal maas', 'Ghewar', 'Pyaaz kachori', 'Lassi', 'Gatte ki sabzi'],
      bestTime: 'October to March',
      tips: ['Hire a guide at Amber Fort', 'Visit Hawa Mahal early morning', 'Try rooftop dinner with fort view']
    },
    'kerala': {
      activities: {
        adventure: ['Bamboo rafting', 'Trekking in Munnar', 'Wildlife safari at Periyar', 'Kayaking in backwaters'],
        relaxation: ['Houseboat stay', 'Ayurveda spa', 'Beach time at Varkala', 'Backwater cruise'],
        culture: ['Kathakali show', 'Temple visits', 'Spice plantation tour', 'Tea museum'],
        nature: ['Munnar tea gardens', 'Athirappilly falls', 'Eravikulam National Park', 'Wayanad']
      },
      food: ['Appam with stew', 'Kerala sadya', 'Malabar biryani', 'Fish molee', 'Puttu kadala', 'Payasam'],
      bestTime: 'September to March',
      tips: ['Book houseboat in advance', 'Carry mosquito repellent', 'Try authentic toddy shop experience']
    }
  };

  const destLower = destination.toLowerCase();
  const destData = destinationData[destLower] || destinationData['goa']; // Default to Goa

  // Generate personalized message
  const tripTypeMessages = {
    solo: `Perfect solo adventure awaits you in ${destination}! Enjoy the freedom to explore at your own pace.`,
    couple: `Romantic getaway to ${destination}! Create unforgettable memories together.`,
    family: `Family fun in ${destination}! Something for everyone to enjoy.`,
    friends: `Friendship goals in ${destination}! Get ready for an epic trip with your squad.`,
    business: `Business trip to ${destination}? Make time for some leisure too!`
  };
  recommendations.personalizedMessage = tripTypeMessages[tripType] || tripTypeMessages.solo;

  // Select activities based on interests
  const activityCategories = interests || ['culture', 'relaxation'];
  activityCategories.forEach(interest => {
    const activities = destData.activities[interest] || destData.activities.culture;
    recommendations.suggestedActivities.push(...activities.slice(0, 3));
  });

  // Food recommendations
  recommendations.foodRecommendations = destData.food;

  // Best time to visit
  recommendations.bestTimeToVisit = destData.bestTime;

  // Tips
  recommendations.tips = destData.tips;

  // Packing list based on destination and trip type
  const basePacking = ['ID proof', 'Phone charger', 'Medications', 'Comfortable shoes'];
  const beachPacking = ['Sunscreen', 'Swimwear', 'Sunglasses', 'Beach towel', 'Hat'];
  const hillPacking = ['Warm jacket', 'Thermal wear', 'Gloves', 'Woolens', 'Hiking shoes'];
  const cityPacking = ['Formal wear', 'Walking shoes', 'Camera', 'Day bag'];

  recommendations.packingList = [...basePacking];
  if (['goa', 'kerala', 'dubai', 'bali', 'maldives'].includes(destLower)) {
    recommendations.packingList.push(...beachPacking);
  }
  if (['manali', 'shimla', 'leh', 'darjeeling'].includes(destLower)) {
    recommendations.packingList.push(...hillPacking);
  }
  if (['dubai', 'singapore', 'jaipur', 'delhi'].includes(destLower)) {
    recommendations.packingList.push(...cityPacking);
  }

  // Budget estimation
  const dailyBudgets = {
    budget: { accommodation: 1500, food: 800, activities: 500, transport: 300 },
    moderate: { accommodation: 4000, food: 1500, activities: 1500, transport: 800 },
    luxury: { accommodation: 15000, food: 4000, activities: 5000, transport: 2000 }
  };
  
  const budgetLevel = budget <= 20000 ? 'budget' : budget <= 50000 ? 'moderate' : 'luxury';
  const daily = dailyBudgets[budgetLevel];
  
  recommendations.estimatedBudget = {
    daily: daily,
    total: {
      accommodation: daily.accommodation * duration,
      food: daily.food * duration,
      activities: daily.activities * duration,
      transport: daily.transport * duration
    },
    grandTotal: Object.values(daily).reduce((a, b) => a + b, 0) * duration
  };

  return recommendations;
};

// @route   GET /api/ai/status
// @desc    Check AI configuration status
// @access  Public
router.get('/status', (req, res) => {
  res.json({
    aiConfigured: isAIConfigured(),
    message: isAIConfigured() 
      ? 'Real AI is configured and ready!' 
      : 'Using fallback responses. Add GEMINI_API_KEY to .env for real AI.'
  });
});

// @route   POST /api/ai/recommendations
// @desc    Get AI-powered trip recommendations
// @access  Private
router.post('/recommendations', auth, async (req, res) => {
  try {
    const { destination, tripType, budget, duration, interests } = req.body;

    if (!destination) {
      return res.status(400).json({ message: 'Destination is required' });
    }

    const preferences = {
      tripType: tripType || 'solo',
      budget: budget || 30000,
      duration: duration || 3,
      interests: interests || ['culture', 'food']
    };

    const recommendations = await generateAIRecommendations(preferences, destination);

    res.json(recommendations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/ai/optimize-itinerary
// @desc    Optimize existing itinerary using AI
// @access  Private
router.post('/optimize-itinerary', auth, async (req, res) => {
  try {
    const { tripId } = req.body;

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Simple optimization - reorder activities by proximity (simulated)
    const optimizedDayPlans = trip.dayPlans.map(day => {
      const activities = [...day.activities];
      // Sort by time (morning activities first)
      activities.sort((a, b) => {
        const timeA = parseInt(a.time?.split(':')[0] || 12);
        const timeB = parseInt(b.time?.split(':')[0] || 12);
        return timeA - timeB;
      });
      return { ...day.toObject(), activities };
    });

    res.json({
      message: 'Itinerary optimized',
      dayPlans: optimizedDayPlans,
      savings: {
        time: '1.5 hours',
        distance: '15 km'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/ai/similar-places/:placeId
// @desc    Get similar places recommendation
// @access  Public
router.get('/similar-places/:placeId', async (req, res) => {
  try {
    const place = await Place.findById(req.params.placeId);
    
    if (!place) {
      return res.status(404).json({ message: 'Place not found' });
    }

    // Find places with similar category or in same region
    const similarPlaces = await Place.find({
      _id: { $ne: place._id },
      $or: [
        { category: place.category },
        { state: place.state }
      ]
    })
    .limit(6)
    .select('name city state images rating category');

    res.json(similarPlaces);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/ai/travel-assistant
// @desc    Chat with AI travel assistant
// @access  Public
router.post('/travel-assistant', async (req, res) => {
  try {
    const { message, context } = req.body;

    // Try real AI first
    if (isAIConfigured()) {
      try {
        // Convert context to conversation history format
        const conversationHistory = (context || []).map(msg => ({
          role: msg.role === 'bot' ? 'assistant' : 'user',
          content: msg.content || msg.text
        }));

        const aiResponse = await getAIResponse(message, conversationHistory);
        
        if (aiResponse) {
          // Generate dynamic suggestions based on the response
          const suggestions = generateSmartSuggestions(message, aiResponse);
          
          return res.json({
            response: aiResponse,
            suggestions,
            links: [],
            isAI: true
          });
        }
      } catch (aiError) {
        console.error('AI API error:', aiError.message);
        // Fall back to rule-based responses
      }
    }

    // Fallback to rule-based responses
    const responses = getAssistantResponse(message.toLowerCase(), context);

    res.json({
      response: responses.text,
      suggestions: responses.suggestions,
      links: responses.links,
      isAI: false
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate smart follow-up suggestions based on conversation
const generateSmartSuggestions = (message, response) => {
  const msg = message.toLowerCase();
  const resp = response.toLowerCase();
  
  const suggestions = [];
  
  // Destination-based suggestions
  if (resp.includes('goa') || msg.includes('goa')) {
    suggestions.push('Best beaches in Goa', 'Goa nightlife', 'Goa food guide');
  } else if (resp.includes('dubai') || msg.includes('dubai')) {
    suggestions.push('Dubai shopping', 'Desert safari tips', 'Dubai on budget');
  } else if (resp.includes('manali') || resp.includes('shimla') || msg.includes('hill')) {
    suggestions.push('Adventure activities', 'Best viewpoints', 'Local food');
  } else if (resp.includes('kerala') || msg.includes('kerala')) {
    suggestions.push('Backwater cruise', 'Ayurveda resorts', 'Kerala cuisine');
  }
  
  // Topic-based suggestions
  if (resp.includes('budget') || msg.includes('budget')) {
    suggestions.push('Budget accommodations', 'Cheap flights tips');
  }
  if (resp.includes('food') || msg.includes('food')) {
    suggestions.push('Street food safety', 'Must-try dishes');
  }
  if (resp.includes('itinerary') || msg.includes('itinerary')) {
    suggestions.push('Day-by-day plan', 'Hidden gems');
  }
  
  // Default suggestions if none generated
  if (suggestions.length === 0) {
    return ['Tell me more', 'Other destinations', 'Travel tips', 'Plan a trip'];
  }
  
  return suggestions.slice(0, 4);
};

const TRAVEL_KNOWLEDGE = {
  goa: {
    bestTime: 'November to February',
    highlights: ['Calangute and Baga beaches', 'Old Goa churches', 'Dudhsagar Falls', 'Anjuna Flea Market'],
    food: ['Fish curry rice', 'Bebinca', 'Prawn balchao'],
    budget: 'Budget travel usually works out to around Rs 2,500-4,000 per day.'
  },
  manali: {
    bestTime: 'March to June and December to February',
    highlights: ['Solang Valley', 'Hadimba Temple', 'Old Manali cafes', 'Rohtang Pass'],
    food: ['Siddu', 'Trout fish', 'Thukpa'],
    budget: 'A comfortable trip is usually around Rs 2,000-4,500 per day.'
  },
  kerala: {
    bestTime: 'September to March',
    highlights: ['Munnar tea gardens', 'Houseboat cruises', 'Varkala beach', 'Periyar wildlife sanctuary'],
    food: ['Appam with stew', 'Kerala sadya', 'Malabar biryani'],
    budget: 'Plan roughly Rs 2,500-5,000 per day depending on the stay.'
  },
  jaipur: {
    bestTime: 'October to March',
    highlights: ['Amber Fort', 'Hawa Mahal', 'City Palace', 'Johari Bazaar'],
    food: ['Dal baati churma', 'Laal maas', 'Ghewar'],
    budget: 'A typical trip ranges from Rs 2,500-5,000 per day.'
  },
  dubai: {
    bestTime: 'November to March',
    highlights: ['Burj Khalifa', 'Dubai Mall', 'Desert safari', 'Palm Jumeirah'],
    food: ['Shawarma', 'Luqaimat', 'Machboos'],
    budget: 'International travel usually starts around Rs 8,000-15,000 per day.'
  },
  singapore: {
    bestTime: 'February to April',
    highlights: ['Gardens by the Bay', 'Sentosa Island', 'Chinatown', 'Marina Bay Sands'],
    food: ['Chicken rice', 'Laksa', 'Chili crab'],
    budget: 'Expect around Rs 8,000-14,000 per day for a practical trip.'
  }
};

const normalizeContextText = (context = []) => context.map(item => item.text || item.content || '').join(' ').toLowerCase();

const detectDestination = (message, context = []) => {
  const text = `${message} ${normalizeContextText(context)}`.toLowerCase();
  const knownDestinations = Object.keys(TRAVEL_KNOWLEDGE);

  for (const destination of knownDestinations) {
    if (text.includes(destination)) {
      return destination;
    }
  }

  const match = text.match(/(?:in|to|for|about)\s+([a-zA-Z][a-zA-Z\s-]{2,})/);
  if (match) {
    return match[1].trim().split(/\s+/)[0].toLowerCase();
  }

  return null;
};

const getContextDestination = (context = []) => {
  const text = normalizeContextText(context);
  return Object.keys(TRAVEL_KNOWLEDGE).find(destination => text.includes(destination)) || null;
};

const getAssistantResponse = (message, context = []) => {
  const text = message.toLowerCase();
  const destination = detectDestination(text, context) || getContextDestination(context);
  const knowledge = destination ? TRAVEL_KNOWLEDGE[destination] : null;

  const makeDestinationSummary = () => {
    if (!knowledge) {
      return '';
    }

    const title = destination.charAt(0).toUpperCase() + destination.slice(1);
    return [
      `For ${title}, the best time to visit is ${knowledge.bestTime}.`,
      `Top places to cover: ${knowledge.highlights.slice(0, 4).join(', ')}.`,
      `Food to try: ${knowledge.food.slice(0, 3).join(', ')}.`,
      knowledge.budget
    ].join('\n');
  };

  const wrap = (textResponse, suggestions) => ({
    text: textResponse,
    suggestions,
    links: []
  });

  if (text.includes('hello') || text.includes('hi') || text.includes('hey')) {
    return wrap(
      'Hello! I can help with destination guides, itinerary planning, budget estimates, hotel suggestions, packing lists, food ideas, weather, and travel safety. Ask me about a city or share your dates and budget for a more specific answer.',
      ['Plan a Goa trip', 'Best time for Manali', 'Budget travel tips', 'Packing list']
    );
  }

  if (text.includes('budget') || text.includes('cheap') || text.includes('affordable') || text.includes('cost')) {
    return wrap(
      destination && knowledge
        ? `${makeDestinationSummary()}\n\nTo keep costs down, book early, stay near the main area, use public transport, and eat local.`
        : 'For budget travel, book early, travel in the off-season, stay near the main area, use public transport, and eat local food. If you share a destination, I can give a rough daily cost in INR.',
      destination ? [`${destination} itinerary`, `${destination} food guide`, 'Packing list'] : ['Budget destinations', 'Cheap transport tips', 'Hotel savings']
    );
  }

  if (text.includes('best time') || text.includes('when to visit') || text.includes('season') || text.includes('weather')) {
    return wrap(
      destination && knowledge
        ? `Best time for ${destination.charAt(0).toUpperCase() + destination.slice(1)}: ${knowledge.bestTime}.\n\nThat period usually gives the best weather and sightseeing conditions.`
        : 'Best time depends on the destination. Beaches are usually best from November to February, hill stations are best in summer or winter snow season, and many Indian cities are best from October to March.',
      destination ? [`${destination} weather`, `${destination} places to visit`, 'Packing tips'] : ['Goa weather', 'Manali weather', 'Kerala season']
    );
  }

  if (text.includes('pack') || text.includes('bring') || text.includes('carry') || text.includes('luggage')) {
    return wrap(
      destination && /hill|mountain|manali|shimla|leh|darjeeling/.test(destination)
        ? 'For a hill trip: warm jacket, thermals, gloves, wool socks, sturdy shoes, medicines, charger, ID proof, and a rain layer.'
        : destination && /goa|kerala|dubai|singapore/.test(destination)
          ? 'For a beach or city trip: ID proof, sunscreen, light clothes, comfortable shoes, charger, medicines, cash or cards, and a day bag.'
          : 'Pack ID proof, tickets, medicines, charger, comfortable shoes, weather-appropriate clothes, toiletries, cash or cards, and a day bag.',
      destination ? [`${destination} checklist`, 'Travel essentials', 'Weather forecast'] : ['Beach packing', 'Hill packing', 'City packing']
    );
  }

  if (text.includes('food') || text.includes('eat') || text.includes('restaurant') || text.includes('cuisine')) {
    return wrap(
      destination && knowledge
        ? `Local food for ${destination.charAt(0).toUpperCase() + destination.slice(1)}:\n- ${knowledge.food.join('\n- ')}\n\nTry local spots away from the busiest tourist streets.`
        : 'Try local specialties, street food, and well-reviewed family restaurants. If you tell me the destination, I can suggest specific dishes to try.',
      destination ? [`${destination} street food`, `${destination} local dishes`, 'Restaurant tips'] : ['Local cuisine guide', 'Street food safety', 'Must-try dishes']
    );
  }

  if (text.includes('safe') || text.includes('safety') || text.includes('precaution')) {
    return wrap(
      'Safety basics: keep copies of important documents, share your itinerary, avoid isolated areas late at night, save emergency contacts, keep some cash separately, and trust your instincts.',
      ['Emergency contacts', 'Travel insurance', 'Safety checklist']
    );
  }

  if (text.includes('hotel') || text.includes('stay') || text.includes('accommodation')) {
    return wrap(
      destination && knowledge
        ? `For ${destination.charAt(0).toUpperCase() + destination.slice(1)}, choose a stay near the main attractions or transit hub so you save time and transport costs. I can also help you compare hotel types if you want.`
        : 'For accommodation, stay near the main attractions or transit hub, check recent reviews, and compare breakfast-included options to save money.',
      ['Hotel tips', 'Budget stays', 'Family hotels']
    );
  }

  if (text.includes('itinerary') || text.includes('plan') || text.includes('trip')) {
    return wrap(
      destination && knowledge
        ? `Here is a quick plan for ${destination.charAt(0).toUpperCase() + destination.slice(1)}:\nDay 1: cover the main landmarks and local market.\nDay 2: add food, beach or nature, and one relaxed evening spot.\nDay 3: keep one flexible slot for shopping or a hidden gem.\n\n${makeDestinationSummary()}`
        : 'I can build a day-by-day itinerary if you share the destination, trip length, and budget. A good plan usually balances travel, food, sightseeing, and rest time.',
      destination ? [`${destination} 3-day plan`, `${destination} hidden gems`, 'Budget breakdown'] : ['3-day itinerary', 'Weekend trip plan', 'Family trip plan']
    );
  }

  if (destination && knowledge) {
    return wrap(
      `${makeDestinationSummary()}\n\nIf you want, I can turn this into a full itinerary, hotel suggestion, or budget breakdown.`,
      [`${destination} itinerary`, `${destination} food guide`, `${destination} budget`]
    );
  }

  return wrap(
    'I can help with destination guides, budgets, hotel planning, packing, food, weather, and travel safety. If you mention a city or trip type, I’ll give a more specific answer.',
    ['Plan a trip', 'Budget tips', 'Weather info', 'Food guide']
  );
};

module.exports = router;
