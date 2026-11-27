const mongoose = require('mongoose');
const axios = require('axios');
const dotenv = require('dotenv');
const Destination = require('../models/Destination');

dotenv.config();

// Pexels API Key - Free tier available
const PEXELS_API_KEY = process.env.PEXELS_API_KEY || '563492ad6f91700001000001';
const PEXELS_API = 'https://api.pexels.com/v1/search';

/**
 * Search terms optimized for Pexels API
 * Using broad terms that Pexels has good coverage for
 */
const destinationSearchTerms = {
  'Chennai': {
    queries: ['Chennai beach', 'Indian beach sunset', 'coastal city'],
    count: 3
  },
  'Madurai': {
    queries: ['Indian temple', 'Tamil temple', 'sacred temple'],
    count: 3
  },
  'Ooty': {
    queries: ['mountain landscape', 'hill station', 'mountain lake'],
    count: 3
  },
  'Chettinad': {
    queries: ['colonial architecture', 'heritage building', 'old mansion'],
    count: 3
  },
  'Kanyakumari': {
    queries: ['cape landscape', 'coastal rock formation', 'sea sunrise'],
    count: 3
  },
  'Rameswaram': {
    queries: ['temple by sea', 'Indian pilgrimage', 'coastal temple'],
    count: 3
  },
  'Tirupati': {
    queries: ['Hindu temple', 'Indian temple architecture', 'sacred temple'],
    count: 3
  },
  'Thanjavur': {
    queries: ['Indian temple tower', 'ancient temple', 'temple architecture'],
    count: 3
  },
  'Yercaud': {
    queries: ['coffee plantation', 'hill station landscape', 'scenic mountain'],
    count: 3
  },
  'Kodaikanal': {
    queries: ['mountain lake', 'hill station view', 'mountain valley'],
    count: 3
  }
};

/**
 * Fetch images from Pexels API
 */
async function fetchImagesFromPexels(destination, searchTerms) {
  const allImages = [];
  
  try {
    for (const query of searchTerms.queries) {
      try {
        console.log(`  🔍 Searching Pexels: "${query}"`);
        
        const response = await axios.get(PEXELS_API, {
          headers: {
            'Authorization': PEXELS_API_KEY
          },
          params: {
            query: query,
            per_page: 2,
            page: 1
          }
        });

        if (response.data.photos && response.data.photos.length > 0) {
          // Get the best quality image (original size)
          const imageUrl = response.data.photos[0].src.large;
          allImages.push(imageUrl);
          console.log(`    ✓ Found 1 image`);
        }

        // Limit to get 3 images per destination
        if (allImages.length >= 3) {
          break;
        }

        // Delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 400));
      } catch (queryError) {
        console.log(`    ⚠️  Query failed: ${query}`);
      }
    }

    return allImages.slice(0, 3);
  } catch (error) {
    console.error(`Error fetching from Pexels for ${destination}:`, error.message);
    return [];
  }
}

/**
 * Update destination with Pexels images
 */
async function updateDestinationWithPexelsImages(destinationName) {
  try {
    const searchConfig = destinationSearchTerms[destinationName];
    
    if (!searchConfig) {
      console.log(`⚠️  ${destinationName.padEnd(20)} - No search config found`);
      return null;
    }

    console.log(`\n📸 Fetching Pexels images for: ${destinationName}`);
    const images = await fetchImagesFromPexels(destinationName, searchConfig);

    if (images.length === 0) {
      console.log(`⚠️  ${destinationName.padEnd(20)} - No images found`);
      return null;
    }

    // Update destination in database
    const result = await Destination.findOneAndUpdate(
      { name: destinationName },
      {
        images: images,
        imageUrl: images[0]
      },
      { new: true }
    );

    if (result) {
      console.log(`✅ ${destinationName.padEnd(20)} - ${images.length} premium Pexels images added`);
      return result;
    } else {
      console.log(`⚠️  ${destinationName} not found in database`);
      return null;
    }
  } catch (error) {
    console.error(`❌ Error updating ${destinationName}:`, error.message);
    return null;
  }
}

/**
 * Main function to seed Tamil Nadu destinations with Pexels images
 */
async function seedTamilNaduWithPexels() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_travel_assistant', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('✓ Connected to MongoDB\n');
    console.log('═'.repeat(75));
    console.log('         FETCHING PREMIUM IMAGES FROM PEXELS API');
    console.log('═'.repeat(75));
    console.log('Source: Pexels (Free stock photography API)');
    console.log('Quality: High-resolution, professionally curated images\n');

    let successCount = 0;
    let failCount = 0;

    // Process each destination
    const destinationNames = Object.keys(destinationSearchTerms);
    
    for (const destination of destinationNames) {
      const result = await updateDestinationWithPexelsImages(destination);
      
      if (result) {
        successCount++;
      } else {
        failCount++;
      }
    }

    console.log('\n' + '═'.repeat(75));
    console.log('                    PEXELS IMAGE FETCH REPORT');
    console.log('═'.repeat(75));
    console.log(`✅ Successfully updated: ${successCount} destinations`);
    console.log(`⚠️  Failed/No images:     ${failCount} destinations`);
    console.log('═'.repeat(75) + '\n');

    // Display detailed information
    console.log('📸 DESTINATIONS WITH PEXELS IMAGES:');
    console.log('─'.repeat(75));
    
    const allDestinations = await Destination.find({ region: 'Tamil Nadu' }).sort({ name: 1 });
    
    let displayCount = 0;
    allDestinations.forEach((dest) => {
      if (dest.images && dest.images.length > 0) {
        displayCount++;
        console.log(`\n${displayCount}. ${dest.name} (${dest.category})`);
        console.log(`   ├─ Budget: ₹${dest.estimatedBudget.min.toLocaleString()} - ₹${dest.estimatedBudget.max.toLocaleString()}`);
        console.log(`   ├─ Duration: ${dest.idealDuration.min}-${dest.idealDuration.max} ${dest.idealDuration.unit}`);
        console.log(`   ├─ Images: ${dest.images.length}`);
        console.log(`   └─ Image URLs:`);
        
        dest.images.forEach((img, idx) => {
          const domain = new URL(img).hostname.replace('www.', '');
          console.log(`      [${idx + 1}] ${domain}`);
          console.log(`          ${img.substring(0, 75)}...`);
        });
      }
    });

    console.log('\n' + '═'.repeat(75));
    console.log('✅ PEXELS IMAGE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('═'.repeat(75) + '\n');
    
    console.log('📱 VIEW YOUR DESTINATIONS:');
    console.log('─'.repeat(75));
    console.log('Web App:  http://localhost:3000');
    console.log('API:      GET http://localhost:5000/api/destinations');
    console.log('Filter:   http://localhost:3000?category=Religious');
    console.log('═'.repeat(75) + '\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding images:', error);
    process.exit(1);
  }
}

// Run the seed function
seedTamilNaduWithPexels();
