#!/usr/bin/env node

/**
 * Database Seed Script
 * Populates initial Trip Templates and Tour Guides data
 * 
 * Usage: node backend/scripts/seedDatabase.js
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: require('path').join(__dirname, '../.env') });

// Import models
const TripTemplate = require('../models/TripTemplate');
const TourGuide = require('../models/TourGuide');
const VisaAssistance = require('../models/VisaAssistance');
const Destination = require('../models/Destination');

// Connection and seeding
const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await TripTemplate.deleteMany({});
    await TourGuide.deleteMany({});
    await VisaAssistance.deleteMany({});
    await Destination.deleteMany({});

    // ============ TRIP TEMPLATES ============
    const tripTemplates = [
      {
        name: 'honeymoon',
        displayName: 'Romantic Honeymoon',
        description: 'Perfect for couples seeking romantic experiences and luxury stays',
        icon: '💕',
        color: '#FF1493',
        idealDuration: { min: 5, max: 7 },
        averageBudget: { min: 150000, max: 300000 },
        specialServices: {
          guide: true,
          flight: true,
          hotel: true,
          transport: true,
          meals: true
        },
        recommendedActivities: ['Sunset Dinner', 'Couple Spa', 'Beach Walks', 'Boat Ride'],
        accommodationType: 'luxury',
        suitableDestinations: ['Goa', 'Kerala', 'Maldives', 'Ladakh'],
        bestMonth: ['Apr', 'May', 'Oct', 'Nov', 'Dec'],
        isActive: true
      },
      {
        name: 'family',
        displayName: 'Family Adventure',
        description: 'Fun-filled trips for families with kids and diverse activities',
        icon: '👨‍👩‍👧‍👦',
        color: '#FF6B6B',
        idealDuration: { min: 4, max: 6 },
        averageBudget: { min: 80000, max: 180000 },
        specialServices: {
          guide: true,
          flight: false,
          hotel: true,
          transport: true,
          meals: false
        },
        recommendedActivities: ['Amusement Park', 'Wildlife Sanctuary', 'Beach', 'Mountain Hiking', 'Local Markets'],
        accommodationType: 'comfortable',
        suitableDestinations: ['Goa', 'Jaipur', 'Shimla', 'Manali'],
        bestMonth: ['Mar', 'Apr', 'May', 'Oct', 'Nov', 'Dec'],
        isActive: true
      },
      {
        name: 'corporate',
        displayName: 'Corporate Retreat',
        description: 'Team-building trips with offsite meetings and recreational activities',
        icon: '💼',
        color: '#4169E1',
        idealDuration: { min: 2, max: 4 },
        averageBudget: { min: 100000, max: 250000 },
        specialServices: {
          guide: false,
          flight: true,
          hotel: true,
          transport: true,
          meals: true
        },
        recommendedActivities: ['Team Games', 'Adventure Sports', 'Conference Hall', 'Team Dinner', 'Spa'],
        accommodationType: 'luxury',
        suitableDestinations: ['Mumbai', 'Delhi', 'Bangalore', 'Goa'],
        bestMonth: ['Jan', 'Feb', 'Jun', 'Jul', 'Aug'],
        isActive: true
      },
      {
        name: 'group',
        displayName: 'Group Getaway',
        description: 'Perfect for friends or large groups seeking memorable shared experiences',
        icon: '👥',
        color: '#FF8C00',
        idealDuration: { min: 3, max: 5 },
        averageBudget: { min: 60000, max: 150000 },
        specialServices: {
          guide: true,
          flight: false,
          hotel: true,
          transport: true,
          meals: false
        },
        recommendedActivities: ['Group Hiking', 'Bonfire', 'Adventure Sports', 'Night Club', 'Beach Party'],
        accommodationType: 'comfortable',
        suitableDestinations: ['Goa', 'Manali', 'Rishikesh', 'Jaipur'],
        bestMonth: ['Mar', 'Apr', 'Oct', 'Nov', 'Dec'],
        isActive: true
      },
      {
        name: 'adventure',
        displayName: 'Extreme Adventure',
        description: 'Thrilling experiences for adventure seekers and sports enthusiasts',
        icon: '🪂',
        color: '#FF4500',
        idealDuration: { min: 3, max: 7 },
        averageBudget: { min: 80000, max: 200000 },
        specialServices: {
          guide: true,
          flight: false,
          hotel: true,
          transport: true,
          meals: false
        },
        recommendedActivities: ['Paragliding', 'Trekking', 'Rock Climbing', 'Rafting', 'Zip-lining'],
        accommodationType: 'budget-friendly',
        suitableDestinations: ['Himachal Pradesh', 'Manali', 'Kashmir', 'Rishikesh'],
        bestMonth: ['Mar', 'Apr', 'Sep', 'Oct', 'Nov'],
        isActive: true
      },
      {
        name: 'budget-backpacker',
        displayName: 'Budget Backpacker',
        description: 'Affordable trips for budget-conscious travelers exploring local culture',
        icon: '🎒',
        color: '#228B22',
        idealDuration: { min: 5, max: 14 },
        averageBudget: { min: 15000, max: 50000 },
        specialServices: {
          guide: false,
          flight: false,
          hotel: false,
          transport: false,
          meals: false
        },
        recommendedActivities: ['Local Street Food', 'Museum Tours', 'Hiking', 'Village Stay', 'Local Transport'],
        accommodationType: 'budget',
        suitableDestinations: ['Jaipur', 'Delhi', 'Varanasi', 'Pushkar'],
        bestMonth: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb'],
        isActive: true
      }
    ];

    const createdTemplates = await TripTemplate.insertMany(tripTemplates);
    console.log(`✅ Created ${createdTemplates.length} trip templates`);

    // ============ TOUR GUIDES ============
    const tourGuides = [
      {
        name: 'Raj Kumar',
        email: 'raj.kumar@guides.com',
        phone: '+91-9876543210',
        rating: { average: 4.8, count: 45 },
        languages: ['English', 'Hindi'],
        specialization: 'beach',
        yearsExperience: 8,
        availability: {
          destinations: ['Goa', 'Kerala', 'Andaman'],
          dateRanges: [
            { startDate: new Date('2026-03-01'), endDate: new Date('2026-12-31'), available: true }
          ]
        },
        dailyRate: 2500,
        halfDayRate: 1500,
        groupDiscounts: {
          groupOf4: 10,
          groupOf8: 20
        },
        photo: 'https://api.dicebear.com/7.x/avataaars/svg?seed=raj',
        bio: 'Expert beach tour guide with 8 years experience in Goa and Kerala. Specialized in water sports and sunset tours.',
        reviews: [],
        verificationStatus: 'verified',
        isActive: true
      },
      {
        name: 'Priya Sharma',
        email: 'priya.sharma@guides.com',
        phone: '+91-9876543211',
        rating: { average: 4.9, count: 52 },
        languages: ['English', 'Hindi', 'German'],
        specialization: 'cultural',
        yearsExperience: 10,
        availability: {
          destinations: ['Jaipur', 'Udaipur', 'Delhi'],
          dateRanges: [
            { startDate: new Date('2026-03-01'), endDate: new Date('2026-12-31'), available: true }
          ]
        },
        dailyRate: 2800,
        halfDayRate: 1700,
        groupDiscounts: {
          groupOf4: 12,
          groupOf8: 22
        },
        photo: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya',
        bio: 'Cultural heritage expert guiding visitors through historical monuments and local traditions. Fluent in multiple languages.',
        reviews: [],
        verificationStatus: 'verified',
        isActive: true
      },
      {
        name: 'Amit Patel',
        email: 'amit.patel@guides.com',
        phone: '+91-9876543212',
        rating: { average: 4.7, count: 38 },
        languages: ['English', 'Hindi', 'Gujarati'],
        specialization: 'adventure',
        yearsExperience: 6,
        availability: {
          destinations: ['Manali', 'Shimla', 'Himachal Pradesh'],
          dateRanges: [
            { startDate: new Date('2026-03-01'), endDate: new Date('2026-12-31'), available: true }
          ]
        },
        dailyRate: 3000,
        halfDayRate: 1800,
        groupDiscounts: {
          groupOf4: 15,
          groupOf8: 25
        },
        photo: 'https://api.dicebear.com/7.x/avataaars/svg?seed=amit',
        bio: 'Adventure sports specialist. Expert in trekking, rock climbing, and paragliding. Safety certified.',
        reviews: [],
        verificationStatus: 'verified',
        isActive: true
      },
      {
        name: 'Sneha Desai',
        email: 'sneha.desai@guides.com',
        phone: '+91-9876543213',
        rating: { average: 4.6, count: 32 },
        languages: ['English', 'Hindi', 'Marathi'],
        specialization: 'wildlife',
        yearsExperience: 7,
        availability: {
          destinations: ['Ranthambore', 'Sundarbans', 'Kaziranga'],
          dateRanges: [
            { startDate: new Date('2026-03-01'), endDate: new Date('2026-12-31'), available: true }
          ]
        },
        dailyRate: 2600,
        halfDayRate: 1600,
        groupDiscounts: {
          groupOf4: 10,
          groupOf8: 20
        },
        photo: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sneha',
        bio: 'Wildlife naturalist with extensive knowledge of Indian fauna and ecosystems. Excellent photographer.',
        reviews: [],
        verificationStatus: 'verified',
        isActive: true
      },
      {
        name: 'Vikram Singh',
        email: 'vikram.singh@guides.com',
        phone: '+91-9876543214',
        rating: { average: 4.5, count: 28 },
        languages: ['English', 'Hindi', 'Punjabi'],
        specialization: 'hill-station',
        yearsExperience: 9,
        availability: {
          destinations: ['Kashmir', 'Himachal Pradesh', 'Uttarakhand'],
          dateRanges: [
            { startDate: new Date('2026-03-01'), endDate: new Date('2026-12-31'), available: true }
          ]
        },
        dailyRate: 2400,
        halfDayRate: 1450,
        groupDiscounts: {
          groupOf4: 10,
          groupOf8: 18
        },
        photo: 'https://api.dicebear.com/7.x/avataaars/svg?seed=vikram',
        bio: 'Mountain guide passionate about Himalayan trekking and local village experiences. Highly experienced in high-altitude terrain.',
        reviews: [],
        verificationStatus: 'verified',
        isActive: true
      },
      {
        name: 'Anjali Verma',
        email: 'anjali.verma@guides.com',
        phone: '+91-9876543215',
        rating: { average: 4.9, count: 41 },
        languages: ['English', 'Hindi', 'French', 'Spanish'],
        specialization: 'historical',
        yearsExperience: 11,
        availability: {
          destinations: ['Delhi', 'Agra', 'Varanasi'],
          dateRanges: [
            { startDate: new Date('2026-03-01'), endDate: new Date('2026-12-31'), available: true }
          ]
        },
        dailyRate: 2900,
        halfDayRate: 1750,
        groupDiscounts: {
          groupOf4: 12,
          groupOf8: 23
        },
        photo: 'https://api.dicebear.com/7.x/avataaars/svg?seed=anjali',
        bio: 'History enthusiast with deep knowledge of Indian architecture and Mughal history. Certified heritage interpreter.',
        reviews: [],
        verificationStatus: 'verified',
        isActive: true
      }
    ];

    const createdGuides = await TourGuide.insertMany(tourGuides);
    console.log(`✅ Created ${createdGuides.length} tour guides`);

    // ============ VISA ASSISTANCE ============
    const visaAssistance = [
      {
        country: 'Thailand',
        visaType: 'tourist',
        processingTime: { min: 1, max: 7 },
        validity: { duration: 60, unit: 'days' },
        stayDuration: { min: 0, max: 60, unit: 'days' },
        requirements: [
          {
            document: 'Passport',
            description: 'Valid passport with at least 6 months validity',
            isRequired: true,
            notes: 'Must have at least 6 blank pages'
          },
          {
            document: 'Visa Application Form',
            description: 'TM.86 form (Thai embassy form)',
            isRequired: true
          },
          {
            document: 'Passport-sized Photo',
            description: '4x6 cm color photo on white background',
            isRequired: true,
            notes: 'Taken within 6 months'
          },
          {
            document: 'Flight Booking',
            description: 'Confirmed flight itinerary',
            isRequired: false,
            notes: 'Print screenshots or confirmation'
          },
          {
            document: 'Hotel Booking',
            description: 'Accommodation confirmation for first 5 nights',
            isRequired: false
          },
          {
            document: 'Bank Statement',
            description: 'Last 3-6 months statements',
            isRequired: false,
            notes: 'Shows financial capability'
          }
        ],
        fees: {
          amount: 2000,
          currency: 'INR',
          category: 'Standard'
        },
        applicationChannels: [
          {
            type: 'embassy',
            name: 'Royal Thai Embassy - New Delhi',
            url: 'https://bangkok.mfa.go.th/NewDelhi',
            locations: ['New Delhi'],
            processingTime: 5
          },
          {
            type: 'vfs',
            name: 'VFS - Multiple Locations',
            locations: ['Mumbai', 'Bangalore', 'Pune'],
            processingTime: 7
          },
          {
            type: 'online',
            name: 'E-Visa Online (Some cases)',
            url: 'https://www.thaievisa.go.th',
            processingTime: 3
          }
        ],
        restrictions: ['Cannot work', 'Cannot engage in business activity'],
        commonDocuments: ['Passport', 'Photo', 'Application Form', 'Flight Booking'],
        tips: [
          'Write all information in capital letters on forms',
          'Submit photos exactly as specifications (4x6cm)',
          'Keep extra copies of all documents',
          'Apply at least 2 weeks before travel',
          'Be honest on application - misstatements lead to rejection',
          'If traveling in peak season, apply 3-4 weeks in advance'
        ],
        denialReasons: [
          'Incomplete or illegible documents',
          'Photos not meeting specifications',
          'Insufficient funds proof',
          'No clear onward travel plans',
          'Criminal history or overstay previous visas',
          'Providing false information'
        ],
        appealProcess: {
          available: true,
          timeFrame: '30 days from rejection',
          fee: 1000,
          description: 'Appeal to embassy with additional documents'
        },
        onArrivalVisa: {
          available: true,
          requirements: ['Passport', 'Photo', 'Completed TM.8 form at airport'],
          fee: 2500,
          processingTime: '5-15 minutes at airport'
        },
        relatedServices: {
          airTicketBooking: true,
          accommodationProof: true,
          travelInsurance: true,
          photographServices: false,
          documentTranslation: false
        },
        difficulty: 'easy',
        successRate: 98
      },
      {
        country: 'United States',
        visaType: 'tourist',
        processingTime: { min: 10, max: 30 },
        validity: { duration: 10, unit: 'years' },
        stayDuration: { min: 0, max: 180, unit: 'days' },
        requirements: [
          {
            document: 'Passport',
            description: 'Valid passport with at least 6 months validity',
            isRequired: true
          },
          {
            document: 'DS-160 Form',
            description: 'Online nonimmigrant visa application',
            isRequired: true
          },
          {
            document: 'Photograph',
            description: '51x51 mm white background photo',
            isRequired: true
          },
          {
            document: 'Visa Application Fee',
            description: 'Non-refundable fee of $160',
            isRequired: true
          },
          {
            document: 'Proof of Financial Support',
            description: 'Bank statements, income documents, sponsor docs',
            isRequired: true,
            notes: 'Proof of ability to support stay'
          },
          {
            document: 'Employment Letter',
            description: 'Letter from employer confirming job, salary, leave',
            isRequired: true
          },
          {
            document: 'Proof of Ties to India',
            description: 'Property documents, family docs, business proof',
            isRequired: true,
            notes: 'Shows intention to return to India'
          }
        ],
        fees: {
          amount: 16000,
          currency: 'INR',
          category: 'Standard'
        },
        applicationChannels: [
          {
            type: 'online',
            name: 'Online DS-160 Application',
            url: 'https://ceac.state.gov/genniv',
            processingTime: 1
          },
          {
            type: 'embassy',
            name: 'US Embassy - New Delhi',
            locations: ['New Delhi'],
            processingTime: 15
          },
          {
            type: 'vfs',
            name: 'VFS Global - Multiple Cities',
            locations: ['Mumbai', 'Bangalore', 'Delhi', 'Chennai'],
            processingTime: 20
          }
        ],
        restrictions: ['Cannot work', 'Cannot immigrate', 'Must maintain status'],
        commonDocuments: ['Passport', 'DS-160 confirmation', 'Photo', 'Bank statements', 'Employment letter'],
        tips: [
          'Prepare detailed answers before interview',
          'Be honest about purpose of travel',
          'Have all documents in order before interview',
          'Arrive early on interview date',
          'Speak clearly and confidently during interview',
          'First interview is most important - be fully prepared'
        ],
        denialReasons: [
          'Insufficient proof of financial support',
          'Weak ties to home country',
          'Inconsistent statements during interview',
          'Previous immigration violations',
          'Criminal record',
          'Medical issues (TB, communicable diseases)'
        ],
        appealProcess: {
          available: true,
          timeFrame: '6 months to apply for new visa',
          fee: 0,
          description: 'Must reapply after addressing concerns'
        },
        onArrivalVisa: {
          available: false
        },
        relatedServices: {
          airTicketBooking: false,
          accommodationProof: true,
          travelInsurance: false,
          photographServices: true,
          documentTranslation: true
        },
        difficulty: 'difficult',
        successRate: 75
      },
      {
        country: 'Singapore',
        visaType: 'tourist',
        processingTime: { min: 1, max: 5 },
        validity: { duration: 2, unit: 'years' },
        stayDuration: { min: 0, max: 30, unit: 'days' },
        requirements: [
          {
            document: 'Passport',
            description: 'Valid for minimum 6 months from date of entry',
            isRequired: true
          },
          {
            document: 'Visa Application Form (ICA 14)',
            description: 'Form available at Singapore embassy/consulate',
            isRequired: true
          },
          {
            document: 'Photograph',
            description: '35x45 mm white background photo',
            isRequired: true
          },
          {
            document: 'Bank Statement',
            description: 'Proof of sufficient funds for stay',
            isRequired: true
          },
          {
            document: 'Hotel Confirmation',
            description: 'Booking for accommodation during stay',
            isRequired: false
          }
        ],
        fees: {
          amount: 2500,
          currency: 'INR',
          category: 'Standard'
        },
        applicationChannels: [
          {
            type: 'embassy',
            name: 'Singapore High Commission - New Delhi',
            locations: ['New Delhi'],
            processingTime: 3
          },
          {
            type: 'vfs',
            name: 'VFS Global',
            locations: ['Mumbai', 'Bangalore'],
            processingTime: 5
          }
        ],
        restrictions: ['Cannot work', 'Cannot business activity'],
        commonDocuments: ['Passport', 'Photo', 'ICA 14 Form', 'Bank Statements'],
        tips: [
          'Apply online for faster processing',
          'Ensure bank statements show good financial status',
          'Have return ticket confirmation',
          'Be clear about purpose of visit',
          'Provide detailed itinerary'
        ],
        denialReasons: [
          'Insufficient financial proof',
          'Incomplete documentation',
          'Unclear purpose of visit',
          'Criminal record'
        ],
        appealProcess: {
          available: false
        },
        onArrivalVisa: {
          available: false
        },
        relatedServices: {
          airTicketBooking: true,
          accommodationProof: true,
          travelInsurance: true,
          photographServices: false,
          documentTranslation: false
        },
        difficulty: 'easy',
        successRate: 96
      },
      {
        country: 'Japan',
        visaType: 'tourist',
        processingTime: { min: 5, max: 10 },
        validity: { duration: 3, unit: 'years' },
        stayDuration: { min: 0, max: 90, unit: 'days' },
        requirements: [
          {
            document: 'Passport',
            description: 'Valid for 6 months beyond date of entry',
            isRequired: true
          },
          {
            document: 'Application Form',
            description: 'Japan visa application form (TRN-C)',
            isRequired: true
          },
          {
            document: 'Photograph',
            description: '4.5x4.5 cm photo on white background',
            isRequired: true
          },
          {
            document: 'Bank Statement',
            description: 'Last 3-6 months bank statements',
            isRequired: true,
            notes: 'Minimum INR 1,00,000 recommended'
          },
          {
            document: 'Employment Letter',
            description: 'Company letterhead with salary and position',
            isRequired: true
          },
          {
            document: 'Household Register',
            description: 'If available from local municipal office',
            isRequired: false
          }
        ],
        fees: {
          amount: 3500,
          currency: 'INR',
          category: 'Standard'
        },
        applicationChannels: [
          {
            type: 'embassy',
            name: 'Embassy of Japan - New Delhi',
            locations: ['New Delhi'],
            processingTime: 5
          },
          {
            type: 'vfs',
            name: 'VFS Japan Visa Centers',
            locations: ['Mumbai', 'Bangalore'],
            processingTime: 10
          }
        ],
        restrictions: ['Cannot work', 'Cannot engage in paid activity'],
        commonDocuments: ['Passport', 'Application Form', 'Photo', 'Bank Statements', 'Employment Letter'],
        tips: [
          'Apply 2-3 weeks before travel',
          'Japanese visas rarely get rejected if documents are complete',
          'Attach hotel booking confirmation',
          'Be honest about ties to India',
          'Don\'t leave any field blank on application'
        ],
        denialReasons: [
          'Altered documents',
          'Inconsistent information',
          'Insufficient financial proof',
          'Criminal history'
        ],
        appealProcess: {
          available: false
        },
        onArrivalVisa: {
          available: false
        },
        relatedServices: {
          airTicketBooking: true,
          accommodationProof: true,
          travelInsurance: true,
          photographServices: false,
          documentTranslation: false
        },
        difficulty: 'moderate',
        successRate: 94
      },
      {
        country: 'Australia',
        visaType: 'tourist',
        processingTime: { min: 5, max: 20 },
        validity: { duration: 12, unit: 'months' },
        stayDuration: { min: 0, max: 90, unit: 'days' },
        requirements: [
          {
            document: 'Passport',
            description: 'Valid for entire stay duration',
            isRequired: true
          },
          {
            document: 'eVisitor Application',
            description: 'Online application on official website',
            isRequired: true
          },
          {
            document: 'Passport Data Page Copy',
            description: 'Scans of passport data page',
            isRequired: true
          },
          {
            document: 'Financial Evidence',
            description: 'Bank statements, salary slips, tax returns',
            isRequired: true
          },
          {
            document: 'Travel Itinerary',
            description: 'Detailed plan of activities and accommodation',
            isRequired: false
          }
        ],
        fees: {
          amount: 1500,
          currency: 'INR',
          category: 'Standard'
        },
        applicationChannels: [
          {
            type: 'online',
            name: 'Australian eVisitor Portal',
            url: 'https://immi.homeaffairs.gov.au',
            processingTime: 5
          }
        ],
        restrictions: ['Cannot work', 'Must maintain visitor status'],
        commonDocuments: ['Passport', 'Passport scan', 'Bank Statements', 'Itinerary'],
        tips: [
          'eVisitor is easiest and cheapest option',
          'Apply online from home - no embassy visit needed',
          'Process is mostly automated - get approval in hours',
          'Keep copy of approval email',
          'Ensure passport is readable in scan'
        ],
        denialReasons: [
          'Medical conditions',
          'Criminal record',
          'Overstay history',
          'Fraudulent documents'
        ],
        appealProcess: {
          available: true,
          timeFrame: '30 days',
          fee: 0,
          description: 'Through official review process'
        },
        onArrivalVisa: {
          available: false
        },
        relatedServices: {
          airTicketBooking: true,
          accommodationProof: true,
          travelInsurance: true,
          photographServices: false,
          documentTranslation: false
        },
        difficulty: 'easy',
        successRate: 97
      }
    ];

    const createdVisas = await VisaAssistance.insertMany(visaAssistance);
    console.log(`✅ Created ${createdVisas.length} visa assistance records`);

    // ============ DESTINATIONS ============
    // Comprehensive list of all domestic and international destinations
    const destinations = [
      // ===== EXPANDED DOMESTIC DESTINATIONS (15) =====
      {
        name: 'Goa',
        destinationType: 'Domestic',
        country: 'India',
        region: 'West Coast',
        description: 'Goa is a perfect blend of beaches, Portuguese heritage, and vibrant nightlife. Known for its sandy beaches, water sports, and lively atmosphere.',
        highlights: ['Baga Beach', 'Anjuna Beach', 'Dudhsagar Waterfall', 'Churches of Goa', 'Fort Aguada', 'Spice Plantations'],
        category: 'Beach',
        popularActivities: ['Sunbathing', 'Water Sports', 'Beach Partying', 'Spice Farm Tours', 'Heritage Walks', 'Dolphin Spotting'],
        bestTimeToVisit: {
          months: ['October', 'November', 'December', 'January', 'February', 'March'],
          climate: 'Moderate with occasional showers',
          reason: 'Pleasant weather and calm seas'
        },
        idealDuration: { min: 3, max: 5, unit: 'days' },
        estimatedBudget: { min: 15000, max: 50000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Dabolim International Airport',
          distanceFromMetro: '1400 km from Mumbai'
        },
        accommodation: ['Luxury Resorts', 'Beach Shacks', 'Boutique Hotels', 'Budget Hostels'],
        cuisine: ['Seafood', 'Goan Curry', 'Portuguese Influenced', 'Street Food'],
        culturalInfo: {
          language: ['Konkani', 'Hindi', 'English'],
          religion: ['Christianity', 'Hinduism'],
          festivals: ['Christmas', 'New Year', 'Carnival']
        },
        visaRequirement: { visaNeeded: false },
        imageUrl: 'http://localhost:5000/images/destinations/goa.jpg',
        images: ['http://localhost:5000/images/destinations/goa.jpg', 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800&auto=format&fit=crop'],
        rating: { average: 4.6, reviews: 284 },
        travelTips: ['Rent a scooter for exploring', 'Try local seafood', 'Visit beaches during sunset', 'Respect local culture'],
        whyVisit: ['Beautiful Beaches', 'Vibrant Nightlife', 'Rich Heritage', 'Water Sports', 'Food Paradise'],
        bestFor: ['Beach Lovers', 'Adventure Seekers', 'Couples', 'Groups', 'Backpackers'],
        closestDestinations: ['Daman', 'Diu'],
        suitableForTemplates: ['honeymoon', 'family', 'group', 'budget-backpacker'],
        isActive: true
      },
      {
        name: 'Kerala',
        destinationType: 'Domestic',
        country: 'India',
        region: 'South India',
        description: 'Kerala, God\'s Own Country, is famous for its backwaters, lush green landscapes, and serene beauty. A paradise for those seeking peace and natural beauty.',
        highlights: ['Backwaters', 'Munnar Tea Gardens', 'Periyar Tiger Reserve', 'Kumarakom', 'Alleppey Houseboats', 'Fort Kochi'],
        category: 'Nature',
        popularActivities: ['Houseboat Tours', 'Spice Plantation Visits', 'Wildlife Spotting', 'Backwater Cruises', 'Tea Picking', 'Ayurveda Spa'],
        bestTimeToVisit: {
          months: ['October', 'November', 'December', 'January', 'February'],
          climate: 'Cool and foggy in hills, pleasant in lowlands',
          reason: 'Monsoon winds cool temperatures'
        },
        idealDuration: { min: 4, max: 7, unit: 'days' },
        estimatedBudget: { min: 20000, max: 60000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Kochi International Airport',
          distanceFromMetro: '1200 km from Delhi'
        },
        accommodation: ['Houseboats', 'Ayurveda Resorts', 'Luxury Hotels', 'Homestays'],
        cuisine: ['Kerala Curry', 'Seafood', 'Coconut Dishes', 'Spicy Preparations'],
        culturalInfo: {
          language: ['Malayalam', 'English', 'Tamil'],
          religion: ['Hinduism', 'Islam', 'Christianity'],
          festivals: ['Onam', 'Thrissur Pooram']
        },
        visaRequirement: { visaNeeded: false },
        imageUrl: 'http://localhost:5000/images/destinations/kerala.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.8, reviews: 356 },
        travelTips: ['Book houseboats in advance', 'Try ayurveda treatments', 'Visit early morning for best light', 'Use local transportation'],
        whyVisit: ['Serene Backwaters', 'Tea Gardens', 'Ayurveda Spas', 'Rich Wildlife', 'Unique Culture'],
        bestFor: ['Couples', 'Families', 'Wellness Seekers', 'Nature Lovers', 'Honeymooners'],
        closestDestinations: ['Tamil Nadu', 'Karnataka'],
        suitableForTemplates: ['honeymoon', 'family', 'wellness'],
        isActive: true
      },
      {
        name: 'Manali',
        destinationType: 'Domestic',
        country: 'India',
        region: 'Himachal Pradesh',
        description: 'Manali is a stunning hill station nestled in the Himalayas. Famous for its scenic beauty, adventure activities, and pleasant weather.',
        highlights: ['Rohtang Pass', 'Solang Valley', 'Hadimba Temple', 'Van Vihar National Park', 'Manu Temple', 'Kullu Valley'],
        category: 'Mountain',
        popularActivities: ['Paragliding', 'Trekking', 'Rafting', 'Skiing', 'Mountain Biking', 'Zip-lining'],
        bestTimeToVisit: {
          months: ['March', 'April', 'May', 'September', 'October'],
          climate: 'Pleasant with mild temperatures',
          reason: 'Best weather for outdoor activities'
        },
        idealDuration: { min: 3, max: 5, unit: 'days' },
        estimatedBudget: { min: 20000, max: 50000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Bhuntar Airport',
          distanceFromMetro: '580 km from Delhi'
        },
        accommodation: ['Adventure Lodges', 'Resorts', 'Budget Hotels', 'Swiss Camps'],
        cuisine: ['Himachali Cuisine', 'Continental', 'North Indian', 'Trout Fish'],
        culturalInfo: {
          language: ['Hindi', 'Pahari', 'English'],
          religion: ['Hinduism'],
          festivals: ['Himachal Holi', 'Local Fairs']
        },
        visaRequirement: { visaNeeded: false },
        imageUrl: 'http://localhost:5000/images/destinations/manali.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.7, reviews: 245 },
        travelTips: ['Book paragliding in advance', 'Hire local guides for treks', 'Visit in shoulder season', 'Try adventure sports all season'],
        whyVisit: ['Mountain Scenery', 'Adventure Sports', 'Affordable Prices', 'Clean Air', 'Culture & Heritage'],
        bestFor: ['Adventure Seekers', 'Couples', 'Families', 'Trekkers', 'Photography'],
        closestDestinations: ['Shimla', 'Dharmshala'],
        suitableForTemplates: ['adventure', 'family', 'group'],
        isActive: true
      },
      {
        name: 'Jaipur',
        destinationType: 'Domestic',
        country: 'India',
        region: 'Rajasthan',
        description: 'The Pink City of Jaipur is a perfect blend of old-world charm and modern vibrancy. Famous for its architectural wonders and royal heritage.',
        highlights: ['Hawa Mahal', 'City Palace', 'Jantar Mantar', 'Albert Hall Museum', 'Nahargarh Fort', 'Govind Dev Ji Temple'],
        category: 'Heritage',
        popularActivities: ['Heritage Walks', 'Shopping', 'Temple Visits', 'Palace Tours', 'Market Exploration', 'Photography'],
        bestTimeToVisit: {
          months: ['October', 'November', 'December', 'January', 'February'],
          climate: 'Cool and dry',
          reason: 'Perfect weather for city exploration'
        },
        idealDuration: { min: 2, max: 3, unit: 'days' },
        estimatedBudget: { min: 10000, max: 30000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Jaipur International Airport',
          distanceFromMetro: '240 km from Delhi'
        },
        accommodation: ['Heritage Hotels', 'Luxury Resorts', 'Mid-range Hotels', 'Budget Options'],
        cuisine: ['Rajasthani Cuisine', 'Street Food', 'Continental', 'North Indian'],
        culturalInfo: {
          language: ['Hindi', 'English'],
          religion: ['Hinduism'],
          festivals: ['Diwali', 'Teej', 'Gangaur']
        },
        visaRequirement: { visaNeeded: false },
        imageUrl: 'http://localhost:5000/images/destinations/jaipur.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.5, reviews: 198 },
        travelTips: ['Hire a local guide for better insights', 'Visit Hawa Mahal early morning', 'Explore bazaars during day', 'Try local sweets'],
        whyVisit: ['Color & Architecture', 'Royal Heritage', 'Shopping Paradise', 'Good Food', 'Close to Delhi'],
        bestFor: ['Families', 'History Buffs', 'Photographers', 'Couples', 'Budget Travelers'],
        closestDestinations: ['Agra', 'Delhi'],
        suitableForTemplates: ['family', 'corporate', 'group', 'budget-backpacker'],
        isActive: true
      },
      {
        name: 'Ladakh',
        destinationType: 'Domestic',
        country: 'India',
        region: 'Jammu & Kashmir',
        description: 'Ladakh, the Land of Gods, is a high-altitude region known for its stark beauty, Buddhist monasteries, and adventurous terrain.',
        highlights: ['Pangong Tso Lake', 'Khardung La Pass', 'Leh Palace', 'Thiksey Monastery', 'Nubra Valley', 'Magnetic Hill'],
        category: 'Adventure',
        popularActivities: ['Trekking', 'Biking', 'Monastery Visits', 'Lake Exploration', 'Photography', 'Altitude Acclimatization'],
        bestTimeToVisit: {
          months: ['June', 'July', 'August', 'September'],
          climate: 'Cold but roads open',
          reason: 'Short window for road access'
        },
        idealDuration: { min: 5, max: 7, unit: 'days' },
        estimatedBudget: { min: 30000, max: 70000 },
        accessibility: {
          byAir: true,
          byTrain: false,
          byRoad: true,
          nearestAirport: 'Leh Kushok Bakula Airport',
          distanceFromMetro: '1000 km from Delhi'
        },
        accommodation: ['Budget Hotels', 'Guesthouses', 'Homestays', 'Adventure Camps'],
        cuisine: ['Ladakhi Momos', 'Thukpa', 'Butter Tea', 'Local Bread'],
        culturalInfo: {
          language: ['Ladakhi', 'Hindi', 'English'],
          religion: ['Buddhism', 'Hinduism'],
          festivals: ['Losar Festival', 'Hemis Festival']
        },
        visaRequirement: { visaNeeded: false },
        imageUrl: 'http://localhost:5000/images/destinations/ladakh.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.9, reviews: 167 },
        travelTips: ['Acclimatize for 2 days in Leh', 'Carry warm clothes', 'Drive carefully on mountain roads', 'Respect local culture'],
        whyVisit: ['Breathtaking Scenery', 'Spiritual Monasteries', 'Mountain Adventure', 'Unique Culture', 'Photography Gold Mine'],
        bestFor: ['Adventure Seekers', 'Trekkers', 'Spiritual Seekers', 'Photographers', 'Bikers'],
        closestDestinations: ['Kashmir', 'Himachal Pradesh'],
        suitableForTemplates: ['adventure', 'spiritual'],
        isActive: true
      },
      {
        name: 'Varanasi',
        destinationType: 'Domestic',
        country: 'India',
        region: 'Uttar Pradesh',
        description: 'Varanasi, the spiritual heart of India, is one of the oldest inhabited cities. Famous for its ghats, temples, and spiritual significance.',
        highlights: ['Kashi Vishwanath Temple', 'Ghat Walks', 'Dashashwamedh Ghat', 'Manikarnika Ghat', 'Ramnagar Fort', 'Assi Ghat'],
        category: 'Religious',
        popularActivities: ['Aarti Ceremony', 'Ghat Walks', 'Boat Rides', 'Temple Visits', 'Yoga Classes', 'Spiritual Retreats'],
        bestTimeToVisit: {
          months: ['October', 'November', 'December', 'January', 'February'],
          climate: 'Cool and pleasant',
          reason: 'Best for outdoor activities and river pollution low'
        },
        idealDuration: { min: 2, max: 3, unit: 'days' },
        estimatedBudget: { min: 8000, max: 25000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Lal Bahadur Shastri Airport',
          distanceFromMetro: '800 km from Delhi'
        },
        accommodation: ['Temples Stays', 'Budget Hotels', 'Heritage Hotels', 'Riverside Lodges'],
        cuisine: ['Street Food', 'Vegetarian Dishes', 'Baati Choorma', 'Lassi'],
        culturalInfo: {
          language: ['Hindi', 'English'],
          religion: ['Hinduism'],
          festivals: ['Maha Shivaratri', 'Dev Deepavali']
        },
        visaRequirement: { visaNeeded: false },
        imageUrl: 'http://localhost:5000/images/destinations/varanasi.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.4, reviews: 213 },
        travelTips: ['Wake up early for Aarti', 'Hire a boat for ghat tours', 'Respect local customs', 'Visit temples with guides'],
        whyVisit: ['Spiritual Experience', 'Ancient Culture', 'Unique Atmosphere', 'River Ganges', 'Aarti Ceremony'],
        bestFor: ['Spiritual Seekers', 'Culture Enthusiasts', 'Photographers', 'Yoga Practitioners'],
        closestDestinations: ['Agra', 'Sarnath'],
        suitableForTemplates: ['spiritual', 'budget-backpacker'],
        isActive: true
      },

      // ===== INTERNATIONAL DESTINATIONS =====
      {
        name: 'Maldives',
        destinationType: 'International',
        country: 'Maldives',
        region: 'South Asia',
        description: 'A tropical paradise with crystal-clear waters and pristine islands. Perfect for honeymoons, snorkeling, and luxury getaways.',
        highlights: ['Coral Reefs', 'Water Villas', 'Snorkeling Spots', 'Whale Sharks', 'Bioluminescent Beach', 'Thulhagali Island'],
        category: 'Beach',
        popularActivities: ['Snorkeling', 'Diving', 'Water Sports', 'Island Hopping', 'Sunset Cruises', 'Spa Treatments'],
        bestTimeToVisit: {
          months: ['November', 'December', 'January', 'February', 'March'],
          climate: 'Dry and sunny',
          reason: 'Perfect visibility for water sports'
        },
        idealDuration: { min: 4, max: 7, unit: 'days' },
        estimatedBudget: { min: 80000, max: 250000 },
        accessibility: {
          byAir: true,
          byTrain: false,
          byRoad: false,
          nearestAirport: 'Malé International Airport',
          distanceFromMetro: '800 km from India'
        },
        accommodation: ['Luxury Resorts', 'Water Villas', 'Island Resorts'],
        cuisine: ['Seafood', 'Asian Fusion', 'International'],
        culturalInfo: {
          language: ['Dhivehi', 'English'],
          religion: ['Islam'],
          festivals: ['Independence Day']
        },
        visaRequirement: { visaNeeded: false, visaType: 'On-arrival visa' },
        imageUrl: 'http://localhost:5000/images/destinations/maldives.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.9, reviews: 542 },
        travelTips: ['Book water villas with glass floors', 'Bring snorkeling gear', 'Visit house reefs daily', 'Plan night diving'],
        whyVisit: ['Paradise Beaches', 'World-class Diving', 'Luxury Experiences', 'Romantic Setting', 'Marine Life'],
        bestFor: ['Honeymooners', 'Divers', 'Luxury Seekers', 'Couples', 'Beach Lovers'],
        closestDestinations: ['Sri Lanka', 'Seychelles'],
        suitableForTemplates: ['honeymoon', 'adventure'],
        isActive: true
      },
      {
        name: 'Thailand',
        destinationType: 'International',
        country: 'Thailand',
        region: 'Southeast Asia',
        description: 'The Land of Smiles offers temples, beaches, bustling markets, and vibrant nightlife. A perfect blend of culture and adventure.',
        highlights: ['Bangkok', 'Phuket', 'Krabi', 'Chiang Mai', 'Grand Palace', 'Phi Phi Islands'],
        category: 'Beach',
        popularActivities: ['Temple Tours', 'Island Hopping', 'Elephant Sanctuary Visits', 'Thai Cooking', 'Muay Thai', 'Night Markets'],
        bestTimeToVisit: {
          months: ['November', 'December', 'January', 'February'],
          climate: 'Cool and dry',
          reason: 'Best weather throughout the country'
        },
        idealDuration: { min: 5, max: 10, unit: 'days' },
        estimatedBudget: { min: 40000, max: 120000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Suvarnabhumi International Airport',
          distanceFromMetro: '3200 km from India'
        },
        accommodation: ['Budget Hostels', 'Mid-range Hotels', 'Luxury Resorts'],
        cuisine: ['Pad Thai', 'Tom Yum', 'Street Food', 'Seafood'],
        culturalInfo: {
          language: ['Thai', 'English'],
          religion: ['Buddhism'],
          festivals: ['Songkran Festival', 'Loy Krathong']
        },
        visaRequirement: { visaNeeded: false, visaType: 'Visa on Arrival' },
        imageUrl: 'http://localhost:5000/images/destinations/thailand.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.7, reviews: 678 },
        travelTips: ['Learn basic Thai phrases', 'Dress appropriately in temples', 'Use tuk-tuks for transport', 'Try street food'],
        whyVisit: ['Incredible Food', 'Buddhist Temples', 'Tropical Beaches', 'Low Costs', 'Friendly People'],
        bestFor: ['Backpackers', 'Families', 'Food Enthusiasts', 'Adventure Seekers', 'Photographers'],
        closestDestinations: ['Cambodia', 'Vietnam', 'Laos'],
        suitableForTemplates: ['family', 'adventure', 'budget-backpacker'],
        isActive: true
      },
      {
        name: 'Singapore',
        destinationType: 'International',
        country: 'Singapore',
        region: 'Southeast Asia',
        description: 'A modern city-state known for its efficiency, cleanliness, and world-class attractions. Perfect for a blend of modernity and nature.',
        highlights: ['Marina Bay Sands', 'Gardens by the Bay', 'Sentosa Island', 'Little India', 'Chinatown', 'Universal Studios Singapore'],
        category: 'City',
        popularActivities: ['Shopping', 'Temple Visits', 'Food Tours', 'Theme Parks', 'Nature Walks', 'Night Safaris'],
        bestTimeToVisit: {
          months: ['February', 'March', 'August', 'September'],
          climate: 'Relatively drier',
          reason: 'Lower rainfall months'
        },
        idealDuration: { min: 2, max: 4, unit: 'days' },
        estimatedBudget: { min: 30000, max: 80000 },
        accessibility: {
          byAir: true,
          byTrain: false,
          byRoad: true,
          nearestAirport: 'Changi Airport',
          distanceFromMetro: '4100 km from India'
        },
        accommodation: ['Luxury Hotels', 'Mid-range Hotels', 'Budget Hostels'],
        cuisine: ['Chinese', 'Malay', 'Indian', 'International'],
        culturalInfo: {
          language: ['English', 'Mandarin', 'Malay', 'Tamil'],
          religion: ['Multiple Religions'],
          festivals: ['Chinese New Year', 'Deepavali', 'Hari Raya']
        },
        visaRequirement: { visaNeeded: false, visaType: 'Visa exemption for Indians' },
        imageUrl: 'http://localhost:5000/images/destinations/singapore.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.6, reviews: 489 },
        travelTips: ['Use MRT for transport', 'Visit Garden Rhapsody show', 'Explore Sentosa Island', 'Eat at hawker centers'],
        whyVisit: ['Modern Architecture', 'Shopping Malls', 'Quality Food', 'Clean & Safe', 'Easy to Navigate'],
        bestFor: ['Families', 'Business Travelers', 'Shopping Enthusiasts', 'Food Lovers'],
        closestDestinations: ['Malaysia', 'Indonesia'],
        suitableForTemplates: ['family', 'corporate'],
        isActive: true
      },
      {
        name: 'Japan',
        destinationType: 'International',
        country: 'Japan',
        region: 'East Asia',
        description: 'Japan seamlessly blends ancient tradition with cutting-edge modernity. From temples to technology, it\'s a unique experience.',
        highlights: ['Tokyo', 'Kyoto', 'Mount Fuji', 'Fushimi Inari', 'Shibuya Crossing', 'Hiroshima Peace Park'],
        category: 'Cultural',
        popularActivities: ['Temple Visits', 'Bullet Train Rides', 'Tea Ceremonies', 'Anime Tours', 'Skiing', 'Seasonal Events'],
        bestTimeToVisit: {
          months: ['March', 'April', 'October', 'November'],
          climate: 'Mild and pleasant',
          reason: 'Cherry blossoms or autumn foliage'
        },
        idealDuration: { min: 7, max: 14, unit: 'days' },
        estimatedBudget: { min: 60000, max: 150000 },
        accessibility: {
          byAir: true,
          byTrain: false,
          byRoad: false,
          nearestAirport: 'Narita or Haneda Airport',
          distanceFromMetro: '6900 km from India'
        },
        accommodation: ['Traditional Ryokan', 'Modern Hotels', 'Capsule Hotels'],
        cuisine: ['Sushi', 'Ramen', 'Tempura', 'Izakaya'],
        culturalInfo: {
          language: ['Japanese', 'English in cities'],
          religion: ['Shinto', 'Buddhism'],
          festivals: ['Hanami Festival', 'Gion Matsuri']
        },
        visaRequirement: { visaNeeded: true, visaType: 'Temporary Visitor Status' },
        imageUrl: 'http://localhost:5000/images/destinations/japan.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.8, reviews: 567 },
        travelTips: ['Get JR Pass for travel', 'Learn basic Japanese', 'Visit temples in early morning', 'Try seasonal food'],
        whyVisit: ['Ancient Temples', 'Modern Technology', 'Unique Culture', 'Excellent Food', 'Clean & Safe'],
        bestFor: ['Culture Enthusiasts', 'Photography', 'Food Lovers', 'Technology Geeks'],
        closestDestinations: ['South Korea', 'Taiwan'],
        suitableForTemplates: ['cultural', 'family'],
        isActive: true
      },
      {
        name: 'Australia',
        destinationType: 'International',
        country: 'Australia',
        region: 'Oceania',
        description: 'Known for stunning natural landscapes, unique wildlife, and vibrant cities. A must-visit for nature lovers and adventure seekers.',
        highlights: ['Sydney Opera House', 'Great Barrier Reef', 'Uluru', 'Kakadu National Park', 'Gold Coast', 'Tasmania'],
        category: 'Adventure',
        popularActivities: ['Diving', 'Wildlife Spotting', 'Hiking', 'Surfing', 'Opera Tours', 'Aboriginal Culture Tours'],
        bestTimeToVisit: {
          months: ['September', 'October', 'November', 'December', 'January', 'February'],
          climate: 'Spring or summer',
          reason: 'Warmest and longest daylight hours'
        },
        idealDuration: { min: 10, max: 14, unit: 'days' },
        estimatedBudget: { min: 100000, max: 250000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Sydney or Melbourne Airport',
          distanceFromMetro: '12000 km from India'
        },
        accommodation: ['Luxury Hotels', 'Budget Hostels', 'Seaside Resorts'],
        cuisine: ['Steak', 'Seafood', 'Tim Tams', 'Vegemite'],
        culturalInfo: {
          language: ['English'],
          religion: ['Christianity'],
          festivals: ['Australia Day', 'Christmas']
        },
        visaRequirement: { visaNeeded: true, visaType: 'Visitor Visa' },
        imageUrl: 'http://localhost:5000/images/destinations/australia.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.8, reviews: 612 },
        travelTips: ['Rent a car for exploring', 'Book Great Barrier Reef in advance', 'Visit during warm months', 'Try unique wildlife encounters'],
        whyVisit: ['Iconic Landmarks', 'Unique Wildlife', 'Beautiful Beaches', 'Adventure Activities', 'Natural Wonders'],
        bestFor: ['Adventure Seekers', 'Nature Lovers', 'Wildlife Enthusiasts', 'Families'],
        closestDestinations: ['New Zealand', 'Fiji'],
        suitableForTemplates: ['adventure', 'family'],
        isActive: true
      },

      // ===== ADDITIONAL DOMESTIC DESTINATIONS =====
      {
        name: 'Udaipur',
        destinationType: 'Domestic',
        country: 'India',
        region: 'Rajasthan',
        description: 'Udaipur is the City of Lakes famous for its stunning palaces and romantic settings. Known for Lake Palace and romantic boat rides.',
        highlights: ['City Palace', 'Lake Palace', 'Fateh Sagar Lake', 'Pichola Lake', 'Jagmandir Palace', 'Saheliyon Ki Bari'],
        category: 'Heritage',
        popularActivities: ['Palace Tours', 'Boat Rides', 'Lake Cruises', 'Shopping', 'Temple Visits', 'Photography'],
        bestTimeToVisit: {
          months: ['September', 'October', 'November', 'December', 'January', 'February'],
          climate: 'Pleasant and cool',
          reason: 'Perfect for exploring palaces and lakes'
        },
        idealDuration: { min: 2, max: 3, unit: 'days' },
        estimatedBudget: { min: 12000, max: 35000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Maharana Pratap Airport',
          distanceFromMetro: '680 km from Delhi'
        },
        accommodation: ['Heritage Hotels', 'Luxury Palaces', 'Mid-range Hotels'],
        cuisine: ['Rajasthani', 'Gujarati', 'Continental'],
        culturalInfo: {
          language: ['Hindi', 'English'],
          religion: ['Hinduism'],
          festivals: ['Mewar Festival', 'Diwali']
        },
        visaRequirement: { visaNeeded: false },
        imageUrl: 'http://localhost:5000/images/destinations/udaipur.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.7, reviews: 290 },
        travelTips: ['Take sunset boat ride on Pichola Lake', 'Visit City Palace early morning', 'Explore old city markets', 'Stay near lake for best views'],
        whyVisit: ['Romantic Palaces', 'Stunning Lakes', 'Royal Heritage', 'Amazing Sunsets', 'Shopping'],
        bestFor: ['Couples', 'Photographers', 'History Buffs', 'Honeymooners'],
        closestDestinations: ['Jaipur', 'Mount Abu'],
        suitableForTemplates: ['honeymoon', 'family'],
        isActive: true
      },
      {
        name: 'Agra',
        destinationType: 'Domestic',
        country: 'India',
        region: 'Uttar Pradesh',
        description: 'Home to the iconic Taj Mahal, Agra is a historic city that showcases Mughal architecture and rich heritage.',
        highlights: ['Taj Mahal', 'Agra Fort', 'Fatehpur Sikri', 'Mehtab Bagh', 'Itmad-ud-Daulah'],
        category: 'Heritage',
        popularActivities: ['Taj Mahal Visit', 'Fort Tours', 'Sunrise Photography', 'Heritage Walks', 'River Rides'],
        bestTimeToVisit: {
          months: ['October', 'November', 'December', 'January', 'February'],
          climate: 'Cool and clear',
          reason: 'Best visibility for Taj Mahal'
        },
        idealDuration: { min: 1, max: 2, unit: 'days' },
        estimatedBudget: { min: 8000, max: 25000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Amar Singh Airport',
          distanceFromMetro: '206 km from Delhi'
        },
        accommodation: ['Heritage Hotels', 'Luxury Hotels', 'Budget Hotels'],
        cuisine: ['Mughlai', 'North Indian', 'Street Food'],
        culturalInfo: {
          language: ['Hindi', 'English'],
          religion: ['Hinduism', 'Islam'],
          festivals: ['Taj Mahotsav', 'Eid']
        },
        visaRequirement: { visaNeeded: false },
        imageUrl: 'http://localhost:5000/images/destinations/agra.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.8, reviews: 567 },
        travelTips: ['Book Taj Mahal tickets online', 'Visit at sunrise for best light', 'Hire guide for history', 'Try Petha sweet'],
        whyVisit: ['Taj Mahal', 'Mughal Architecture', 'Historical Importance', 'Photography Paradise'],
        bestFor: ['Photographers', 'History Lovers', 'Couples', 'Families'],
        closestDestinations: ['Delhi', 'Mathura'],
        suitableForTemplates: ['family', 'cultural'],
        isActive: true
      },
      {
        name: 'Rishikesh',
        destinationType: 'Domestic',
        country: 'India',
        region: 'Uttarakhand',
        description: 'Rishikesh is a spiritual hub on the banks of the Ganges River. Famous for yoga, adventure, and spiritual retreats.',
        highlights: ['Ganges River', 'Yoga Capital', 'Laxman Jhula', 'Ram Jhula', 'Beatles Ashram', 'Triveni Ghat'],
        category: 'Spiritual',
        popularActivities: ['Yoga Classes', 'River Rafting', 'Spiritual Retreats', 'Temple Visits', 'Meditation', 'Adventure Sports'],
        bestTimeToVisit: {
          months: ['October', 'November', 'December', 'January', 'February'],
          climate: 'Cool and pleasant',
          reason: 'Ideal for outdoor activities'
        },
        idealDuration: { min: 2, max: 4, unit: 'days' },
        estimatedBudget: { min: 10000, max: 30000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Dehradun Airport',
          distanceFromMetro: '230 km from Delhi'
        },
        accommodation: ['Ashrams', 'Yoga Retreats', 'Budget Hotels', 'Boutique Hotels'],
        cuisine: ['Vegetarian', 'Healthy Food', 'North Indian'],
        culturalInfo: {
          language: ['Hindi', 'English'],
          religion: ['Hinduism', 'Buddhism'],
          festivals: ['Maha Shivaratri', 'Diwali']
        },
        visaRequirement: { visaNeeded: false },
        imageUrl: 'http://localhost:5000/images/destinations/rishikesh.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.5, reviews: 345 },
        travelTips: ['Book yoga classes in advance', 'Start with sunrise sessions', 'Visit Beatles Ashram', 'Take sunset walk on ghats'],
        whyVisit: ['Yoga Center', 'Adventure Sports', 'Spiritual Energy', 'Natural Beauty', 'Peaceful Atmosphere'],
        bestFor: ['Spiritual Seekers', 'Yoga Enthusiasts', 'Adventure Lovers', 'Wellness Seeker'],
        closestDestinations: ['Dehradun', 'Haridwar'],
        suitableForTemplates: ['spiritual', 'adventure'],
        isActive: true
      },
      {
        name: 'Shimla',
        destinationType: 'Domestic',
        country: 'India',
        region: 'Himachal Pradesh',
        description: 'Shimla is a picturesque hill station with colonial charm, beautiful scenery, and pleasant weather throughout the year.',
        highlights: ['Ridge', 'Christ Church', 'Jakhoo Temple', 'Kali Bari Temple', 'Viceroy Lodge', 'Chharabra'],
        category: 'Mountain',
        popularActivities: ['Mall Walking', 'Scenic Drives', 'Temple Visits', 'Skiing', 'Horse Riding', 'Photography'],
        bestTimeToVisit: {
          months: ['March', 'April', 'May', 'September', 'October'],
          climate: 'Cool and pleasant',
          reason: 'Best weather and clear views'
        },
        idealDuration: { min: 2, max: 3, unit: 'days' },
        estimatedBudget: { min: 12000, max: 35000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Chail Airport',
          distanceFromMetro: '360 km from Delhi'
        },
        accommodation: ['Colonial Hotels', 'Hill Resorts', 'Budget Hotels'],
        cuisine: ['Himachali', 'Continental', 'North Indian'],
        culturalInfo: {
          language: ['Hindi', 'Pahari'],
          religion: ['Hinduism'],
          festivals: ['Summer Festival', 'Winter Carnival']
        },
        visaRequirement: { visaNeeded: false },
        imageUrl: 'http://localhost:5000/images/destinations/shimla.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.6, reviews: 298 },
        travelTips: ['Walk on the Ridge early morning', 'Try local momos', 'Visit during non-peak season for fewer crowds', 'Take toy train ride'],
        whyVisit: ['Colonial Architecture', 'Mountain Scenery', 'Pleasant Weather', 'Adventure Activities'],
        bestFor: ['Families', 'Couples', 'Photographers', 'Nature Lovers'],
        closestDestinations: ['Manali', 'Kinnaur'],
        suitableForTemplates: ['family', 'honeymoon'],
        isActive: true
      },
      {
        name: 'Mysore',
        destinationType: 'Domestic',
        country: 'India',
        region: 'Karnataka',
        description: 'Mysore is the cultural heart of Karnataka known for its magnificent palace and silk production.',
        highlights: ['Mysore Palace', 'St. Philomena Church', 'Chamundi Hills', 'Brindavan Gardens', 'Jaganmohan Palace'],
        category: 'Heritage',
        popularActivities: ['Palace Tours', 'Temple Visits', 'Shopping for Silk', 'Garden Walks', 'Photography'],
        bestTimeToVisit: {
          months: ['June', 'July', 'August', 'September', 'October'],
          climate: 'Moderate with monsoon',
          reason: 'Green surroundings and cool weather'
        },
        idealDuration: { min: 1, max: 2, unit: 'days' },
        estimatedBudget: { min: 10000, max: 25000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Bangalore Airport',
          distanceFromMetro: '139 km from Bangalore'
        },
        accommodation: ['Palace Hotels', 'Mid-range Hotels', 'Budget Options'],
        cuisine: ['South Indian', 'Kannada Cuisine', 'Continental'],
        culturalInfo: {
          language: ['Kannada', 'English'],
          religion: ['Hinduism'],
          festivals: ['Dussehra', 'Mysore Festival']
        },
        visaRequirement: { visaNeeded: false },
        imageUrl: 'http://localhost:5000/images/destinations/mysore.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.5, reviews: 256 },
        travelTips: ['Visit palace at night when lit up', 'Shop for Mysore silk', 'Hire guide for palace history', 'Try local dosas'],
        whyVisit: ['Grand Palace', 'Cultural Hub', 'Silk Shopping', 'Gardens', 'Heritage Sites'],
        bestFor: ['Culture Enthusiasts', 'Families', 'Photographers', 'Shoppers'],
        closestDestinations: ['Bangalore', 'Madikeri'],
        suitableForTemplates: ['family', 'cultural'],
        isActive: true
      },
      {
        name: 'Kochi',
        destinationType: 'Domestic',
        country: 'India',
        region: 'Kerala',
        description: 'Kochi is a charming coastal city with a rich blend of cultures and stunning backwaters.',
        highlights: ['Chinese Fishing Nets', 'Fort Kochi', 'Jewish Synagogue', 'Paradesi Mosque', 'Dutch Palace', 'Vypin Beach'],
        category: 'Beach',
        popularActivities: ['Backwater Cruises', 'Beach Walks', 'Heritage Exploration', 'Fishing Nets Tour', 'Houseboat Rides'],
        bestTimeToVisit: {
          months: ['September', 'October', 'November', 'December', 'January', 'February'],
          climate: 'Cool and pleasant',
          reason: 'Post-monsoon freshness and calm waters'
        },
        idealDuration: { min: 2, max: 3, unit: 'days' },
        estimatedBudget: { min: 15000, max: 40000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Cochin International Airport',
          distanceFromMetro: '1000 km from Mumbai'
        },
        accommodation: ['Heritage Hotels', 'Beach Resorts', 'Houseboats'],
        cuisine: ['Seafood', 'Kerala Curry', 'Coconut Dishes'],
        culturalInfo: {
          language: ['Malayalam', 'English'],
          religion: ['Hinduism', 'Christianity', 'Islam', 'Judaism'],
          festivals: ['Cochin Carnival', 'Biennale']
        },
        visaRequirement: { visaNeeded: false },
        imageUrl: 'http://localhost:5000/images/destinations/kochi.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.6, reviews: 312 },
        travelTips: ['Watch fishing nets at sunset', 'Take houseboat ride', 'Explore Fort Kochi at night', 'Try local fish curry'],
        whyVisit: ['Unique Fishing Nets', 'Cosmopolitan Culture', 'Backwaters', 'Heritage Sites', 'Beach'],
        bestFor: ['Culture Lovers', 'Photography', 'Couples', 'History Enthusiasts'],
        closestDestinations: ['Alleppey', 'Munnar'],
        suitableForTemplates: ['family', 'honeymoon'],
        isActive: true
      },
      {
        name: 'Guwahati',
        destinationType: 'Domestic',
        country: 'India',
        region: 'Assam',
        description: 'Guwahati is the gateway to Northeast India, known for its temples, tea gardens, and the mighty Brahmaputra River.',
        highlights: ['Kamakhya Temple', 'Brahmaputra River', 'Umananda Temple', 'Kaziranga National Park Nearby', 'Guwahati Refinery'],
        category: 'Religious',
        popularActivities: ['Temple Tours', 'River Cruises', 'Wildlife Tours', 'Tea Garden Visits', 'Photography'],
        bestTimeToVisit: {
          months: ['October', 'November', 'December', 'January', 'February'],
          climate: 'Cool and dry',
          reason: 'Clear weather and good for wildlife viewing'
        },
        idealDuration: { min: 2, max: 3, unit: 'days' },
        estimatedBudget: { min: 12000, max: 30000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Indira Gandhi International Airport',
          distanceFromMetro: '2500 km from Delhi'
        },
        accommodation: ['Hotels', 'Guest Houses', 'Tea Lodges'],
        cuisine: ['Assamese', 'Bengali', 'North Indian'],
        culturalInfo: {
          language: ['Assamese', 'English'],
          religion: ['Hinduism', 'Buddhism', 'Islam'],
          festivals: ['Diwali', 'Bihu']
        },
        visaRequirement: { visaNeeded: false },
        imageUrl: 'http://localhost:5000/images/destinations/guwahati.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.4, reviews: 187 },
        travelTips: ['Visit Kaziranga for rhino safari', 'Take Brahmaputra river cruise', 'Try Assamese tea', 'Visit temples at dawn'],
        whyVisit: ['Sacred Temples', 'Wildlife', 'River Cruises', 'Tea Gardens', 'Cultural Experience'],
        bestFor: ['Wildlife Lovers', 'Spiritual Seekers', 'Nature Enthusiasts'],
        closestDestinations: ['Kaziranga', 'Shillong'],
        suitableForTemplates: ['adventure', 'spiritual'],
        isActive: true
      },
      {
        name: 'Ooty',
        destinationType: 'Domestic',
        country: 'India',
        region: 'Tamil Nadu',
        description: 'Ooty is a charming hill station known for its lush gardens, tea plantations, and cool climate.',
        highlights: ['Botanical Garden', 'Doddabetta Peak', 'Coonoor', 'Toy Train', 'Nilgiri Mountains', 'Tea Gardens'],
        category: 'Mountain',
        popularActivities: ['Garden Walks', 'Toy Train Ride', 'Tea Plantation Tours', 'Photography', 'Trekking'],
        bestTimeToVisit: {
          months: ['April', 'May', 'June', 'September', 'October'],
          climate: 'Cool and pleasant',
          reason: 'Best time for outdoor activities'
        },
        idealDuration: { min: 2, max: 3, unit: 'days' },
        estimatedBudget: { min: 12000, max: 30000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Coimbatore Airport',
          distanceFromMetro: '90 km from Coimbatore'
        },
        accommodation: ['Hill Resorts', 'Tea Lodges', 'Budget Hotels'],
        cuisine: ['South Indian', 'Tamil Cuisine', 'Continental'],
        culturalInfo: {
          language: ['Tamil', 'English'],
          religion: ['Hinduism'],
          festivals: ['Pongal', 'Tamil New Year']
        },
        visaRequirement: { visaNeeded: false },
        imageUrl: 'http://localhost:5000/images/destinations/ooty.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.5, reviews: 278 },
        travelTips: ['Take toy train ride early morning', 'Visit botanical garden at sunset', 'Try local tea', 'Hike to Doddabetta'],
        whyVisit: ['Mountain Scenery', 'Tea Gardens', 'Toy Train', 'Cool Climate', 'Botanical Beauty'],
        bestFor: ['Families', 'Couples', 'Nature Lovers', 'Photographers'],
        closestDestinations: ['Coonoor', 'Coimbatore'],
        suitableForTemplates: ['family', 'honeymoon'],
        isActive: true
      },
      {
        name: 'Kashmir',
        destinationType: 'Domestic',
        country: 'India',
        region: 'Jammu & Kashmir',
        description: 'Kashmir is the crown jewel of India with stunning alpine lakes, snow-covered mountains, and lush meadows.',
        highlights: ['Dal Lake', 'Gulmarg', 'Pahalgam', 'Sonmarg', 'Srinagar City', 'Wular Lake'],
        category: 'Mountain',
        popularActivities: ['Houseboat Stays', 'Skiing', 'Trekking', 'Photography', 'Adventure Sports'],
        bestTimeToVisit: {
          months: ['April', 'May', 'September', 'October'],
          climate: 'Cool and pleasant',
          reason: 'Best weather for outdoor activities'
        },
        idealDuration: { min: 4, max: 6, unit: 'days' },
        estimatedBudget: { min: 25000, max: 60000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Srinagar International Airport',
          distanceFromMetro: '880 km from Delhi'
        },
        accommodation: ['Houseboats', 'Mountain Resorts', 'Hotels'],
        cuisine: ['Kashmiri', 'Wazwan', 'North Indian'],
        culturalInfo: {
          language: ['Kashmiri', 'Urdu', 'English'],
          religion: ['Islam', 'Hinduism'],
          festivals: ['Eid', 'Baisakhi']
        },
        visaRequirement: { visaNeeded: false },
        imageUrl: 'http://localhost:5000/images/destinations/kashmir.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.8, reviews: 445 },
        travelTips: ['Stay in houseboat on Dal Lake', 'Visit Gulmarg for snow', 'Trek to Aru Valley', 'Try Wazwan cuisine'],
        whyVisit: ['Alpine Lakes', 'Mountain Beauty', 'Adventure Sports', 'Unique Culture', 'Photography Heaven'],
        bestFor: ['Adventure Seekers', 'Photographers', 'Couples', 'Trekkers'],
        closestDestinations: ['Ladakh', 'Jammu'],
        suitableForTemplates: ['adventure', 'honeymoon'],
        isActive: true
      },

      // ===== ADDITIONAL INTERNATIONAL DESTINATIONS =====
      {
        name: 'Sri Lanka',
        destinationType: 'International',
        country: 'Sri Lanka',
        region: 'South Asia',
        description: 'Sri Lanka is a tropical island known for its tea plantations, ancient temples, and pristine beaches.',
        highlights: ['Sigiriya Rock', 'Temple of the Tooth', 'Tea Gardens', 'Mirissa Beach', 'Galle Fort'],
        category: 'Beach',
        popularActivities: ['Temple Tours', 'Tea Plantation Visits', 'Beach Relaxation', 'Trekking', 'Wildlife Safari'],
        bestTimeToVisit: {
          months: ['December', 'January', 'February', 'March', 'April'],
          climate: 'Dry and sunny',
          reason: 'Best weather for sightseeing'
        },
        idealDuration: { min: 5, max: 7, unit: 'days' },
        estimatedBudget: { min: 30000, max: 80000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: false,
          nearestAirport: 'Bandaranaike International Airport',
          distanceFromMetro: '2000 km from India'
        },
        accommodation: ['Beach Resorts', 'Tea Lodges', 'Guest Houses'],
        cuisine: ['Sri Lankan Curry', 'Seafood', 'Rice dishes'],
        culturalInfo: {
          language: ['Sinhala', 'Tamil', 'English'],
          religion: ['Buddhism', 'Hinduism', 'Islam'],
          festivals: ['Vesak', 'Thai Pongal']
        },
        visaRequirement: { visaNeeded: true, visaType: 'Visa on Arrival (ETA)' },
        imageUrl: 'http://localhost:5000/images/destinations/sri-lanka.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.7, reviews: 387 },
        travelTips: ['Get ETA online before travel', 'Visit Sigiriya early morning', 'Train journey is scenic', 'Try Ceylon tea'],
        whyVisit: ['Ancient Temples', 'Tea Plantations', 'Beautiful Beaches', 'Wildlife', 'Budget-friendly'],
        bestFor: ['Culture Enthusiasts', 'Tea Lovers', 'Beach Seekers', 'Budget Travelers'],
        closestDestinations: ['Maldives', 'India'],
        suitableForTemplates: ['family', 'budget-backpacker'],
        isActive: true
      },
      {
        name: 'Indonesia (Bali)',
        destinationType: 'International',
        country: 'Indonesia',
        region: 'Southeast Asia',
        description: 'Bali is a tropical paradise known for its beaches, temples, rice paddies, and vibrant culture.',
        highlights: ['Tanah Lot', 'Ubud', 'Tegallalang Rice Terraces', 'Kuta Beach', 'Seminyak', 'Sacred Monkey Forest'],
        category: 'Beach',
        popularActivities: ['Beach Relaxation', 'Temple Tours', 'Rice Terrace Walks', 'Surfing', 'Yoga Retreats', 'Spa'],
        bestTimeToVisit: {
          months: ['April', 'May', 'June', 'August', 'September'],
          climate: 'Dry season',
          reason: 'Best weather and fewer tourists'
        },
        idealDuration: { min: 5, max: 7, unit: 'days' },
        estimatedBudget: { min: 35000, max: 90000 },
        accessibility: {
          byAir: true,
          byTrain: false,
          byRoad: false,
          nearestAirport: 'Ngurah Rai Airport',
          distanceFromMetro: '5000 km from India'
        },
        accommodation: ['Beachfront Resorts', 'Villas', 'Budget Bungalows'],
        cuisine: ['Indonesian', 'Balinese', 'International'],
        culturalInfo: {
          language: ['Indonesian', 'English'],
          religion: ['Hinduism', 'Islam'],
          festivals: ['Nyepi', 'Odalan']
        },
        visaRequirement: { visaNeeded: false, visaType: 'Visa on Arrival' },
        imageUrl: 'http://localhost:5000/images/destinations/indonesia--bali-.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.6, reviews: 512 },
        travelTips: ['Rent scooter for exploring', 'Visit temples at sunrise', 'Try spa treatments', 'Learn surfing at Kuta'],
        whyVisit: ['Beautiful Beaches', 'Ancient Temples', 'Rice Paddies', 'Spa Culture', 'Budget-friendly'],
        bestFor: ['Beach Lovers', 'Backpackers', 'Couples', 'Yoga Enthusiasts'],
        closestDestinations: ['Java', 'Lombok'],
        suitableForTemplates: ['honeymoon', 'budget-backpacker'],
        isActive: true
      },
      {
        name: 'Vietnam',
        destinationType: 'International',
        country: 'Vietnam',
        region: 'Southeast Asia',
        description: 'Vietnam is known for its stunning Ha Long Bay, historic temples, vibrant street food culture, and lush landscapes.',
        highlights: ['Ha Long Bay', 'Ho Chi Minh City', 'Hanoi', 'Hoi An', 'Mekong Delta', 'Sapa Mountains'],
        category: 'Beach',
        popularActivities: ['Ha Long Bay Cruise', 'Street Food Tours', 'Temple Visits', 'Hiking', 'Photography'],
        bestTimeToVisit: {
          months: ['October', 'November', 'December', 'January', 'February'],
          climate: 'Cool and dry',
          reason: 'Best weather for travel'
        },
        idealDuration: { min: 7, max: 10, unit: 'days' },
        estimatedBudget: { min: 30000, max: 75000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Tan Son Nhat Airport',
          distanceFromMetro: '4500 km from India'
        },
        accommodation: ['Hotels', 'Backpacker Hostels', 'Cruises'],
        cuisine: ['Vietnamese', 'Pho', 'Fresh Spring Rolls'],
        culturalInfo: {
          language: ['Vietnamese', 'English'],
          religion: ['Buddhism', 'Taoism'],
          festivals: ['Lunar New Year', 'Mid-Autumn Festival']
        },
        visaRequirement: { visaNeeded: true, visaType: 'E-Visa' },
        imageUrl: 'http://localhost:5000/images/destinations/vietnam.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.6, reviews: 456 },
        travelTips: ['Get E-Visa online', 'Try street food at night markets', 'Book Ha Long Bay in advance', 'Hire local guides'],
        whyVisit: ['Ha Long Bay', 'Street Food', 'History', 'Mountain Scenery', 'Budget-friendly'],
        bestFor: ['Backpackers', 'Food Lovers', 'History Enthusiasts', 'Photographers'],
        closestDestinations: ['Cambodia', 'Laos'],
        suitableForTemplates: ['budget-backpacker', 'adventure'],
        isActive: true
      },
      {
        name: 'Malaysia',
        destinationType: 'International',
        country: 'Malaysia',
        region: 'Southeast Asia',
        description: 'Malaysia is a perfect blend of modern cities, natural beauty, and diverse cultures. Known for Petronas Towers and nature.',
        highlights: ['Petronas Twin Towers', 'Kuala Lumpur', 'Penang', 'Langkawi Island', 'Petronas Forest Reserve'],
        category: 'City',
        popularActivities: ['City Tours', 'Shopping', 'Island Exploration', 'Nature Walks', 'Cultural Tours'],
        bestTimeToVisit: {
          months: ['December', 'January', 'February'],
          climate: 'Dry season',
          reason: 'Best weather for travel'
        },
        idealDuration: { min: 4, max: 6, unit: 'days' },
        estimatedBudget: { min: 30000, max: 75000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Kuala Lumpur International Airport',
          distanceFromMetro: '4500 km from India'
        },
        accommodation: ['Luxury Hotels', 'Mid-range Hotels', 'Budget Options'],
        cuisine: ['Malaysian', 'Chinese', 'Indian', 'Seafood'],
        culturalInfo: {
          language: ['Malay', 'English'],
          religion: ['Islam', 'Buddhism', 'Hinduism'],
          festivals: ['Eid', 'Chinese New Year', 'Deepavali']
        },
        visaRequirement: { visaNeeded: false, visaType: 'Tourist Visa Exemption' },
        imageUrl: 'http://localhost:5000/images/destinations/malaysia.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.5, reviews: 398 },
        travelTips: ['Visit Petronas Towers at night', 'Explore Penang street food', 'Island hop in Langkawi', 'Use public transport'],
        whyVisit: ['Modern Architecture', 'Natural Beauty', 'Multicultural', 'Good Food', 'Safe & Clean'],
        bestFor: ['Families', 'Couples', 'Food Lovers', 'City Explorers'],
        closestDestinations: ['Singapore', 'Thailand'],
        suitableForTemplates: ['family', 'corporate'],
        isActive: true
      },
      {
        name: 'Nepal',
        destinationType: 'International',
        country: 'Nepal',
        region: 'South Asia',
        description: 'Nepal is a mountainous country known for Mount Everest, adventure activities, and spiritual temples.',
        highlights: ['Mount Everest', 'Kathmandu Valley', 'Pashupatinath Temple', 'Boudhanath Stupa', 'Pokhara Lake'],
        category: 'Adventure',
        popularActivities: ['Trekking', 'Mountain Climbing', 'Temple Visits', 'Paragliding', 'Rafting'],
        bestTimeToVisit: {
          months: ['October', 'November', 'December', 'March', 'April'],
          climate: 'Clear and cool',
          reason: 'Best visibility and weather'
        },
        idealDuration: { min: 5, max: 10, unit: 'days' },
        estimatedBudget: { min: 25000, max: 70000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Tribhuvan International Airport',
          distanceFromMetro: '2500 km from India'
        },
        accommodation: ['Tea Houses on Trek', 'Hotels', 'Lodges'],
        cuisine: ['Nepali Cuisine', 'Dal Bhat', 'Momos'],
        culturalInfo: {
          language: ['Nepali', 'English'],
          religion: ['Hinduism', 'Buddhism'],
          festivals: ['Dashain', 'Tihar']
        },
        visaRequirement: { visaNeeded: true, visaType: '15-day Free Visa' },
        imageUrl: 'http://localhost:5000/images/destinations/nepal.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.7, reviews: 534 },
        travelTips: ['Book Everest trek with guide', 'Visit temples early morning', 'Try paragliding in Pokhara', 'Acclimatize properly'],
        whyVisit: ['Mount Everest', 'Adventure Trekking', 'Spiritual Temples', 'Mountain Views', 'Budget-friendly'],
        bestFor: ['Adventure Seekers', 'Trekkers', 'Spiritual Seekers', 'Mountaineers'],
        closestDestinations: ['India', 'Tibet'],
        suitableForTemplates: ['adventure', 'spiritual'],
        isActive: true
      },
      {
        name: 'Bhutan',
        destinationType: 'International',
        country: 'Bhutan',
        region: 'South Asia',
        description: 'Bhutan is a mystical mountain kingdom known for its monasteries, pristine nature, and low tourism.',
        highlights: ['Tiger\'s Nest Monastery', 'Punakha Dzong', 'Paro Valley', 'Bhutan National Park', 'Jigme Dorji National Park'],
        category: 'Mountain',
        popularActivities: ['Trekking', 'Temple Visits', 'Festival Visiting', 'Photography', 'Spiritual Retreats'],
        bestTimeToVisit: {
          months: ['September', 'October', 'November', 'April', 'May'],
          climate: 'Clear and pleasant',
          reason: 'Best weather and visibility'
        },
        idealDuration: { min: 5, max: 7, unit: 'days' },
        estimatedBudget: { min: 90000, max: 200000 },
        accessibility: {
          byAir: true,
          byTrain: false,
          byRoad: true,
          nearestAirport: 'Paro International Airport',
          distanceFromMetro: '2800 km from India'
        },
        accommodation: ['Luxury Hotels', 'Traditional Hotels', 'Monasteries'],
        cuisine: ['Bhutanese', 'Spicy Dishes', 'Rice dishes'],
        culturalInfo: {
          language: ['Dzongkha', 'English'],
          religion: ['Buddhism'],
          festivals: ['Thimphu Tshechu', 'Paro Tshechu']
        },
        visaRequirement: { visaNeeded: true, visaType: 'Bhutan Visa Required' },
        imageUrl: 'http://localhost:5000/images/destinations/bhutan.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.9, reviews: 287 },
        travelTips: ['Book through licensed tour operator', 'Visit monasteries with respect', 'Trek to Tiger\'s Nest', 'Attend local festival'],
        whyVisit: ['Mystical Monasteries', 'Untouched Nature', 'Low Tourism', 'Spiritual Energy', 'Unique Culture'],
        bestFor: ['Spiritual Seekers', 'Trekkers', 'Photographers', 'Nature Lovers'],
        closestDestinations: ['Tibet', 'Nepal'],
        suitableForTemplates: ['spiritual', 'adventure'],
        isActive: true
      },
      {
        name: 'UAE (Dubai)',
        destinationType: 'International',
        country: 'United Arab Emirates',
        region: 'Middle East',
        description: 'Dubai is a modern metropolis known for its iconic skyscrapers, luxury shopping, and desert adventures.',
        highlights: ['Burj Khalifa', 'Burj Al Arab', 'Palm Jumeirah', 'Desert Safari', 'Dubai Mall', 'Gold Souk'],
        category: 'City',
        popularActivities: ['Shopping', 'Desert Safari', 'Skyscraper Tours', 'Beach Relaxation', 'Food Tours'],
        bestTimeToVisit: {
          months: ['October', 'November', 'December', 'January', 'February'],
          climate: 'Cool and pleasant',
          reason: 'Comfortable weather'
        },
        idealDuration: { min: 3, max: 5, unit: 'days' },
        estimatedBudget: { min: 50000, max: 120000 },
        accessibility: {
          byAir: true,
          byTrain: false,
          byRoad: true,
          nearestAirport: 'Dubai International Airport',
          distanceFromMetro: '3200 km from India'
        },
        accommodation: ['Luxury Hotels', 'Mid-range Resorts', 'Budget Hotels'],
        cuisine: ['Middle Eastern', 'International', 'Indian'],
        culturalInfo: {
          language: ['Arabic', 'English'],
          religion: ['Islam'],
          festivals: ['Eid', 'Dubai Shopping Festival']
        },
        visaRequirement: { visaNeeded: false, visaType: 'Visa on Arrival' },
        imageUrl: 'http://localhost:5000/images/destinations/uae--dubai-.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.5, reviews: 623 },
        travelTips: ['Go on desert safari at sunset', 'Visit Burj Khalifa at night', 'Shop during festival', 'Try gold souk'],
        whyVisit: ['Modern Architecture', 'Luxury Shopping', 'Desert Adventure', 'Beaches', 'World-class Facilities'],
        bestFor: ['Luxury Seekers', 'Shoppers', 'Adventure Lovers', 'Families'],
        closestDestinations: ['Abu Dhabi', 'Oman'],
        suitableForTemplates: ['corporate', 'family'],
        isActive: true
      },
      {
        name: 'Turkey',
        destinationType: 'International',
        country: 'Turkey',
        region: 'Europe/Asia',
        description: 'Turkey is a fascinating blend of East and West with stunning historical sites and natural beauty.',
        highlights: ['Istanbul', 'Cappadocia', 'Pamukkale', 'Aegean Coast', 'Blue Mosque', 'Hagia Sophia'],
        category: 'Cultural',
        popularActivities: ['Hot Air Balloon Rides', 'Historical Tours', 'Beach Relaxation', 'Cooking Classes', 'Shopping'],
        bestTimeToVisit: {
          months: ['April', 'May', 'September', 'October'],
          climate: 'Mild and pleasant',
          reason: 'Perfect weather for sightseeing'
        },
        idealDuration: { min: 7, max: 10, unit: 'days' },
        estimatedBudget: { min: 50000, max: 120000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: false,
          nearestAirport: 'Istanbul Airport',
          distanceFromMetro: '6500 km from India'
        },
        accommodation: ['Luxury Hotels', 'Boutique Hotels', 'Guest Houses'],
        cuisine: ['Turkish Cuisine', 'Kebabs', 'Meze'],
        culturalInfo: {
          language: ['Turkish', 'English'],
          religion: ['Islam'],
          festivals: ['Ramadan', 'Sugar Festival']
        },
        visaRequirement: { visaNeeded: false, visaType: 'Visa Exemption / E-Visa' },
        imageUrl: 'http://localhost:5000/images/destinations/turkey.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.6, reviews: 478 },
        travelTips: ['Fly over Cappadocia in hot air balloon', 'Explore Istanbul bazaar', 'Visit Pamukkale cotton castle', 'Take Turkish bath'],
        whyVisit: ['Unique History', 'Hot Air Balloons', 'Natural Beauty', 'Rich Culture', 'World Heritage Sites'],
        bestFor: ['History Buffs', 'Adventure Seekers', 'Photographers', 'Couples'],
        closestDestinations: ['Greece', 'Bulgaria'],
        suitableForTemplates: ['cultural', 'honeymoon'],
        isActive: true
      },
      {
        name: 'Spain',
        destinationType: 'International',
        country: 'Spain',
        region: 'Europe',
        description: 'Spain is known for its vibrant culture, stunning architecture, delicious food, and beautiful beaches.',
        highlights: ['Sagrada Familia', 'Alhambra', 'Flamenco', 'Barcelona Beach', 'Madrid', 'Sunny Coast'],
        category: 'Cultural',
        popularActivities: ['Museum Tours', 'Flamenco Shows', 'Beach Relaxation', 'Wine Tasting', 'Food Tours'],
        bestTimeToVisit: {
          months: ['April', 'May', 'September', 'October'],
          climate: 'Mild and sunny',
          reason: 'Perfect weather and fewer crowds'
        },
        idealDuration: { min: 7, max: 10, unit: 'days' },
        estimatedBudget: { min: 60000, max: 150000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Barcelona Airport',
          distanceFromMetro: '8500 km from India'
        },
        accommodation: ['Luxury Hotels', 'Hostels', 'Airbnbs'],
        cuisine: ['Spanish Cuisine', 'Paella', 'Tapas'],
        culturalInfo: {
          language: ['Spanish', 'English'],
          religion: ['Christianity'],
          festivals: ['San Fermin', 'La Tomatina']
        },
        visaRequirement: { visaNeeded: true, visaType: 'Schengen Visa' },
        imageUrl: 'http://localhost:5000/images/destinations/spain.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.7, reviews: 567 },
        travelTips: ['Watch flamenco in Granada', 'Visit Sagrada Familia early', 'Beach life in Barcelona', 'Try paella and tapas'],
        whyVisit: ['Stunning Architecture', 'World Heritage Sites', 'Beaches', 'Food & Wine', 'Art & Culture'],
        bestFor: ['Culture Enthusiasts', 'Food Lovers', 'Art Lovers', 'Beach Seekers'],
        closestDestinations: ['Portugal', 'France'],
        suitableForTemplates: ['cultural', 'honeymoon'],
        isActive: true
      },
      {
        name: 'Switzerland',
        destinationType: 'International',
        country: 'Switzerland',
        region: 'Europe',
        description: 'Switzerland is known for its majestic Alps, charming towns, and pristine lakes.',
        highlights: ['Matterhorn', 'Jungfrau', 'Lake Geneva', 'Interlaken', 'Lucerne', 'Swiss Chalets'],
        category: 'Mountain',
        popularActivities: ['Mountain Hiking', 'Alpine Skiing', 'Train Rides', 'Swimming', 'Photography'],
        bestTimeToVisit: {
          months: ['June', 'July', 'August', 'September'],
          climate: 'Sunny and warm',
          reason: 'Best for hiking and mountain activities'
        },
        idealDuration: { min: 7, max: 10, unit: 'days' },
        estimatedBudget: { min: 80000, max: 180000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: true,
          nearestAirport: 'Zurich Airport',
          distanceFromMetro: '8800 km from India'
        },
        accommodation: ['Alpine Hotels', 'Luxury Resorts', 'Mountain Lodges'],
        cuisine: ['Swiss Cuisine', 'Fondue', 'Chocolate'],
        culturalInfo: {
          language: ['German', 'French', 'English'],
          religion: ['Christianity'],
          festivals: ['Swiss National Day', 'Alp Festival']
        },
        visaRequirement: { visaNeeded: true, visaType: 'Schengen Visa' },
        imageUrl: 'http://localhost:5000/images/destinations/switzerland.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.8, reviews: 445 },
        travelTips: ['Take Jungfrau railway', 'Hike Matterhorn', 'Visit chocolate factory', 'Take scenic train rides'],
        whyVisit: ['Alpine Mountains', 'Mountain Trains', 'Pristine Lakes', 'Chocolate', 'Adventure Activities'],
        bestFor: ['Adventure Seekers', 'Photographers', 'Nature Lovers', 'Couples'],
        closestDestinations: ['Austria', 'France'],
        suitableForTemplates: ['adventure', 'honeymoon'],
        isActive: true
      },
      {
        name: 'Egypt',
        destinationType: 'International',
        country: 'Egypt',
        region: 'Africa/Middle East',
        description: 'Egypt is home to ancient wonders including the Pyramids of Giza, temples, and the Nile River.',
        highlights: ['Pyramids of Giza', 'Great Sphinx', 'Egyptian Museum', 'Nile Cruises', 'Valley of Kings'],
        category: 'Heritage',
        popularActivities: ['Pyramid Tours', 'Nile Cruises', 'Museum Visits', 'Desert Safari', 'Temple Exploration'],
        bestTimeToVisit: {
          months: ['October', 'November', 'December', 'January', 'February'],
          climate: 'Cool and dry',
          reason: 'Best weather for sightseeing'
        },
        idealDuration: { min: 5, max: 10, unit: 'days' },
        estimatedBudget: { min: 40000, max: 100000 },
        accessibility: {
          byAir: true,
          byTrain: true,
          byRoad: false,
          nearestAirport: 'Cairo International Airport',
          distanceFromMetro: '5500 km from India'
        },
        accommodation: ['Nile Cruise', 'Luxury Hotels', 'Budget Hotels'],
        cuisine: ['Egyptian Cuisine', 'Falafel', 'Hummus'],
        culturalInfo: {
          language: ['Arabic', 'English'],
          religion: ['Islam', 'Christianity'],
          festivals: ['Coptic Christmas', 'Islamic holidays']
        },
        visaRequirement: { visaNeeded: true, visaType: 'Tourist Visa' },
        imageUrl: 'http://localhost:5000/images/destinations/egypt.jpg',
        images: ['http://localhost:5000/'],
        rating: { average: 4.6, reviews: 512 },
        travelTips: ['Book pyramid tour early morning', 'Take Nile cruise at sunset', 'Hire local guide', 'Visit museum twice'],
        whyVisit: ['Pyramids', 'Ancient History', 'Nile River', 'Sphinx', 'World Wonders'],
        bestFor: ['History Lovers', 'Photographers', 'Families', 'Truth Seekers'],
        closestDestinations: ['Tunisia', 'Sudan'],
        suitableForTemplates: ['family', 'cultural'],
        isActive: true
      }
    ];

    const createdDestinations = await Destination.insertMany(destinations);
    console.log(`✅ Created ${createdDestinations.length} destinations (Domestic: 15+, International: 10+)`);

    console.log('\n✨ Database seeding completed successfully!');
    console.log(`\nSummary:`);
    console.log(`- Trip Templates: ${createdTemplates.length}`);
    console.log(`- Tour Guides: ${createdGuides.length}`);
    console.log(`- Destinations: ${createdDestinations.length}`);
    console.log(`- Visa Assistance: ${createdVisas.length}`);
    console.log('\n📝 Sample data is now ready for testing.');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error during database seeding:', error);
    process.exit(1);
  } finally {
    // Close MongoDB connection
    await mongoose.connection.close();
  }
};

// Run seeding
seedDatabase();
