// AI Service - Handles real AI chat using Gemini or OpenAI
const { GEMINI_API_KEY, OPENAI_API_KEY } = require('../config/apiKeys');

const TRAVEL_SYSTEM_PROMPT = `You are an expert AI travel assistant. You help users plan trips, recommend destinations, provide travel tips, suggest itineraries, and answer all travel-related questions.

Your capabilities:
- Recommend destinations based on preferences (budget, weather, interests)
- Create detailed day-by-day itineraries
- Provide packing lists for different trip types
- Share local food recommendations
- Give safety tips and cultural advice
- Suggest budget optimization strategies
- Provide weather and best time to visit information

Guidelines:
- Be friendly, helpful, and concise
- Provide specific, actionable recommendations
- Include estimated costs in INR when relevant
- Mention safety tips when appropriate
- Suggest alternatives when possible
- Use emojis sparingly to make responses engaging
- If you don't know something specific, acknowledge it and provide general guidance`;

// Call Google Gemini API
const callGeminiAPI = async (message, conversationHistory = []) => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;
  
  // Build conversation with system context
  const contents = [
    {
      role: 'user',
      parts: [{ text: TRAVEL_SYSTEM_PROMPT + '\n\nPlease acknowledge you understand your role.' }]
    },
    {
      role: 'model',
      parts: [{ text: 'I understand! I\'m your expert AI travel assistant, ready to help with destinations, itineraries, packing lists, food recommendations, safety tips, and all things travel. How can I help you today?' }]
    }
  ];

  // Add conversation history
  conversationHistory.forEach(msg => {
    contents.push({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    });
  });

  // Add current message
  contents.push({
    role: 'user',
    parts: [{ text: message }]
  });

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents,
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024
      },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' }
      ]
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Gemini API error');
  }

  const data = await response.json();
  
  if (!data.candidates || !data.candidates[0]?.content?.parts[0]?.text) {
    throw new Error('Invalid response from Gemini');
  }

  return data.candidates[0].content.parts[0].text;
};

// Call OpenAI API
const callOpenAIAPI = async (message, conversationHistory = []) => {
  const messages = [
    { role: 'system', content: TRAVEL_SYSTEM_PROMPT }
  ];

  // Add conversation history
  conversationHistory.forEach(msg => {
    messages.push({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content
    });
  });

  // Add current message
  messages.push({ role: 'user', content: message });

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages,
      temperature: 0.7,
      max_tokens: 1024
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'OpenAI API error');
  }

  const data = await response.json();
  return data.choices[0].message.content;
};

// Main function to get AI response
const getAIResponse = async (message, conversationHistory = []) => {
  // Try Gemini first (free tier), then OpenAI
  if (GEMINI_API_KEY && GEMINI_API_KEY !== 'demo_key') {
    try {
      console.log('Using Gemini API...');
      return await callGeminiAPI(message, conversationHistory);
    } catch (error) {
      console.error('Gemini API error:', error.message);
      // Fall through to OpenAI
    }
  }

  if (OPENAI_API_KEY && OPENAI_API_KEY !== 'demo_key') {
    try {
      console.log('Using OpenAI API...');
      return await callOpenAIAPI(message, conversationHistory);
    } catch (error) {
      console.error('OpenAI API error:', error.message);
    }
  }

  // No API configured
  return null;
};

// Check if real AI is available
const isAIConfigured = () => {
  return (GEMINI_API_KEY && GEMINI_API_KEY !== 'demo_key') || 
         (OPENAI_API_KEY && OPENAI_API_KEY !== 'demo_key');
};

module.exports = {
  getAIResponse,
  isAIConfigured,
  callGeminiAPI,
  callOpenAIAPI
};
