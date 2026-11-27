const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Destination = require('../models/Destination');

dotenv.config();

// Tamil Nadu Destinations
const tamilNaduDestinations = [
  {
    name: 'Chennai',
    destinationType: 'Domestic',
    country: 'India',
    region: 'Tamil Nadu',
    description: 'The capital and largest city of Tamil Nadu, Chennai is a vibrant metropolis known for its beaches, temples, cultural heritage, and modern development. The city perfectly blends ancient traditions with contemporary lifestyle.',
    highlights: [
      'Marina Beach - the world\'s second longest urban beach',
      'Kapaleeshwarar Temple - 7th-century architectural marvel',
      'Fort St. George - historic colonial landmark',
      'Government Museum - extensive art and cultural collection',
      'St. Thomas Mount Basilica - spiritual significance'
    ],
    category: 'City',
    popularActivities: [
      'Beach walks at Marina Beach',
      'Temple visits and religious pilgrimages',
      'Museum exploration',
      'Shopping at Mount Road',
      'Water sports and beach activities',
      'Food tasting tours'
    ],
    bestTimeToVisit: {
      months: ['October', 'November', 'December', 'January', 'February', 'March'],
      climate: 'Moderate to warm with monsoon rains from October-November',
      reason: 'Pleasant weather ideal for sightseeing and beach activities'
    },
    idealDuration: {
      min: 3,
      max: 5,
      unit: 'days'
    },
    estimatedBudget: {
      min: 15000,
      max: 35000,
      currency: 'INR'
    },
    accessibility: {
      byAir: true,
      byTrain: true,
      byRoad: true,
      nearestAirport: 'Chennai International Airport (5km)',
      distanceFromMetro: 'Major metro city'
    },
    accommodation: ['5-star hotels', 'Budget hotels', 'Heritage hotels', 'Guesthouses', 'Hostels'],
    cuisine: ['Chettinad cuisine', 'South Indian breakfast', 'Seafood', 'Traditional Tamil food', 'Modern fusion'],
    culturalInfo: {
      language: ['Tamil', 'English', 'Hindi'],
      religion: ['Hindu', 'Christian', 'Muslim', 'Buddhist'],
      festivals: ['Margazhi Festival', 'Pongal', 'Tamil New Year', 'Deepavali']
    },
    visaRequirement: {
      visaNeeded: false,
      visaType: 'Domestic',
      processingTime: 'N/A'
    },
    rating: {
      average: 4.4,
      count: 12500
    },
    isActive: true
  },
  {
    name: 'Madurai',
    destinationType: 'Domestic',
    country: 'India',
    region: 'Tamil Nadu',
    description: 'The cultural and spiritual capital of Tamil Nadu, Madurai is home to the magnificent Meenakshi Temple. The city showcases ancient Tamil culture, traditions, and architectural brilliance dating back centuries.',
    highlights: [
      'Meenakshi Sundareswarar Temple - iconic temple with stunning gopurams',
      'Tirupparankundram Murugan Temple - cave temple carved into rocks',
      'Vaigai River - scenic landscape and recreation',
      'Thirupathy Nayakkar Palace - architectural masterpiece',
      'Alagar Kovil - temple on hilltop with panoramic views'
    ],
    category: 'Religious',
    popularActivities: [
      'Temple darshan and prayers',
      'Traditional rituals and ceremonies',
      'Arati viewing at sunset',
      'Shopping at flower bazaar',
      'Boat rides on Vaigai River',
      'Photography and sightseeing'
    ],
    bestTimeToVisit: {
      months: ['October', 'November', 'December', 'January', 'February', 'March'],
      climate: 'Pleasant winter months, dry weather',
      reason: 'Ideal for temple visits and outdoor exploration'
    },
    idealDuration: {
      min: 2,
      max: 3,
      unit: 'days'
    },
    estimatedBudget: {
      min: 10000,
      max: 25000,
      currency: 'INR'
    },
    accessibility: {
      byAir: true,
      byTrain: true,
      byRoad: true,
      nearestAirport: 'Madurai Airport (15km)',
      distanceFromMetro: 'About 500km from Chennai'
    },
    accommodation: ['Temple stay programs', 'Budget hotels', 'Heritage hotels', 'Guesthouses'],
    cuisine: ['Traditional Tamil cuisine', 'Chettinad food', 'Jigarthanda', 'South Indian breakfast'],
    culturalInfo: {
      language: ['Tamil', 'English'],
      religion: ['Hindu', 'Christian'],
      festivals: ['Meenakshi Tirukalyanam (April-May)', 'Margazhi Festival', 'Deepavali']
    },
    visaRequirement: {
      visaNeeded: false,
      visaType: 'Domestic',
      processingTime: 'N/A'
    },
    rating: {
      average: 4.6,
      count: 9800
    },
    isActive: true
  },
  {
    name: 'Ooty (Udhagamandalam)',
    destinationType: 'Domestic',
    country: 'India',
    region: 'Tamil Nadu',
    description: 'The "Queen of Hill Stations" in the Nilgiris, Ooty is a picturesque hill station at 2,240m altitude. Known for its lush gardens, pleasant climate, scenic beauty, and adventure activities.',
    highlights: [
      'Botanical Gardens - 55 acres of beautifully landscaped gardens',
      'Nilgiri Mountain Railway - UNESCO World Heritage toy train',
      'Ooty Lake - scenic lake for boating and recreation',
      'Dodabetta Peak - highest point with panoramic views',
      'Tea Gardens - rolling green tea plantations'
    ],
    category: 'Hill-Station',
    popularActivities: [
      'Toy train ride through mountains',
      'Boating at Ooty Lake',
      'Trekking and hiking',
      'Tea plantation visits',
      'Photography of mountain scenery',
      'Horse riding and adventure sports'
    ],
    bestTimeToVisit: {
      months: ['April', 'May', 'June', 'September', 'October', 'November'],
      climate: 'Cool climate year-round, mild winter',
      reason: 'Pleasant weather for trekking and sightseeing'
    },
    idealDuration: {
      min: 3,
      max: 4,
      unit: 'days'
    },
    estimatedBudget: {
      min: 18000,
      max: 40000,
      currency: 'INR'
    },
    accessibility: {
      byAir: false,
      byTrain: true,
      byRoad: true,
      nearestAirport: 'Coimbatore Airport (80km)',
      distanceFromMetro: 'About 500km from Coimbatore'
    },
    accommodation: ['Hill resorts', 'Heritage hotels', 'Budget homestays', 'Adventure camps'],
    cuisine: ['Continental food', 'South Indian cuisine', 'Home-cooked meals', 'Local tea'],
    culturalInfo: {
      language: ['Tamil', 'English'],
      religion: ['Hindu', 'Christian'],
      festivals: ['Summer Festival (April)', 'Pongal']
    },
    visaRequirement: {
      visaNeeded: false,
      visaType: 'Domestic',
      processingTime: 'N/A'
    },
    rating: {
      average: 4.7,
      count: 11200
    },
    isActive: true
  },
  {
    name: 'Chettinad',
    destinationType: 'Domestic',
    country: 'India',
    region: 'Tamil Nadu',
    description: 'A historic region in Tamil Nadu known for its stunning heritage mansions, traditional architecture, and unique Chettinad cuisine. The area preserves century-old colonial and Indo-European architecture.',
    highlights: [
      'Heritage mansions - palatial colonial-era homes',
      'Athangudi tiles - intricately designed traditional floor tiles',
      'Traditional architecture - unique design and craftsmanship',
      'Kummidi Vellalar village - cluster of magnificent mansions',
      'Chettinad cuisine trail - authentic food experiences'
    ],
    category: 'Heritage',
    popularActivities: [
      'Heritage mansion tours',
      'Photography of colonial architecture',
      'Traditional cooking classes',
      'Tile and craft workshops',
      'Village walks and cultural exploration',
      'Artisan shopping'
    ],
    bestTimeToVisit: {
      months: ['October', 'November', 'December', 'January', 'February', 'March'],
      climate: 'Pleasant weather with cool mornings',
      reason: 'Ideal for walking tours and exploration'
    },
    idealDuration: {
      min: 2,
      max: 3,
      unit: 'days'
    },
    estimatedBudget: {
      min: 12000,
      max: 28000,
      currency: 'INR'
    },
    accessibility: {
      byAir: true,
      byTrain: true,
      byRoad: true,
      nearestAirport: 'Madurai Airport (40km)',
      distanceFromMetro: 'About 350km from Madurai'
    },
    accommodation: ['Heritage homestays', 'Restored mansion stays', 'Budget hotels', 'Village guesthouses'],
    cuisine: ['Chettinad cuisine - signature dishes', 'Traditional Tamil food', 'Street food'],
    culturalInfo: {
      language: ['Tamil', 'English'],
      religion: ['Hindu', 'Christian'],
      festivals: ['Pongal', 'Deepavali', 'Local temple festivals']
    },
    visaRequirement: {
      visaNeeded: false,
      visaType: 'Domestic',
      processingTime: 'N/A'
    },
    rating: {
      average: 4.5,
      count: 6200
    },
    isActive: true
  },
  {
    name: 'Kanyakumari',
    destinationType: 'Domestic',
    country: 'India',
    region: 'Tamil Nadu',
    description: 'The southernmost tip of the Indian peninsula where the Arabian Sea, Indian Ocean, and Bay of Bengal meet. A sacred pilgrimage site with stunning sunsets and significant spiritual importance.',
    highlights: [
      'Vivekananda Rock Memorial - iconic structure with spiritual significance',
      'Kumari Amman Temple - ancient Hindu temple on rocky peninsula',
      'Sunset Point - spectacular views of three seas meeting',
      'Thipapakulam Lake - scenic water body',
      'Gandhi Memorial - tribute to Mahatma Gandhi'
    ],
    category: 'Spiritual',
    popularActivities: [
      'Sunrise and sunset viewing',
      'Temple visits and prayers',
      'Boat rides to Vivekananda Rock',
      'Water sports and beach activities',
      'Meditation and spiritual practice',
      'Photography of scenic vistas'
    ],
    bestTimeToVisit: {
      months: ['October', 'November', 'December', 'January', 'February', 'March'],
      climate: 'Pleasant coastal weather with mild temperatures',
      reason: 'Ideal for sunset viewing and beach activities'
    },
    idealDuration: {
      min: 2,
      max: 3,
      unit: 'days'
    },
    estimatedBudget: {
      min: 10000,
      max: 24000,
      currency: 'INR'
    },
    accessibility: {
      byAir: true,
      byTrain: true,
      byRoad: true,
      nearestAirport: 'Thiruvananthapuram Airport (90km)',
      distanceFromMetro: 'About 90km from Thiruvananthapuram'
    },
    accommodation: ['Beach resorts', 'Budget hotels', 'Temple hostels', 'Guesthouses'],
    cuisine: ['Seafood specialties', 'South Indian cuisine', 'Kerala-Tamil fusion food'],
    culturalInfo: {
      language: ['Tamil', 'English', 'Malayalam'],
      religion: ['Hindu', 'Christian'],
      festivals: ['Pongal', 'Deepavali', 'Temple festivals']
    },
    visaRequirement: {
      visaNeeded: false,
      visaType: 'Domestic',
      processingTime: 'N/A'
    },
    rating: {
      average: 4.5,
      count: 8700
    },
    isActive: true
  },
  {
    name: 'Rameswaram',
    destinationType: 'Domestic',
    country: 'India',
    region: 'Tamil Nadu',
    description: 'An island town and significant pilgrimage destination in Tamil Nadu, famous for the Ramanathaswamy Temple. It is one of the four cardinal pilgrimage sites in Hinduism and gateway to the Pamban Bridge.',
    highlights: [
      'Ramanathaswamy Temple - one of the 12 Jyotirlingas',
      'Pamban Bridge - engineering marvel spanning the strait',
      'Dhanushkodi - pilgrimage spot and ruins',
      'Agni Theertham - sacred bathing ghat',
      'Gandhamadhana Parvatham - hilltop with temple'
    ],
    category: 'Religious',
    popularActivities: [
      'Temple darshan and rituals',
      'Sacred bathing in Agni Theertham',
      'Train ride on Pamban Bridge',
      'Beach walks and exploration',
      'Spiritual circumambulation',
      'Photography'
    ],
    bestTimeToVisit: {
      months: ['October', 'November', 'December', 'January', 'February', 'March'],
      climate: 'Pleasant maritime climate with cooler temperatures',
      reason: 'Ideal for pilgrimage and sightseeing'
    },
    idealDuration: {
      min: 2,
      max: 3,
      unit: 'days'
    },
    estimatedBudget: {
      min: 8000,
      max: 20000,
      currency: 'INR'
    },
    accessibility: {
      byAir: true,
      byTrain: true,
      byRoad: true,
      nearestAirport: 'Madurai Airport (170km)',
      distanceFromMetro: 'About 170km from Madurai'
    },
    accommodation: ['Temple hostels', 'Budget hotels', 'Guesthouses', 'Pilgrimage centers'],
    cuisine: ['South Indian cuisine', 'Traditional Tamil food', 'Sattvic food'],
    culturalInfo: {
      language: ['Tamil', 'English'],
      religion: ['Hindu'],
      festivals: ['Aadi Amavasya (July-August)', 'Deepavali', 'Karthigai Festival']
    },
    visaRequirement: {
      visaNeeded: false,
      visaType: 'Domestic',
      processingTime: 'N/A'
    },
    rating: {
      average: 4.6,
      count: 8200
    },
    isActive: true
  },
  {
    name: 'Tirupati',
    destinationType: 'Domestic',
    country: 'India',
    region: 'Tamil Nadu',
    description: 'Home to the world-renowned Tirupati Balaji Temple, one of the richest temples in the world. The temple attracts millions of pilgrims annually seeking blessings from Lord Vishnu.',
    highlights: [
      'Tirupati Balaji Temple - most visited Hindu temple globally',
      'Sri Padmavati Temple - Goddess temple',
      'Chandragiri Fort - historic fort nearby',
      'Talakona Waterfall - scenic natural attraction',
      'Vedanarayanaswamy Temple - ancient shrine'
    ],
    category: 'Religious',
    popularActivities: [
      'Temple darshan and prayers',
      'Sacred rituals and offerings',
      'Tonsure ceremony (Mundan)',
      'Fort exploration',
      'Nature walks and waterfall visits',
      'Pilgrimage trekking'
    ],
    bestTimeToVisit: {
      months: ['October', 'November', 'December', 'January', 'February', 'March'],
      climate: 'Pleasant weather with moderate temperatures',
      reason: 'Ideal for pilgrimages and temple visits'
    },
    idealDuration: {
      min: 2,
      max: 3,
      unit: 'days'
    },
    estimatedBudget: {
      min: 10000,
      max: 26000,
      currency: 'INR'
    },
    accessibility: {
      byAir: true,
      byTrain: true,
      byRoad: true,
      nearestAirport: 'Chennai Airport (140km)',
      distanceFromMetro: 'About 140km from Chennai'
    },
    accommodation: ['Temple hostels', 'Pilgrimage centers', 'Budget hotels', 'Guesthouses'],
    cuisine: ['Prasadam (temple offering)', 'South Indian cuisine', 'Vegetarian food'],
    culturalInfo: {
      language: ['Tamil', 'Telugu', 'English'],
      religion: ['Hindu'],
      festivals: ['Vaikunta Ekadashi (November-December)', 'Brahmotsavam', 'Deepavali']
    },
    visaRequirement: {
      visaNeeded: false,
      visaType: 'Domestic',
      processingTime: 'N/A'
    },
    rating: {
      average: 4.7,
      count: 15600
    },
    isActive: true
  },
  {
    name: 'Thanjavur',
    destinationType: 'Domestic',
    country: 'India',
    region: 'Tamil Nadu',
    description: 'The cultural capital of Tamil Nadu, known for its Chola dynasty heritage, temple architecture, and art forms. Home to the magnificent Brihadeeswarar Temple, a UNESCO World Heritage Site.',
    highlights: [
      'Brihadeeswarar Temple - UNESCO World Heritage Site with massive tower',
      'Thanjavur Palace - royal residence with heritage importance',
      'Art Gallery and Museum - extensive collection of sculptures',
      'Sivaganga Tank - scenic water body',
      'Ayyarappa Temple - ancient religious site'
    ],
    category: 'Heritage',
    popularActivities: [
      'Temple exploration and darshan',
      'Art gallery and museum visits',
      'Photography of architectural marvels',
      'Cultural performances and arts',
      'Cycling tours',
      'Artisan and craft shopping'
    ],
    bestTimeToVisit: {
      months: ['November', 'December', 'January', 'February', 'March'],
      climate: 'Comfortable winter weather',
      reason: 'Ideal for temple visits and cultural exploration'
    },
    idealDuration: {
      min: 2,
      max: 3,
      unit: 'days'
    },
    estimatedBudget: {
      min: 10000,
      max: 24000,
      currency: 'INR'
    },
    accessibility: {
      byAir: true,
      byTrain: true,
      byRoad: true,
      nearestAirport: 'Trichy Airport (60km)',
      distanceFromMetro: 'About 60km from Trichy'
    },
    accommodation: ['Heritage hotels', 'Budget hotels', 'Guesthouses', 'Ashrams'],
    cuisine: ['Thanjavur cuisine - unique dishes', 'South Indian cuisine', 'Traditional Tamil food'],
    culturalInfo: {
      language: ['Tamil', 'English'],
      religion: ['Hindu'],
      festivals: ['Margazhi Festival', 'Deepavali', 'Temple car festival']
    },
    visaRequirement: {
      visaNeeded: false,
      visaType: 'Domestic',
      processingTime: 'N/A'
    },
    rating: {
      average: 4.6,
      count: 7200
    },
    isActive: true
  },
  {
    name: 'Yercaud',
    destinationType: 'Domestic',
    country: 'India',
    region: 'Tamil Nadu',
    description: 'A serene hill station in the Shevaroy hills known for its pleasant climate, coffee plantations, and peaceful atmosphere. Perfect for nature lovers and those seeking tranquility.',
    highlights: [
      'Yercaud Lake - scenic lake surrounded by hills',
      'Coffee plantations - agricultural tourism experiences',
      'Shevaroy Temple - hilltop temple with panoramic views',
      'Big Lake - recreational water body',
      'Nature trails and forests - biodiversity hotspots'
    ],
    category: 'Nature',
    popularActivities: [
      'Coffee plantation tours',
      'Lake boating and picnicking',
      'Nature trekking and hiking',
      'Bird watching',
      'Photography of hill scenery',
      'Meditation and wellness activities'
    ],
    bestTimeToVisit: {
      months: ['April', 'May', 'October', 'November', 'December', 'January'],
      climate: 'Cool and pleasant year-round with mild winter',
      reason: 'Ideal for outdoor activities and relaxation'
    },
    idealDuration: {
      min: 2,
      max: 3,
      unit: 'days'
    },
    estimatedBudget: {
      min: 14000,
      max: 32000,
      currency: 'INR'
    },
    accessibility: {
      byAir: true,
      byTrain: true,
      byRoad: true,
      nearestAirport: 'Salem Airport (30km)',
      distanceFromMetro: 'About 30km from Salem'
    },
    accommodation: ['Hill resorts', 'Coffee estate stays', 'Budget hotels', 'Homestays'],
    cuisine: ['Organic farm food', 'South Indian cuisine', 'Continental options'],
    culturalInfo: {
      language: ['Tamil', 'English'],
      religion: ['Hindu', 'Christian'],
      festivals: ['Pongal', 'Local temple festivals']
    },
    visaRequirement: {
      visaNeeded: false,
      visaType: 'Domestic',
      processingTime: 'N/A'
    },
    rating: {
      average: 4.4,
      count: 5800
    },
    isActive: true
  },
  {
    name: 'Kodaikanal',
    destinationType: 'Domestic',
    country: 'India',
    region: 'Tamil Nadu',
    description: 'The "Princess of Hill Stations" in the Palani hills, Kodaikanal is a picturesque hill station known for its misty mornings, scenic lakes, and adventure activities. Perfect for a romantic getaway.',
    highlights: [
      'Kodaikanal Lake - serene freshwater lake with scenic surroundings',
      'Pillar Rocks - iconic rock formations with panoramic views',
      'Coaker\'s Walk - scenic tree-lined pathway',
      'Dolphin Nose - natural rock formation with viewpoints',
      'Green Valley View - panoramic landscape vistas'
    ],
    category: 'Hill-Station',
    popularActivities: [
      'Lake boating and water sports',
      'Trekking and hiking trails',
      'Horseback riding',
      'Picnicking at scenic spots',
      'Nature photography',
      'Adventure sports like paragliding'
    ],
    bestTimeToVisit: {
      months: ['March', 'April', 'May', 'September', 'October', 'November'],
      climate: 'Cool and pleasant with occasional mist and fog',
      reason: 'Ideal for outdoor activities and sightseeing'
    },
    idealDuration: {
      min: 3,
      max: 4,
      unit: 'days'
    },
    estimatedBudget: {
      min: 18000,
      max: 42000,
      currency: 'INR'
    },
    accessibility: {
      byAir: true,
      byTrain: false,
      byRoad: true,
      nearestAirport: 'Coimbatore Airport (120km)',
      distanceFromMetro: 'About 120km from Coimbatore'
    },
    accommodation: ['Hill resorts', 'Budget hotels', 'Heritage homestays', 'Adventure camps'],
    cuisine: ['Continental food', 'South Indian cuisine', 'Homemade meals', 'Cafe culture'],
    culturalInfo: {
      language: ['Tamil', 'English'],
      religion: ['Hindu', 'Christian'],
      festivals: ['Summer Festival (April-May)', 'Pongal']
    },
    visaRequirement: {
      visaNeeded: false,
      visaType: 'Domestic',
      processingTime: 'N/A'
    },
    rating: {
      average: 4.6,
      count: 9500
    },
    isActive: true
  }
];

async function seedTamilNaduDestinations() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_travel_assistant', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('Connected to MongoDB');

    // Delete existing Tamil Nadu destinations (optional - comment out if you want to keep existing ones)
    // await Destination.deleteMany({ region: 'Tamil Nadu' });

    // Insert new Tamil Nadu destinations
    const result = await Destination.insertMany(tamilNaduDestinations);

    console.log(`✅ Successfully added ${result.length} Tamil Nadu destinations`);
    console.log('\nAdded destinations:');
    result.forEach(dest => {
      console.log(`  - ${dest.name} (${dest.category})`);
    });

    process.exit(0);
  } catch (error) {
    console.error('Error seeding Tamil Nadu destinations:', error);
    process.exit(1);
  }
}

// Run the seed function
seedTamilNaduDestinations();
