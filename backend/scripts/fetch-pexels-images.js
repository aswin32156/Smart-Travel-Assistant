const mongoose = require('mongoose');
const axios = require('axios');
const dotenv = require('dotenv');
const Destination = require('../models/Destination');

dotenv.config();

// Pexels API Key (free tier available)
const PEXELS_API_KEY = process.env.PEXELS_API_KEY || '563492ad6f91700001000001';

/**
 * Search terms optimized for Pexels API
 */
const destinationSearchTerms = {
  'Chennai': 'Chennai India beach',
  'Madurai': 'Madurai temple architecture',
  'Ooty': 'Ooty hill station mountains',
  'Chettinad': 'Tamil Nadu colonial heritage',
  'Kanyakumari': 'Kanyakumari cape sunset',
  'Rameswaram': 'Rameswaram temple India',
  'Tirupati': 'temple gopuram architecture',
  'Thanjavur': 'Thanjavur heritage temple',
  'Yercaud': 'Yercaud hill station lake',
  'Kodaikanal': 'Kodaikanal lake mountain'
};

/**
 * Fetch high-quality images from Pexels API
 */
async function fetchImagesFromPexels(searchTerm) {
  try {
    console.log(`  🔍 Searching Pexels for: "${searchTerm}"`);
    
    const response = await axios.get('https://api.pexels.com/v1/search', {
      headers: {
        'Authorization': PEXELS_API_KEY
      },
      params: {
        query: searchTerm,
        per_page: 5,
        page: 1
      }
    });

    if (response.data.photos && response.data.photos.length > 0) {
      // Get best quality images
      const images = response.data.photos
        .slice(0, 3) // Take top 3 images
        .map(photo => ({
          url: photo.src.large,
          photographer: photo.photographer,
          photographerUrl: photo.photographer_url
        }));
      
      console.log(`  ✓ Found ${images.length} premium images`);
      return images;
    }
    
    console.log(`  ✗ No images found`);
    return [];
  } catch (error) {
    console.error(`  ❌ Error: ${error.message}`);
    return [];
  }
}

/**
 * Update destination with fetched Pexels images
 */
async function updateDestinationWithPexelsImages(destinationName) {
  try {
    const searchTerm = destinationSearchTerms[destinationName];
    
    if (!searchTerm) {
      console.log(`⚠️  ${destinationName.padEnd(20)} - No search term configured`);
      return null;
    }

    console.log(`\n📍 ${destinationName}`);
    const imageData = await fetchImagesFromPexels(searchTerm);

    if (imageData.length === 0) {
      console.log(`⚠️  ${destinationName.padEnd(20)} - No images found`);
      return null;
    }

    // Extract just the URLs
    const images = imageData.map(img => img.url);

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
      console.log(`✅ ${destinationName.padEnd(20)} - ${images.length} Pexels image(s) added`);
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
 * Main function to seed Tamil Nadu destination images from Pexels
 */
async function seedTamilNaduImagesFromPexels() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_travel_assistant', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('✓ Connected to MongoDB\n');
    console.log('═'.repeat(75));
    console.log('          FETCHING PREMIUM IMAGES FROM PEXELS API');
    console.log('═'.repeat(75));
    console.log('Source: Pexels (Professional stock photography)');
    console.log('Quality: High-resolution travel & tourism photos\n');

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
      
      // Add delay to respect API rate limits
      await new Promise(resolve => setTimeout(resolve, 1000));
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
    
    let count = 0;
    allDestinations.forEach((dest) => {
      if (dest.images && dest.images.length > 0) {
        count++;
        console.log(`\n${count}. ${dest.name} (${dest.category})`);
        console.log(`   ├─ Budget: ₹${dest.estimatedBudget.min.toLocaleString()} - ₹${dest.estimatedBudget.max.toLocaleString()}`);
        console.log(`   ├─ Duration: ${dest.idealDuration.min}-${dest.idealDuration.max} ${dest.idealDuration.unit}`);
        console.log(`   ├─ Images: ${dest.images.length}`);
        console.log(`   └─ Image URLs:`);
        
        dest.images.forEach((img, idx) => {
          const domain = new URL(img).hostname;
          console.log(`      [${idx + 1}] ${domain}`);
          console.log(`          ${img.substring(0, 70)}...`);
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
    console.log('Refresh:  Clear browser cache or press Ctrl+F5');
    console.log('═'.repeat(75) + '\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding images:', error);
    process.exit(1);
  }
}

// Run the seed function
seedTamilNaduImagesFromPexels();
