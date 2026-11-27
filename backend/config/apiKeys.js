// API Configuration
// Replace these with your actual API keys for production

module.exports = {
  // Weather API - Get free key at https://openweathermap.org/api
  OPENWEATHER_API_KEY: process.env.OPENWEATHER_API_KEY || 'demo_key',
  
  // Google Maps API - Get at https://console.cloud.google.com/
  GOOGLE_MAPS_API_KEY: process.env.GOOGLE_MAPS_API_KEY || 'demo_key',
  
  // OpenAI API - Get at https://platform.openai.com/
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || 'demo_key',
  
  // Google Gemini API - Get FREE key at https://aistudio.google.com/app/apikey
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || 'demo_key',
  
  // Cloudinary for image uploads - Get at https://cloudinary.com/
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || 'demo',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || 'demo_key',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || 'demo_secret',
  
  // Web Push VAPID keys - Generate at https://vapidkeys.com/
  VAPID_PUBLIC_KEY: process.env.VAPID_PUBLIC_KEY || 'demo_public_key',
  VAPID_PRIVATE_KEY: process.env.VAPID_PRIVATE_KEY || 'demo_private_key',
  
  // Flag to use real APIs (set to true when you have valid keys)
  USE_REAL_APIS: process.env.USE_REAL_APIS === 'true' || false
};
