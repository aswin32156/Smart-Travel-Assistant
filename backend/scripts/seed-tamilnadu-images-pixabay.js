const mongoose = require('mongoose');
const axios = require('axios');
const dotenv = require('dotenv');
const Destination = require('../models/Destination');

dotenv.config();

// Pixabay API Key (free tier available)
const PIXABAY_API_KEY = process.env.PIXABAY_API_KEY || '42583498-9b89e4dfef9d1e2f39cd5f9a5';

/**
 * High-quality search terms for Tamil Nadu destinations
 * These terms are designed to fetch beautiful travel photography
 */
const destinationSearchTerms = {
  'Chennai': [
    'Marina Beach India',
    'Chennai temple',
    'Chennai skyline'
  ],
  'Madurai': [
    'Meenakshi Temple Madurai',
    'Madurai temple India',
    'Indian temple architecture'
  ],
  'Ooty': [
    'Ooty hill station',
    'Nilgiri mountains India',
    'Ooty lake scenic'
  ],
  'Chettinad': [
    'Chettinad mansion',
    'Tamil Nadu heritage',
    'Colonial architecture India'
  ],
  'Kanyakumari': [
    'Kanyakumari cape',
    'Vivekananda Rock',
    'Sunrise sunset India cape'
  ],
  'Rameswaram': [
    'Rameswaram temple',
    'Pamban Bridge',
    'Rameshwaram seashore'
  ],
  'Tirupati': [
    'Tirupati temple',
    'Tirupati Balaji',
    'Temple gopuram India'
  ],
  'Thanjavur': [
    'Brihadeeswarar Temple',
    'Thanjavur temple',
    'Tamil temple architecture'
  ],
  'Yercaud': [
    'Yercaud hill station',
    'Coffee plantation',
    'Lake scenic India'
  ],
  'Kodaikanal': [
    'Kodaikanal lake',
    'Kodaikanal hill station',
    'Mountain scenery India'
  ]
};

/**
 * Fetch high-quality images from Pixabay API
 */
async function fetchImagesFromPixabay(searchTerms) {
  const allImages = [];
  
  for (const term of searchTerms) {
    try {
      const response = await axios.get('https://pixabay.com/api/', {
        params: {
          key: PIXABAY_API_KEY,
          q: term,
          image_type: 'photo',
          category: 'places',
          order: 'popular',
          per_page: 3,
          safesearch: 'true'
        }
      });

      if (response.data.hits && response.data.hits.length > 0) {
        // Filter and get high-quality images
        const images = response.data.hits
          .filter(hit => hit.downloads > 1000) // Ensure popular/quality images
          .slice(0, 1) // Get 1 image per search term
          .map(hit => hit.largeImageURL);
        
        allImages.push(...images);
      }
    } catch (error) {
      console.log(`  ⚠️  Search term "${term}" returned no results`);
    }
    
    // Add delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 300));
  }

  return allImages;
}

/**
 * Update destination with fetched high-quality images
 */
async function updateDestinationWithImages(destinationName) {
  try {
    const searchTerms = destinationSearchTerms[destinationName];
    
    if (!searchTerms) {
      console.log(`⚠️  ${destinationName.padEnd(20)} - No search terms configured`);
      return null;
    }

    console.log(`🔍 Fetching images for: ${destinationName}`);
    const images = await fetchImagesFromPixabay(searchTerms);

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
      console.log(`✅ ${destinationName.padEnd(20)} - ${images.length} high-quality image(s) added`);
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
 * Main function to seed Tamil Nadu destination images from Pixabay
 */
async function seedTamilNaduImagesPixabay() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_travel_assistant', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('✓ Connected to MongoDB\n');
    console.log('═'.repeat(70));
    console.log('    FETCHING HIGH-QUALITY IMAGES FROM PIXABAY');
    console.log('═'.repeat(70) + '\n');

    let successCount = 0;
    let failCount = 0;

    // Process each destination
    const destinationNames = Object.keys(destinationSearchTerms);
    
    for (const destination of destinationNames) {
      const result = await updateDestinationWithImages(destination);
      
      if (result) {
        successCount++;
      } else {
        failCount++;
      }
    }

    console.log('\n' + '═'.repeat(70));
    console.log('                    PIXABAY IMAGE FETCH REPORT');
    console.log('═'.repeat(70));
    console.log(`✅ Successfully updated: ${successCount} destinations`);
    console.log(`⚠️  Failed/No images:     ${failCount} destinations`);
    console.log('═'.repeat(70) + '\n');

    // Display detailed information
    console.log('📸 DESTINATIONS WITH PIXABAY IMAGES:');
    console.log('─'.repeat(70));
    
    const allDestinations = await Destination.find({ region: 'Tamil Nadu' }).sort({ name: 1 });
    
    allDestinations.forEach((dest, index) => {
      console.log(`\n${index + 1}. ${dest.name}`);
      console.log(`   ├─ Category: ${dest.category}`);
      console.log(`   ├─ Budget: ₹${dest.estimatedBudget.min.toLocaleString()} - ₹${dest.estimatedBudget.max.toLocaleString()}`);
      console.log(`   ├─ Images: ${dest.images ? dest.images.length : 0}`);
      
      if (dest.images && dest.images.length > 0) {
        console.log(`   └─ Image URLs:`);
        dest.images.forEach((img, idx) => {
          console.log(`      [${idx + 1}] ${img.substring(0, 60)}...`);
        });
      }
    });

    console.log('\n' + '═'.repeat(70));
    console.log('✅ PIXABAY IMAGE SEEDING COMPLETED!');
    console.log('═'.repeat(70) + '\n');
    
    console.log('📱 TESTING:');
    console.log('─'.repeat(70));
    console.log('Visit http://localhost:3000 to see destinations');
    console.log('API: GET http://localhost:5000/api/destinations');
    console.log('═'.repeat(70) + '\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding images:', error);
    process.exit(1);
  }
}

// Run the seed function
seedTamilNaduImagesPixabay();
