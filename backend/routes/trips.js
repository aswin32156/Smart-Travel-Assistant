const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Trip = require('../models/Trip');
const Place = require('../models/Place');
const { protect } = require('../middleware/auth');

// Destination-specific attractions database
const destinationAttractions = {
  goa: [
    { name: 'Baga Beach', category: 'beach', description: 'Famous beach known for water sports and nightlife', entryFee: 0, duration: '3-4 hours', bestTime: 'Morning or Sunset' },
    { name: 'Calangute Beach', category: 'beach', description: 'Queen of Beaches - largest beach in North Goa', entryFee: 0, duration: '2-3 hours', bestTime: 'Early morning' },
    { name: 'Fort Aguada', category: 'historical', description: '17th-century Portuguese fort with lighthouse', entryFee: 50, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Basilica of Bom Jesus', category: 'religious', description: 'UNESCO World Heritage Site, houses St. Francis Xavier remains', entryFee: 0, duration: '1-2 hours', bestTime: 'Morning' },
    { name: 'Anjuna Flea Market', category: 'shopping', description: 'Famous Wednesday market for souvenirs and clothes', entryFee: 0, duration: '3 hours', bestTime: 'Afternoon' },
    { name: 'Dudhsagar Falls', category: 'nature', description: 'One of India\'s tallest waterfalls (310m)', entryFee: 400, duration: '5-6 hours', bestTime: 'Monsoon/Post-monsoon' },
    { name: 'Chapora Fort', category: 'historical', description: 'Famous Dil Chahta Hai fort with panoramic views', entryFee: 0, duration: '1-2 hours', bestTime: 'Sunset' },
    { name: 'Palolem Beach', category: 'beach', description: 'Crescent-shaped beach perfect for swimming', entryFee: 0, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Se Cathedral', category: 'religious', description: 'Largest church in Asia with Golden Bell', entryFee: 0, duration: '1 hour', bestTime: 'Morning' },
    { name: 'Spice Plantation Tour', category: 'nature', description: 'Experience Goan spice gardens and traditional lunch', entryFee: 400, duration: '3 hours', bestTime: 'Morning' },
    { name: 'Casino Cruise', category: 'entertainment', description: 'Floating casinos on Mandovi River', entryFee: 2000, duration: '4 hours', bestTime: 'Evening' },
    { name: 'Fontainhas Latin Quarter', category: 'cultural', description: 'Portuguese heritage area with colorful houses', entryFee: 0, duration: '2 hours', bestTime: 'Morning' }
  ],
  manali: [
    { name: 'Rohtang Pass', category: 'nature', description: 'High mountain pass with snow activities', entryFee: 550, duration: '5-6 hours', bestTime: 'Morning' },
    { name: 'Solang Valley', category: 'adventure', description: 'Adventure sports hub - paragliding, skiing', entryFee: 0, duration: '4-5 hours', bestTime: 'Morning' },
    { name: 'Hadimba Temple', category: 'religious', description: 'Ancient cave temple in cedar forest', entryFee: 0, duration: '1-2 hours', bestTime: 'Morning' },
    { name: 'Old Manali', category: 'cultural', description: 'Bohemian village with cafes and shops', entryFee: 0, duration: '3-4 hours', bestTime: 'Afternoon' },
    { name: 'Vashisht Hot Springs', category: 'nature', description: 'Natural hot water springs and temple', entryFee: 0, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Jogini Waterfall', category: 'nature', description: 'Beautiful waterfall via scenic trek', entryFee: 0, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Mall Road Manali', category: 'shopping', description: 'Main shopping street with local handicrafts', entryFee: 0, duration: '2-3 hours', bestTime: 'Evening' },
    { name: 'Manu Temple', category: 'religious', description: 'Temple dedicated to sage Manu', entryFee: 0, duration: '1 hour', bestTime: 'Morning' },
    { name: 'Beas River Rafting', category: 'adventure', description: 'White water rafting experience', entryFee: 1000, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Naggar Castle', category: 'historical', description: 'Medieval castle with art gallery', entryFee: 15, duration: '2 hours', bestTime: 'Afternoon' },
    { name: 'Himalayan Nyingmapa Gompa', category: 'religious', description: 'Tibetan Buddhist monastery', entryFee: 0, duration: '1-2 hours', bestTime: 'Morning' },
    { name: 'Jana Waterfall', category: 'nature', description: 'Hidden gem with pristine waterfall', entryFee: 0, duration: '2-3 hours', bestTime: 'Morning' }
  ],
  jaipur: [
    { name: 'Amber Fort', category: 'historical', description: 'Majestic hilltop fort with elephant rides', entryFee: 500, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Hawa Mahal', category: 'historical', description: 'Iconic Palace of Winds with 953 windows', entryFee: 50, duration: '1-2 hours', bestTime: 'Morning' },
    { name: 'City Palace', category: 'historical', description: 'Royal residence with museum and courtyards', entryFee: 500, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Jantar Mantar', category: 'historical', description: 'UNESCO site - world\'s largest stone sundial', entryFee: 50, duration: '1-2 hours', bestTime: 'Morning' },
    { name: 'Nahargarh Fort', category: 'historical', description: 'Fort with panoramic city views', entryFee: 50, duration: '2-3 hours', bestTime: 'Sunset' },
    { name: 'Jal Mahal', category: 'historical', description: 'Water palace in Man Sagar Lake', entryFee: 0, duration: '1 hour', bestTime: 'Evening' },
    { name: 'Albert Hall Museum', category: 'cultural', description: 'Indo-Saracenic architecture museum', entryFee: 150, duration: '2 hours', bestTime: 'Afternoon' },
    { name: 'Johari Bazaar', category: 'shopping', description: 'Famous market for jewelry and textiles', entryFee: 0, duration: '3 hours', bestTime: 'Evening' },
    { name: 'Birla Mandir', category: 'religious', description: 'White marble temple on elevated ground', entryFee: 0, duration: '1-2 hours', bestTime: 'Evening' },
    { name: 'Galtaji Temple', category: 'religious', description: 'Ancient temple complex with holy kunds', entryFee: 0, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Jaigarh Fort', category: 'historical', description: 'Fort housing world\'s largest cannon', entryFee: 85, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Chokhi Dhani', category: 'cultural', description: 'Rajasthani village theme park with dinner', entryFee: 700, duration: '4 hours', bestTime: 'Evening' }
  ],
  kerala: [
    { name: 'Alleppey Backwaters', category: 'nature', description: 'Houseboat cruise through scenic backwaters', entryFee: 0, duration: '6-8 hours', bestTime: 'Full day' },
    { name: 'Munnar Tea Gardens', category: 'nature', description: 'Scenic tea plantations and factory visit', entryFee: 100, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Fort Kochi', category: 'historical', description: 'Historic area with Chinese fishing nets', entryFee: 0, duration: '3-4 hours', bestTime: 'Morning/Evening' },
    { name: 'Periyar Wildlife Sanctuary', category: 'nature', description: 'Tiger reserve with boat safari', entryFee: 300, duration: '4-5 hours', bestTime: 'Morning' },
    { name: 'Varkala Beach', category: 'beach', description: 'Cliff beach with mineral springs', entryFee: 0, duration: '3-4 hours', bestTime: 'Morning/Sunset' },
    { name: 'Athirapally Falls', category: 'nature', description: 'Niagara of India - largest waterfall in Kerala', entryFee: 40, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Kathakali Performance', category: 'cultural', description: 'Traditional dance drama show', entryFee: 350, duration: '2 hours', bestTime: 'Evening' },
    { name: 'Mattancherry Palace', category: 'historical', description: 'Dutch Palace with Kerala murals', entryFee: 5, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Eravikulam National Park', category: 'nature', description: 'Home to endangered Nilgiri Tahr', entryFee: 125, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Kovalam Beach', category: 'beach', description: 'Crescent shaped beach with lighthouse', entryFee: 0, duration: '3-4 hours', bestTime: 'Morning/Evening' },
    { name: 'Jew Town Kochi', category: 'cultural', description: 'Antique shops and synagogue', entryFee: 5, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Ayurvedic Spa Experience', category: 'wellness', description: 'Traditional Kerala massage therapy', entryFee: 2000, duration: '2-3 hours', bestTime: 'Afternoon' }
  ],
  shimla: [
    { name: 'The Ridge', category: 'landmark', description: 'Heart of Shimla with panoramic views', entryFee: 0, duration: '2 hours', bestTime: 'Evening' },
    { name: 'Mall Road', category: 'shopping', description: 'Main shopping and walking street', entryFee: 0, duration: '2-3 hours', bestTime: 'Evening' },
    { name: 'Jakhu Temple', category: 'religious', description: 'Ancient temple with giant Hanuman statue', entryFee: 0, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Kufri', category: 'nature', description: 'Hill station for skiing and yak rides', entryFee: 0, duration: '4-5 hours', bestTime: 'Full day' },
    { name: 'Christ Church', category: 'religious', description: 'Second oldest church in North India', entryFee: 0, duration: '1 hour', bestTime: 'Morning' },
    { name: 'Toy Train Ride', category: 'experience', description: 'UNESCO heritage Kalka-Shimla railway', entryFee: 300, duration: '5-6 hours', bestTime: 'Morning' },
    { name: 'Viceregal Lodge', category: 'historical', description: 'British-era building with gardens', entryFee: 30, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Chadwick Falls', category: 'nature', description: 'Waterfall amidst dense forest', entryFee: 0, duration: '2-3 hours', bestTime: 'Monsoon' },
    { name: 'Scandal Point', category: 'landmark', description: 'Historic viewpoint on Mall Road', entryFee: 0, duration: '1 hour', bestTime: 'Evening' },
    { name: 'Annandale', category: 'nature', description: 'Open ground for picnics and sports', entryFee: 0, duration: '2 hours', bestTime: 'Afternoon' },
    { name: 'State Museum', category: 'cultural', description: 'Himachal history and art museum', entryFee: 20, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Green Valley', category: 'nature', description: 'Scenic valley on way to Kufri', entryFee: 0, duration: '1-2 hours', bestTime: 'Morning' }
  ],
  mumbai: [
    { name: 'Gateway of India', category: 'landmark', description: 'Iconic arch monument on waterfront', entryFee: 0, duration: '1-2 hours', bestTime: 'Morning/Evening' },
    { name: 'Marine Drive', category: 'landmark', description: 'Queen\'s Necklace - scenic promenade', entryFee: 0, duration: '2 hours', bestTime: 'Sunset' },
    { name: 'Elephanta Caves', category: 'historical', description: 'UNESCO rock-cut cave temples', entryFee: 40, duration: '4-5 hours', bestTime: 'Morning' },
    { name: 'Siddhivinayak Temple', category: 'religious', description: 'Famous Ganesh temple', entryFee: 0, duration: '1-2 hours', bestTime: 'Morning' },
    { name: 'Chhatrapati Shivaji Terminus', category: 'historical', description: 'UNESCO heritage Victorian Gothic station', entryFee: 0, duration: '1 hour', bestTime: 'Afternoon' },
    { name: 'Juhu Beach', category: 'beach', description: 'Celebrity beach with street food', entryFee: 0, duration: '2-3 hours', bestTime: 'Evening' },
    { name: 'Colaba Causeway', category: 'shopping', description: 'Street shopping paradise', entryFee: 0, duration: '3-4 hours', bestTime: 'Afternoon' },
    { name: 'Haji Ali Dargah', category: 'religious', description: 'Mosque on islet in Arabian Sea', entryFee: 0, duration: '2 hours', bestTime: 'Low tide' },
    { name: 'Kanheri Caves', category: 'historical', description: 'Buddhist caves in national park', entryFee: 35, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Dharavi Slum Tour', category: 'cultural', description: 'Insightful tour of Asia\'s largest slum', entryFee: 600, duration: '3 hours', bestTime: 'Morning' },
    { name: 'Crawford Market', category: 'shopping', description: 'Heritage wholesale market', entryFee: 0, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Bollywood Studio Tour', category: 'entertainment', description: 'Behind the scenes of Hindi cinema', entryFee: 1500, duration: '4 hours', bestTime: 'Afternoon' }
  ],
  delhi: [
    { name: 'Red Fort', category: 'historical', description: 'UNESCO Mughal fortress complex', entryFee: 35, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Qutub Minar', category: 'historical', description: 'UNESCO tallest brick minaret', entryFee: 35, duration: '2 hours', bestTime: 'Morning' },
    { name: 'India Gate', category: 'landmark', description: 'War memorial and iconic landmark', entryFee: 0, duration: '1-2 hours', bestTime: 'Evening' },
    { name: 'Humayun\'s Tomb', category: 'historical', description: 'UNESCO Mughal garden tomb', entryFee: 35, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Lotus Temple', category: 'religious', description: 'Bahai temple in lotus shape', entryFee: 0, duration: '1-2 hours', bestTime: 'Afternoon' },
    { name: 'Akshardham Temple', category: 'religious', description: 'Modern Hindu temple complex', entryFee: 0, duration: '4-5 hours', bestTime: 'Afternoon' },
    { name: 'Chandni Chowk', category: 'shopping', description: 'Historic market and food street', entryFee: 0, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Jama Masjid', category: 'religious', description: 'India\'s largest mosque', entryFee: 0, duration: '1-2 hours', bestTime: 'Morning' },
    { name: 'Raj Ghat', category: 'historical', description: 'Gandhi\'s memorial', entryFee: 0, duration: '1 hour', bestTime: 'Morning' },
    { name: 'Lodhi Gardens', category: 'nature', description: 'Historic park with Mughal tombs', entryFee: 0, duration: '2 hours', bestTime: 'Morning' },
    { name: 'National Museum', category: 'cultural', description: 'India\'s largest museum', entryFee: 20, duration: '3 hours', bestTime: 'Afternoon' },
    { name: 'Hauz Khas Village', category: 'cultural', description: 'Urban village with cafes and ruins', entryFee: 0, duration: '3 hours', bestTime: 'Evening' }
  ],
  udaipur: [
    { name: 'City Palace', category: 'historical', description: 'Largest palace complex in Rajasthan', entryFee: 300, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Lake Pichola', category: 'nature', description: 'Scenic lake with boat rides', entryFee: 400, duration: '2 hours', bestTime: 'Sunset' },
    { name: 'Jag Mandir', category: 'historical', description: 'Island palace in Lake Pichola', entryFee: 500, duration: '2-3 hours', bestTime: 'Afternoon' },
    { name: 'Saheliyon Ki Bari', category: 'historical', description: 'Garden of Maidens with fountains', entryFee: 10, duration: '1-2 hours', bestTime: 'Morning' },
    { name: 'Jagdish Temple', category: 'religious', description: 'Indo-Aryan style Vishnu temple', entryFee: 0, duration: '1 hour', bestTime: 'Morning' },
    { name: 'Fateh Sagar Lake', category: 'nature', description: 'Artificial lake with islands', entryFee: 0, duration: '2 hours', bestTime: 'Evening' },
    { name: 'Monsoon Palace', category: 'historical', description: 'Hilltop palace with city views', entryFee: 80, duration: '2 hours', bestTime: 'Sunset' },
    { name: 'Bagore Ki Haveli', category: 'cultural', description: 'Haveli museum with folk dance shows', entryFee: 100, duration: '2-3 hours', bestTime: 'Evening' },
    { name: 'Vintage Car Museum', category: 'cultural', description: 'Royal family\'s car collection', entryFee: 250, duration: '1-2 hours', bestTime: 'Afternoon' },
    { name: 'Haldighati', category: 'historical', description: 'Historic battlefield of Maharana Pratap', entryFee: 0, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Shilpgram', category: 'cultural', description: 'Rural arts and crafts village', entryFee: 50, duration: '2-3 hours', bestTime: 'Afternoon' },
    { name: 'Ambrai Ghat', category: 'landmark', description: 'Scenic ghat for lake views', entryFee: 0, duration: '1-2 hours', bestTime: 'Sunset' }
  ],
  varanasi: [
    { name: 'Dashashwamedh Ghat', category: 'religious', description: 'Main ghat for Ganga Aarti', entryFee: 0, duration: '2-3 hours', bestTime: 'Evening' },
    { name: 'Kashi Vishwanath Temple', category: 'religious', description: 'One of 12 Jyotirlingas', entryFee: 0, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Morning Boat Ride', category: 'experience', description: 'Sunrise boat ride on Ganges', entryFee: 300, duration: '2 hours', bestTime: 'Sunrise' },
    { name: 'Sarnath', category: 'religious', description: 'Where Buddha gave first sermon', entryFee: 20, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Assi Ghat', category: 'religious', description: 'Peaceful ghat for morning rituals', entryFee: 0, duration: '1-2 hours', bestTime: 'Morning' },
    { name: 'Manikarnika Ghat', category: 'religious', description: 'Sacred cremation ghat', entryFee: 0, duration: '1 hour', bestTime: 'Daytime' },
    { name: 'Ramnagar Fort', category: 'historical', description: 'Fort and museum across Ganges', entryFee: 15, duration: '2-3 hours', bestTime: 'Afternoon' },
    { name: 'BHU Campus', category: 'cultural', description: 'Beautiful university campus and museum', entryFee: 0, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Vishwanath Gali', category: 'shopping', description: 'Lane for silk and brassware', entryFee: 0, duration: '2-3 hours', bestTime: 'Afternoon' },
    { name: 'Tulsi Manas Temple', category: 'religious', description: 'Modern marble temple', entryFee: 0, duration: '1 hour', bestTime: 'Morning' },
    { name: 'Chunar Fort', category: 'historical', description: 'Ancient fort on Ganges bank', entryFee: 25, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Alamgir Mosque', category: 'religious', description: 'Historic mosque with river views', entryFee: 0, duration: '1 hour', bestTime: 'Afternoon' }
  ],
  agra: [
    { name: 'Taj Mahal', category: 'historical', description: 'UNESCO Wonder of the World', entryFee: 1100, duration: '3-4 hours', bestTime: 'Sunrise' },
    { name: 'Agra Fort', category: 'historical', description: 'UNESCO Mughal fortress', entryFee: 50, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Fatehpur Sikri', category: 'historical', description: 'UNESCO abandoned Mughal city', entryFee: 50, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Mehtab Bagh', category: 'nature', description: 'Garden with Taj Mahal views', entryFee: 50, duration: '2 hours', bestTime: 'Sunset' },
    { name: 'Itimad-ud-Daulah', category: 'historical', description: 'Baby Taj - first marble tomb', entryFee: 20, duration: '1-2 hours', bestTime: 'Morning' },
    { name: 'Akbar\'s Tomb', category: 'historical', description: 'Tomb of Mughal Emperor Akbar', entryFee: 20, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Kinari Bazaar', category: 'shopping', description: 'Market for marble crafts', entryFee: 0, duration: '2-3 hours', bestTime: 'Afternoon' },
    { name: 'Jama Masjid Agra', category: 'religious', description: 'Historic mosque near fort', entryFee: 0, duration: '1 hour', bestTime: 'Morning' },
    { name: 'Ram Bagh', category: 'nature', description: 'Oldest Mughal garden in India', entryFee: 15, duration: '1-2 hours', bestTime: 'Morning' },
    { name: 'Mariam\'s Tomb', category: 'historical', description: 'Tomb of Akbar\'s wife', entryFee: 15, duration: '1 hour', bestTime: 'Afternoon' },
    { name: 'Guru Ka Tal', category: 'religious', description: 'Historic Sikh gurudwara', entryFee: 0, duration: '1-2 hours', bestTime: 'Morning' },
    { name: 'Panchmahal', category: 'historical', description: 'Five-storey palatial structure', entryFee: 0, duration: '1 hour', bestTime: 'Morning' }
  ],

  // ==================== INTERNATIONAL DESTINATIONS ====================
  
  // DUBAI (UAE)
  dubai: [
    { name: 'Burj Khalifa', category: 'landmark', description: 'World\'s tallest building with observation decks', entryFee: 150, duration: '3 hours', bestTime: 'Sunset' },
    { name: 'Dubai Mall', category: 'shopping', description: 'World\'s largest mall with aquarium and ice rink', entryFee: 0, duration: '4-5 hours', bestTime: 'Afternoon' },
    { name: 'Palm Jumeirah', category: 'landmark', description: 'Iconic artificial palm-shaped island', entryFee: 0, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Dubai Marina', category: 'city', description: 'Stunning waterfront with yacht harbor', entryFee: 0, duration: '3 hours', bestTime: 'Evening' },
    { name: 'Burj Al Arab', category: 'landmark', description: 'Iconic sail-shaped luxury hotel', entryFee: 0, duration: '2 hours', bestTime: 'Afternoon' },
    { name: 'Dubai Fountain', category: 'entertainment', description: 'World\'s largest choreographed fountain show', entryFee: 0, duration: '1-2 hours', bestTime: 'Evening' },
    { name: 'Desert Safari', category: 'adventure', description: 'Dune bashing, camel rides, BBQ dinner', entryFee: 200, duration: '6 hours', bestTime: 'Afternoon-Evening' },
    { name: 'Dubai Frame', category: 'landmark', description: '150m picture frame with panoramic views', entryFee: 50, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Gold Souk', category: 'shopping', description: 'Traditional gold jewelry market', entryFee: 0, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Atlantis Aquaventure', category: 'adventure', description: 'Waterpark with marine experiences', entryFee: 300, duration: '5-6 hours', bestTime: 'Full day' },
    { name: 'Dubai Creek', category: 'historical', description: 'Historic waterway with abra boat rides', entryFee: 1, duration: '2 hours', bestTime: 'Evening' },
    { name: 'Miracle Garden', category: 'park', description: '150 million flowers in stunning designs', entryFee: 55, duration: '3 hours', bestTime: 'Morning' },
    { name: 'Global Village', category: 'cultural', description: 'Multicultural festival park', entryFee: 20, duration: '4-5 hours', bestTime: 'Evening' },
    { name: 'Ski Dubai', category: 'adventure', description: 'Indoor ski resort in the desert', entryFee: 200, duration: '3-4 hours', bestTime: 'Afternoon' }
  ],

  // SINGAPORE
  singapore: [
    { name: 'Marina Bay Sands', category: 'landmark', description: 'Iconic resort with infinity pool and SkyPark', entryFee: 26, duration: '3-4 hours', bestTime: 'Evening' },
    { name: 'Gardens by the Bay', category: 'park', description: 'Futuristic Supertrees and conservatories', entryFee: 28, duration: '4-5 hours', bestTime: 'Evening for light show' },
    { name: 'Sentosa Island', category: 'adventure', description: 'Resort island with Universal Studios', entryFee: 0, duration: 'Full day', bestTime: 'Morning' },
    { name: 'Merlion Park', category: 'landmark', description: 'Iconic Merlion statue on waterfront', entryFee: 0, duration: '1 hour', bestTime: 'Morning' },
    { name: 'Orchard Road', category: 'shopping', description: 'Premier shopping boulevard', entryFee: 0, duration: '4-5 hours', bestTime: 'Afternoon' },
    { name: 'Singapore Zoo', category: 'wildlife', description: 'World-class open-concept zoo', entryFee: 48, duration: '4-5 hours', bestTime: 'Morning' },
    { name: 'Night Safari', category: 'wildlife', description: 'World\'s first nocturnal zoo', entryFee: 55, duration: '4 hours', bestTime: 'Evening' },
    { name: 'Chinatown', category: 'cultural', description: 'Historic district with temples and food', entryFee: 0, duration: '3 hours', bestTime: 'Morning' },
    { name: 'Clarke Quay', category: 'entertainment', description: 'Riverside dining and nightlife hub', entryFee: 0, duration: '3-4 hours', bestTime: 'Evening' },
    { name: 'Little India', category: 'cultural', description: 'Vibrant Indian heritage district', entryFee: 0, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Universal Studios Singapore', category: 'adventure', description: 'Theme park with rides and shows', entryFee: 81, duration: 'Full day', bestTime: 'Morning' },
    { name: 'S.E.A. Aquarium', category: 'wildlife', description: 'One of world\'s largest aquariums', entryFee: 41, duration: '3 hours', bestTime: 'Afternoon' }
  ],

  // THAILAND (BANGKOK)
  bangkok: [
    { name: 'Grand Palace', category: 'historical', description: 'Former royal residence with Emerald Buddha', entryFee: 500, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Wat Arun', category: 'temple', description: 'Temple of Dawn on Chao Phraya River', entryFee: 100, duration: '2 hours', bestTime: 'Sunrise/Sunset' },
    { name: 'Wat Pho', category: 'temple', description: 'Temple of the Reclining Buddha', entryFee: 200, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Chatuchak Market', category: 'shopping', description: 'World\'s largest weekend market', entryFee: 0, duration: '4-5 hours', bestTime: 'Morning' },
    { name: 'Floating Market', category: 'cultural', description: 'Traditional canal market experience', entryFee: 200, duration: '4 hours', bestTime: 'Early morning' },
    { name: 'Khao San Road', category: 'entertainment', description: 'Famous backpacker street with nightlife', entryFee: 0, duration: '3-4 hours', bestTime: 'Evening' },
    { name: 'Jim Thompson House', category: 'museum', description: 'Thai silk merchant\'s traditional home', entryFee: 200, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Chinatown Bangkok', category: 'cultural', description: 'Yaowarat Road food and gold shops', entryFee: 0, duration: '3-4 hours', bestTime: 'Evening' },
    { name: 'MBK Center', category: 'shopping', description: 'Popular electronics and fashion mall', entryFee: 0, duration: '3-4 hours', bestTime: 'Afternoon' },
    { name: 'Lumphini Park', category: 'park', description: 'Bangkok\'s largest park', entryFee: 0, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Thai Cooking Class', category: 'cultural', description: 'Learn authentic Thai cuisine', entryFee: 1500, duration: '4 hours', bestTime: 'Morning' },
    { name: 'Rooftop Bar Experience', category: 'entertainment', description: 'Sky bars with city views', entryFee: 0, duration: '3 hours', bestTime: 'Evening' }
  ],

  // THAILAND (PHUKET)
  phuket: [
    { name: 'Patong Beach', category: 'beach', description: 'Most famous beach with nightlife', entryFee: 0, duration: '4-5 hours', bestTime: 'Morning/Evening' },
    { name: 'Phi Phi Islands', category: 'beach', description: 'Stunning islands with Maya Bay', entryFee: 400, duration: 'Full day', bestTime: 'Morning' },
    { name: 'Big Buddha', category: 'religious', description: '45m white marble Buddha statue', entryFee: 0, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Phang Nga Bay', category: 'nature', description: 'James Bond Island and limestone karsts', entryFee: 300, duration: 'Full day', bestTime: 'Morning' },
    { name: 'Old Phuket Town', category: 'cultural', description: 'Sino-Portuguese heritage buildings', entryFee: 0, duration: '3 hours', bestTime: 'Morning' },
    { name: 'Kata Beach', category: 'beach', description: 'Family-friendly beach with water sports', entryFee: 0, duration: '4 hours', bestTime: 'Morning' },
    { name: 'Wat Chalong', category: 'temple', description: 'Most important temple in Phuket', entryFee: 0, duration: '1-2 hours', bestTime: 'Morning' },
    { name: 'Bangla Road', category: 'entertainment', description: 'Famous nightlife street', entryFee: 0, duration: '3-4 hours', bestTime: 'Night' },
    { name: 'Elephant Sanctuary', category: 'wildlife', description: 'Ethical elephant experience', entryFee: 2500, duration: '4 hours', bestTime: 'Morning' },
    { name: 'Similan Islands', category: 'beach', description: 'World-class diving destination', entryFee: 500, duration: 'Full day', bestTime: 'November-April' },
    { name: 'Thai Massage & Spa', category: 'wellness', description: 'Traditional Thai wellness', entryFee: 1000, duration: '2-3 hours', bestTime: 'Afternoon' },
    { name: 'Night Market', category: 'shopping', description: 'Local food and souvenirs', entryFee: 0, duration: '3 hours', bestTime: 'Evening' }
  ],

  // BALI (INDONESIA)
  bali: [
    { name: 'Tanah Lot Temple', category: 'temple', description: 'Iconic sea temple on rock formation', entryFee: 60000, duration: '2-3 hours', bestTime: 'Sunset' },
    { name: 'Ubud Rice Terraces', category: 'nature', description: 'UNESCO Tegallalang terraces', entryFee: 20000, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Uluwatu Temple', category: 'temple', description: 'Clifftop temple with Kecak dance', entryFee: 50000, duration: '3 hours', bestTime: 'Sunset' },
    { name: 'Sacred Monkey Forest', category: 'wildlife', description: 'Sanctuary with 700+ macaques', entryFee: 80000, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Seminyak Beach', category: 'beach', description: 'Upscale beach with clubs', entryFee: 0, duration: '4-5 hours', bestTime: 'Sunset' },
    { name: 'Mount Batur Sunrise Trek', category: 'adventure', description: 'Active volcano sunrise hike', entryFee: 400000, duration: '6 hours', bestTime: 'Pre-dawn' },
    { name: 'Nusa Penida', category: 'beach', description: 'Island with dramatic cliffs', entryFee: 25000, duration: 'Full day', bestTime: 'Morning' },
    { name: 'Ubud Art Market', category: 'shopping', description: 'Traditional crafts and souvenirs', entryFee: 0, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Tirta Empul Temple', category: 'temple', description: 'Sacred spring water temple', entryFee: 50000, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Bali Swing', category: 'adventure', description: 'Famous jungle swings', entryFee: 350000, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Balinese Cooking Class', category: 'cultural', description: 'Learn traditional cuisine', entryFee: 350000, duration: '4 hours', bestTime: 'Morning' },
    { name: 'Waterbom Bali', category: 'adventure', description: 'Asia\'s best waterpark', entryFee: 535000, duration: 'Full day', bestTime: 'Morning' }
  ],

  // MALDIVES
  maldives: [
    { name: 'Male City Tour', category: 'cultural', description: 'Capital city mosques and markets', entryFee: 0, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Snorkeling Trip', category: 'adventure', description: 'Crystal clear waters with marine life', entryFee: 50, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Sunset Dolphin Cruise', category: 'wildlife', description: 'Spot dolphins in natural habitat', entryFee: 80, duration: '2-3 hours', bestTime: 'Evening' },
    { name: 'Island Hopping', category: 'adventure', description: 'Visit multiple resort islands', entryFee: 100, duration: 'Full day', bestTime: 'Morning' },
    { name: 'Scuba Diving', category: 'adventure', description: 'World-class diving sites', entryFee: 150, duration: '4 hours', bestTime: 'Morning' },
    { name: 'Underwater Restaurant', category: 'dining', description: 'Dine surrounded by marine life', entryFee: 300, duration: '2-3 hours', bestTime: 'Lunch/Dinner' },
    { name: 'Night Fishing', category: 'adventure', description: 'Traditional Maldivian fishing', entryFee: 60, duration: '3-4 hours', bestTime: 'Evening' },
    { name: 'Spa & Wellness', category: 'wellness', description: 'Overwater spa treatments', entryFee: 200, duration: '2-3 hours', bestTime: 'Afternoon' },
    { name: 'Bioluminescent Beach', category: 'nature', description: 'Glowing plankton at night', entryFee: 0, duration: '2 hours', bestTime: 'Night' },
    { name: 'Sandbank Picnic', category: 'beach', description: 'Private sandbank experience', entryFee: 150, duration: '4-5 hours', bestTime: 'Morning' },
    { name: 'Local Island Visit', category: 'cultural', description: 'Experience Maldivian culture', entryFee: 30, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Sunset Cruise', category: 'romantic', description: 'Romantic cruise with champagne', entryFee: 100, duration: '2-3 hours', bestTime: 'Evening' }
  ],

  // PARIS (FRANCE)
  paris: [
    { name: 'Eiffel Tower', category: 'landmark', description: 'Iconic iron tower with city views', entryFee: 26, duration: '3-4 hours', bestTime: 'Sunset' },
    { name: 'Louvre Museum', category: 'museum', description: 'World\'s largest art museum with Mona Lisa', entryFee: 17, duration: '4-5 hours', bestTime: 'Morning' },
    { name: 'Notre-Dame Cathedral', category: 'historical', description: 'Gothic masterpiece', entryFee: 0, duration: '2 hours', bestTime: 'Morning' },
    { name: 'Champs-Elysees', category: 'shopping', description: 'Famous avenue with luxury shops', entryFee: 0, duration: '3-4 hours', bestTime: 'Afternoon' },
    { name: 'Arc de Triomphe', category: 'landmark', description: 'Historic monument with observation deck', entryFee: 13, duration: '1-2 hours', bestTime: 'Evening' },
    { name: 'Montmartre & Sacre-Coeur', category: 'historical', description: 'Artistic neighborhood with basilica', entryFee: 0, duration: '3-4 hours', bestTime: 'Late afternoon' },
    { name: 'Palace of Versailles', category: 'historical', description: 'Opulent royal chateau and gardens', entryFee: 20, duration: '5-6 hours', bestTime: 'Morning' },
    { name: 'Seine River Cruise', category: 'experience', description: 'Scenic cruise past landmarks', entryFee: 15, duration: '1-2 hours', bestTime: 'Evening' },
    { name: 'Musee d\'Orsay', category: 'museum', description: 'Impressionist art museum', entryFee: 16, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Latin Quarter', category: 'cultural', description: 'Historic student district', entryFee: 0, duration: '2-3 hours', bestTime: 'Afternoon' },
    { name: 'Le Marais', category: 'cultural', description: 'Trendy neighborhood with history', entryFee: 0, duration: '3 hours', bestTime: 'Afternoon' },
    { name: 'Moulin Rouge Show', category: 'entertainment', description: 'Famous cabaret show', entryFee: 100, duration: '3 hours', bestTime: 'Evening' }
  ],

  // LONDON (UK)
  london: [
    { name: 'Big Ben & Parliament', category: 'landmark', description: 'Iconic clock tower on Thames', entryFee: 0, duration: '1-2 hours', bestTime: 'Morning' },
    { name: 'Tower of London', category: 'historical', description: 'Historic castle with Crown Jewels', entryFee: 30, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'British Museum', category: 'museum', description: 'World-famous collection including Rosetta Stone', entryFee: 0, duration: '4-5 hours', bestTime: 'Morning' },
    { name: 'Buckingham Palace', category: 'historical', description: 'Royal residence with Guard change', entryFee: 30, duration: '3 hours', bestTime: '11 AM' },
    { name: 'London Eye', category: 'landmark', description: 'Giant observation wheel on South Bank', entryFee: 32, duration: '2 hours', bestTime: 'Sunset' },
    { name: 'Tower Bridge', category: 'landmark', description: 'Victorian bascule bridge with walkway', entryFee: 12, duration: '1-2 hours', bestTime: 'Afternoon' },
    { name: 'Westminster Abbey', category: 'historical', description: 'Gothic church with royal history', entryFee: 27, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Hyde Park', category: 'park', description: 'Royal park in central London', entryFee: 0, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Camden Market', category: 'shopping', description: 'Alternative market and food stalls', entryFee: 0, duration: '3-4 hours', bestTime: 'Afternoon' },
    { name: 'Covent Garden', category: 'entertainment', description: 'Street performers and shopping', entryFee: 0, duration: '2-3 hours', bestTime: 'Afternoon' },
    { name: 'Harry Potter Studio Tour', category: 'entertainment', description: 'Behind the scenes of films', entryFee: 55, duration: '4-5 hours', bestTime: 'Morning' },
    { name: 'West End Show', category: 'entertainment', description: 'World-class theatre experience', entryFee: 50, duration: '3 hours', bestTime: 'Evening' }
  ],

  // NEW YORK (USA)
  newyork: [
    { name: 'Statue of Liberty', category: 'landmark', description: 'Iconic symbol of freedom', entryFee: 24, duration: '4-5 hours', bestTime: 'Morning' },
    { name: 'Times Square', category: 'landmark', description: 'Bright lights of NYC', entryFee: 0, duration: '2-3 hours', bestTime: 'Evening' },
    { name: 'Central Park', category: 'park', description: 'Massive urban park', entryFee: 0, duration: '3-4 hours', bestTime: 'Morning' },
    { name: 'Empire State Building', category: 'landmark', description: 'Art Deco skyscraper views', entryFee: 44, duration: '2-3 hours', bestTime: 'Sunset' },
    { name: 'Brooklyn Bridge', category: 'landmark', description: 'Historic bridge walk', entryFee: 0, duration: '2 hours', bestTime: 'Sunrise/Sunset' },
    { name: 'Metropolitan Museum of Art', category: 'museum', description: 'World-class art collection', entryFee: 30, duration: '4-5 hours', bestTime: 'Morning' },
    { name: '9/11 Memorial', category: 'historical', description: 'Tribute to 9/11 victims', entryFee: 26, duration: '2-3 hours', bestTime: 'Morning' },
    { name: 'Top of the Rock', category: 'landmark', description: 'Rockefeller Center views', entryFee: 40, duration: '2 hours', bestTime: 'Sunset' },
    { name: 'Broadway Show', category: 'entertainment', description: 'World-famous theatre district', entryFee: 100, duration: '3 hours', bestTime: 'Evening' },
    { name: 'Fifth Avenue Shopping', category: 'shopping', description: 'Luxury shopping street', entryFee: 0, duration: '3-4 hours', bestTime: 'Afternoon' },
    { name: 'High Line', category: 'park', description: 'Elevated linear park', entryFee: 0, duration: '2 hours', bestTime: 'Afternoon' },
    { name: 'Chelsea Market', category: 'food', description: 'Indoor food hall', entryFee: 0, duration: '2-3 hours', bestTime: 'Lunch' }
  ]
};

// Generic activities for destinations not in database
const genericActivities = {
  morning: [
    { activity: 'Sunrise viewpoint visit', description: 'Catch the beautiful sunrise at a scenic spot', duration: '2 hours' },
    { activity: 'Heritage walk', description: 'Explore the historic streets and architecture', duration: '2-3 hours' },
    { activity: 'Local temple visit', description: 'Experience local spiritual culture', duration: '1-2 hours' },
    { activity: 'Nature trail', description: 'Morning walk through scenic natural areas', duration: '2-3 hours' },
    { activity: 'Photography tour', description: 'Capture the morning light at scenic spots', duration: '2 hours' },
    { activity: 'Bird watching', description: 'Spot local bird species in natural habitat', duration: '2 hours' },
    { activity: 'Local market exploration', description: 'Visit the morning fresh market', duration: '2 hours' }
  ],
  afternoon: [
    { activity: 'Museum visit', description: 'Learn about local history and culture', duration: '2-3 hours' },
    { activity: 'Local cuisine food tour', description: 'Taste authentic regional dishes', duration: '2-3 hours' },
    { activity: 'Art gallery visit', description: 'Explore local art and handicrafts', duration: '2 hours' },
    { activity: 'Historical monument tour', description: 'Visit significant historical sites', duration: '2-3 hours' },
    { activity: 'Adventure activity', description: 'Try local adventure sports or activities', duration: '3 hours' },
    { activity: 'Craft workshop', description: 'Learn traditional local crafts', duration: '2-3 hours' },
    { activity: 'Lake or riverside visit', description: 'Relax by the water and enjoy views', duration: '2 hours' }
  ],
  evening: [
    { activity: 'Sunset point visit', description: 'Watch the sunset from the best viewpoint', duration: '2 hours' },
    { activity: 'Local market shopping', description: 'Shop for souvenirs and local products', duration: '2-3 hours' },
    { activity: 'Cultural show', description: 'Watch traditional dance or music performance', duration: '2 hours' },
    { activity: 'Street food exploration', description: 'Try local street food specialties', duration: '2 hours' },
    { activity: 'Night walk tour', description: 'Experience the city lights and nightlife', duration: '2 hours' },
    { activity: 'Rooftop café experience', description: 'Enjoy views with coffee/snacks', duration: '2 hours' },
    { activity: 'Boat ride', description: 'Evening cruise on local waterway', duration: '1-2 hours' }
  ]
};

// Local food suggestions by region
const regionalFoods = {
  goa: ['Goan Fish Curry', 'Bebinca', 'Prawn Balchao', 'Vindaloo', 'Xacuti', 'Feni'],
  manali: ['Siddu', 'Tudkiya Bhath', 'Dham', 'Chha Gosht', 'Madra', 'Trout Fish'],
  jaipur: ['Dal Baati Churma', 'Laal Maas', 'Ghewar', 'Pyaaz Kachori', 'Gatte ki Sabzi'],
  kerala: ['Appam with Stew', 'Kerala Sadya', 'Malabar Biryani', 'Karimeen Pollichathu', 'Puttu'],
  shimla: ['Madra', 'Chana Madra', 'Babru', 'Tudkiya Bhath', 'Siddu'],
  mumbai: ['Vada Pav', 'Pav Bhaji', 'Bombil Fry', 'Misal Pav', 'Bhel Puri'],
  delhi: ['Chole Bhature', 'Paranthe', 'Butter Chicken', 'Chaat', 'Nihari'],
  udaipur: ['Dal Baati', 'Gatte ki Sabzi', 'Kachori', 'Mawa Kachori', 'Mirchi Bada'],
  varanasi: ['Banarasi Paan', 'Thandai', 'Kachori Sabzi', 'Chaat', 'Malaiyo'],
  agra: ['Petha', 'Bedai', 'Jalebi', 'Dalmoth', 'Mughlai cuisine'],
  // International destinations
  dubai: ['Shawarma', 'Al Machboos', 'Luqaimat', 'Camel Burger', 'Arabic Coffee', 'Kunafa', 'Falafel'],
  singapore: ['Hainanese Chicken Rice', 'Chili Crab', 'Laksa', 'Char Kway Teow', 'Satay', 'Kaya Toast'],
  bangkok: ['Pad Thai', 'Tom Yum Soup', 'Green Curry', 'Mango Sticky Rice', 'Som Tam', 'Boat Noodles'],
  phuket: ['Pad Thai', 'Tom Yum', 'Fresh Seafood', 'Massaman Curry', 'Thai Iced Tea', 'Papaya Salad'],
  bali: ['Nasi Goreng', 'Babi Guling', 'Satay Lilit', 'Bebek Betutu', 'Lawar', 'Pisang Goreng'],
  maldives: ['Garudhiya', 'Mas Huni', 'Fihunu Mas', 'Roshi', 'Hedhikaa', 'Coconut based dishes'],
  paris: ['Croissants', 'Escargot', 'Coq au Vin', 'Crème Brûlée', 'French Onion Soup', 'Macarons'],
  london: ['Fish and Chips', 'Full English Breakfast', 'Sunday Roast', 'Afternoon Tea', 'Pie and Mash'],
  newyork: ['New York Pizza', 'Bagels', 'Cheesecake', 'Hot Dogs', 'Pastrami Sandwich', 'Reuben']
};

// Helper function to generate day-wise itinerary with improved budget tracking
const generateItinerary = async (destination, startDate, endDate, budget, numberOfPeople, userPreferences) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  const totalDailyBudget = budget / days;
  
  // Budget allocation percentages (per person, per day)
  const budgetAllocation = {
    accommodation: 0.35,  // 35% of daily budget
    food: 0.25,          // 25% of daily budget
    activities: 0.15,    // 15% of daily budget
    transportation: 0.15, // 15% of daily budget
    miscellaneous: 0.10   // 10% of daily budget
  };
  
  // Normalize destination name for matching
  const destLower = destination.toLowerCase().trim();
  const destKey = Object.keys(destinationAttractions).find(key => 
    destLower.includes(key) || key.includes(destLower)
  );

  // Get destination-specific attractions or use database
  let attractions = [];
  
  if (destKey && destinationAttractions[destKey]) {
    attractions = [...destinationAttractions[destKey]];
  } else {
    // Try to get from database
    const places = await Place.find({
      $or: [
        { 'location.city': new RegExp(destination, 'i') },
        { 'location.state': new RegExp(destination, 'i') },
        { name: new RegExp(destination, 'i') }
      ],
      isActive: true
    }).sort({ 'rating.average': -1, popularity: -1 });

    if (places.length > 0) {
      attractions = places.map(p => ({
        name: p.name,
        category: p.category,
        description: p.description,
        entryFee: p.pricing?.entryFee || 0,
        duration: '2-3 hours',
        bestTime: p.timings?.bestTimeToVisit || 'Morning'
      }));
    }
  }

  // Shuffle attractions for variety
  attractions = attractions.sort(() => Math.random() - 0.5);
  
  const dayPlans = [];
  let attractionIndex = 0;
  
  // Get regional food suggestions
  const foods = regionalFoods[destKey] || ['Local breakfast', 'Regional thali', 'Local dinner specialties'];
  
  // Calculate cost estimation based on budget allocation
  const estimatedCosts = {
    transportation: Math.round(totalDailyBudget * budgetAllocation.transportation * days),
    accommodation: Math.round(totalDailyBudget * budgetAllocation.accommodation * days),
    food: Math.round(totalDailyBudget * budgetAllocation.food * days),
    activities: Math.round(totalDailyBudget * budgetAllocation.activities * days),
    miscellaneous: Math.round(totalDailyBudget * budgetAllocation.miscellaneous * days),
    total: budget,
    perDay: totalDailyBudget,
    allocation: budgetAllocation
  };

  // Different time slots for variety
  const morningTimes = ['06:30 AM', '07:00 AM', '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM'];
  const afternoonTimes = ['12:30 PM', '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM', '03:00 PM'];
  const eveningTimes = ['04:30 PM', '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM', '07:00 PM'];

  // Calculate daily budget for each category
  const dailyBudgetByCategory = {
    accommodation: Math.round(totalDailyBudget * budgetAllocation.accommodation),
    food: Math.round(totalDailyBudget * budgetAllocation.food),
    activities: Math.round(totalDailyBudget * budgetAllocation.activities),
    transportation: Math.round(totalDailyBudget * budgetAllocation.transportation),
    miscellaneous: Math.round(totalDailyBudget * budgetAllocation.miscellaneous)
  };

  for (let day = 1; day <= days; day++) {
    const currentDate = new Date(start);
    currentDate.setDate(start.getDate() + day - 1);
    
    const activities = [];
    let activitiesCost = 0;
    
    // Morning Activity
    const morningTime = morningTimes[(day - 1) % morningTimes.length];
    if (attractions.length > 0 && attractionIndex < attractions.length) {
      const place = attractions[attractionIndex++];
      const activityCost = Math.min(place.entryFee || 0, dailyBudgetByCategory.activities / 3);
      activities.push({
        time: morningTime,
        activity: `Visit ${place.name}`,
        place: place.name,
        description: place.description?.substring(0, 150) || `Explore ${place.name}`,
        estimatedCost: activityCost,
        category: 'activities',
        duration: place.duration || '2-3 hours',
        tips: place.bestTime ? `Best time: ${place.bestTime}` : 'Carry water and comfortable shoes'
      });
      activitiesCost += activityCost;
    } else {
      // Use generic activities with variety
      const morningOptions = genericActivities.morning;
      const morningActivity = morningOptions[(day - 1) % morningOptions.length];
      const activityCost = Math.round(dailyBudgetByCategory.activities / 3);
      activities.push({
        time: morningTime,
        activity: morningActivity.activity,
        place: destination,
        description: morningActivity.description,
        estimatedCost: activityCost,
        category: 'activities',
        duration: morningActivity.duration,
        tips: 'Start early for the best experience'
      });
      activitiesCost += activityCost;
    }

    // Afternoon Activity
    const afternoonTime = afternoonTimes[(day - 1) % afternoonTimes.length];
    if (attractions.length > 0 && attractionIndex < attractions.length) {
      const place = attractions[attractionIndex++];
      const activityCost = Math.min(place.entryFee || 0, dailyBudgetByCategory.activities / 3);
      activities.push({
        time: afternoonTime,
        activity: `Explore ${place.name}`,
        place: place.name,
        description: place.description?.substring(0, 150) || `Visit and explore ${place.name}`,
        estimatedCost: activityCost,
        category: 'activities',
        duration: place.duration || '2-3 hours',
        tips: 'Take breaks during peak afternoon heat'
      });
      activitiesCost += activityCost;
    } else {
      const afternoonOptions = genericActivities.afternoon;
      const afternoonActivity = afternoonOptions[(day - 1) % afternoonOptions.length];
      const activityCost = Math.round(dailyBudgetByCategory.activities / 3);
      activities.push({
        time: afternoonTime,
        activity: afternoonActivity.activity,
        place: destination,
        description: afternoonActivity.description,
        estimatedCost: activityCost,
        category: 'activities',
        duration: afternoonActivity.duration,
        tips: 'Carry sunscreen and stay hydrated'
      });
      activitiesCost += activityCost;
    }

    // Evening Activity
    const eveningTime = eveningTimes[(day - 1) % eveningTimes.length];
    if (attractions.length > 0 && attractionIndex < attractions.length) {
      const place = attractions[attractionIndex++];
      const activityCost = Math.min(place.entryFee || 0, dailyBudgetByCategory.activities / 3);
      activities.push({
        time: eveningTime,
        activity: `Visit ${place.name}`,
        place: place.name,
        description: place.description?.substring(0, 150) || `Evening at ${place.name}`,
        estimatedCost: activityCost,
        category: 'activities',
        duration: place.duration || '2 hours',
        tips: 'Great for sunset views and photography'
      });
      activitiesCost += activityCost;
    } else {
      const eveningOptions = genericActivities.evening;
      const eveningActivity = eveningOptions[(day - 1) % eveningOptions.length];
      const activityCost = Math.round(dailyBudgetByCategory.activities / 3);
      activities.push({
        time: eveningTime,
        activity: eveningActivity.activity,
        place: destination,
        description: eveningActivity.description,
        estimatedCost: activityCost,
        category: 'activities',
        duration: eveningActivity.duration,
        tips: 'Enjoy the cooler evening weather'
      });
      activitiesCost += activityCost;
    }

    // Varied meals with regional suggestions and budget constraints
    const mealSuggestions = [
      { 
        type: 'breakfast', 
        suggestion: day % 2 === 0 ? 'Hotel breakfast buffet' : `Local café - try ${foods[day % foods.length] || 'local specialties'}`,
        estimatedCost: Math.round(dailyBudgetByCategory.food * 0.25),
        category: 'food'
      },
      { 
        type: 'lunch', 
        suggestion: `Local restaurant - ${foods[(day + 1) % foods.length] || 'regional thali'}`,
        estimatedCost: Math.round(dailyBudgetByCategory.food * 0.40),
        category: 'food'
      },
      { 
        type: 'dinner', 
        suggestion: day % 3 === 0 ? 'Fine dining experience' : `Try ${foods[(day + 2) % foods.length] || 'local dinner specialties'}`,
        estimatedCost: Math.round(dailyBudgetByCategory.food * 0.35),
        category: 'food'
      }
    ];

    // Varied transportation with budget constraints
    const transportModes = ['Auto/Rickshaw', 'Cab/Taxi', 'Local Bus', 'Rental Bike/Scooter', 'Walking'];
    const transportation = [
      {
        from: day === 1 ? 'Arrival Point (Station/Airport)' : 'Hotel',
        to: activities[0]?.place || destination,
        mode: transportModes[(day - 1) % transportModes.length],
        estimatedCost: Math.round(dailyBudgetByCategory.transportation),
        category: 'transportation',
        duration: `${20 + (day * 5) % 30} mins`
      }
    ];

    // Varied accommodation types with budget constraints
    const hotelTypes = ['Budget Hotel', 'Mid-range Hotel', 'Boutique Homestay', 'Resort', 'Guesthouse'];
    const accommodation = {
      name: `${hotelTypes[(day - 1) % hotelTypes.length]} in ${destination}`,
      type: userPreferences?.accommodationType || hotelTypes[(day - 1) % hotelTypes.length].toLowerCase(),
      estimatedCost: dailyBudgetByCategory.accommodation,
      category: 'accommodation',
      address: `Central ${destination}`
    };

    // Calculate expense breakdown by category
    const foodCost = mealSuggestions.reduce((sum, m) => sum + (m.estimatedCost || 0), 0);
    const transportCost = transportation.reduce((sum, t) => sum + (t.estimatedCost || 0), 0);
    const miscCost = Math.round(dailyBudgetByCategory.miscellaneous);

    const totalDayCost = activitiesCost + foodCost + transportCost + accommodation.estimatedCost + miscCost;
    const budgetRemaining = Math.round(totalDailyBudget - totalDayCost);

    // Create expense summary by category
    const expenseBreakdown = {
      accommodation: accommodation.estimatedCost,
      food: foodCost,
      activities: activitiesCost,
      transportation: transportCost,
      miscellaneous: miscCost,
      total: totalDayCost
    };

    // Budget percentage used for this day
    const budgetPercentageUsed = Math.round((totalDayCost / totalDailyBudget) * 100);

    dayPlans.push({
      day,
      date: currentDate,
      dailyBudget: totalDailyBudget,
      activities,
      meals: mealSuggestions,
      transportation,
      accommodation,
      totalDayCost: totalDayCost,
      budgetRemaining: budgetRemaining,
      budgetPercentageUsed: budgetPercentageUsed,
      expenseBreakdown: expenseBreakdown,
      budgetAllocationPerDay: dailyBudgetByCategory
    });
  }

  return { dayPlans, estimatedCosts };
};

// @route   POST /api/trips
// @desc    Create a new trip with auto-generated itinerary
// @access  Private
router.post('/', protect, [
  body('destination').notEmpty().withMessage('Destination is required'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('budget').isNumeric().withMessage('Budget must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { 
      title, 
      destination, 
      startDate, 
      endDate, 
      budget, 
      numberOfPeople,
      tripType,
      travelMode 
    } = req.body;

    // Generate itinerary
    const { dayPlans, estimatedCosts } = await generateItinerary(
      destination,
      startDate,
      endDate,
      budget,
      numberOfPeople || 1,
      req.user.preferences
    );

    const trip = await Trip.create({
      user: req.user.id,
      title: title || `Trip to ${destination}`,
      destination: {
        name: destination,
        country: 'India'
      },
      startDate,
      endDate,
      budget: {
        total: budget,
        spent: 0,
        currency: 'INR'
      },
      numberOfPeople: numberOfPeople || 1,
      tripType: tripType || 'solo',
      travelMode: travelMode || 'mixed',
      dayPlans,
      estimatedCosts,
      status: new Date(startDate) > new Date() ? 'upcoming' : 'planning'
    });

    res.status(201).json({
      success: true,
      trip
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/trips
// @desc    Get all trips for user
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, sort } = req.query;
    const query = { user: req.user.id };
    
    if (status) {
      query.status = status;
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'date') {
      sortOption = { startDate: 1 };
    }

    const trips = await Trip.find(query).sort(sortOption);

    res.json({
      success: true,
      count: trips.length,
      trips
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/trips/:id
// @desc    Get single trip
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    res.json({
      success: true,
      trip
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/trips/:id
// @desc    Update trip
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let trip = await Trip.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    trip = await Trip.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      trip
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   DELETE /api/trips/:id
// @desc    Delete trip
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    await trip.deleteOne();

    res.json({
      success: true,
      message: 'Trip deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/trips/:id/notes
// @desc    Add note to trip
// @access  Private
router.post('/:id/notes', protect, async (req, res) => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    const { title, content } = req.body;
    trip.notes.push({ title, content });
    await trip.save();

    res.json({
      success: true,
      notes: trip.notes
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/trips/:id/status
// @desc    Update trip status
// @access  Private
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const trip = await Trip.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { status },
      { new: true }
    );

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    res.json({
      success: true,
      trip
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/trips/:id/offline
// @desc    Save trip for offline access
// @access  Private
router.put('/:id/offline', protect, async (req, res) => {
  try {
    const { emergencyNumbers, maps } = req.body;
    
    const trip = await Trip.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { 
        savedOffline: true,
        offlineData: { emergencyNumbers, maps }
      },
      { new: true }
    );

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    res.json({
      success: true,
      message: 'Trip saved for offline access',
      trip
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/trips/:id/regenerate
// @desc    Regenerate trip itinerary
// @access  Private
router.post('/:id/regenerate', protect, async (req, res) => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    const { dayPlans, estimatedCosts } = await generateItinerary(
      trip.destination.name,
      trip.startDate,
      trip.endDate,
      trip.budget.total,
      trip.numberOfPeople,
      req.user.preferences
    );

    trip.dayPlans = dayPlans;
    trip.estimatedCosts = estimatedCosts;
    await trip.save();

    res.json({
      success: true,
      trip
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
