const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Destination = require('../models/Destination');

dotenv.config();

/**
 * High-quality image URLs for Tamil Nadu destinations
 * Using direct links from free image sources (Unsplash, Pexels)
 */
const destinationImages = {
  'Chennai': [
    'https://images.unsplash.com/photo-1596693206246-ed382884d4a0?w=800&q=80', // Marina Beach
    'https://images.unsplash.com/photo-1571159637694-db5440e48c12?w=800&q=80', // City skyline
    'https://images.pexels.com/photos/3422350/pexels-photo-3422350.jpeg?w=800&q=80' // Beach view
  ],
  'Madurai': [
    'https://images.unsplash.com/photo-1597581804813-5fa6dcdd9b51?w=800&q=80', // Meenakshi Temple
    'https://images.unsplash.com/photo-1599092676501-3c0d1a0de6fe?w=800&q=80', // Temple architecture
    'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?w=800&q=80' // Temple grounds
  ],
  'Ooty': [
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80', // Mountain scenery
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80', // Misty hills
    'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg?w=800&q=80' // Green landscape
  ],
  'Chettinad': [
    'https://images.unsplash.com/photo-1596289556022-9119b0c59a71?w=800&q=80', // Heritage mansion
    'https://images.unsplash.com/photo-1576921345687-f2f9fbb7ee6e?w=800&q=80', // Colonial architecture
    'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?w=800&q=80' // Traditional building
  ],
  'Kanyakumari': [
    'https://images.unsplash.com/photo-1599308552188-8b0b3fd6ea92?w=800&q=80', // Three seas meeting
    'https://images.unsplash.com/photo-1474631245212-d38b5c2588b0?w=800&q=80', // Sunset at cape
    'https://images.pexels.com/photos/1654748/pexels-photo-1654748.jpeg?w=800&q=80' // Coastal scenery
  ],
  'Rameswaram': [
    'https://images.unsplash.com/photo-1597655635335-f2a70db12b80?w=800&q=80', // Temple and seashore
    'https://images.unsplash.com/photo-1585759371429-ada7de49b9d9?w=800&q=80', // Pamban Bridge
    'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg?w=800&q=80' // Religious site
  ],
  'Tirupati': [
    'https://images.unsplash.com/photo-1599092676501-3c0d1a0de6fe?w=800&q=80', // Tirupati Temple gopuram
    'https://images.unsplash.com/photo-1571159637694-db5440e48c12?w=800&q=80', // Temple architecture
    'https://images.pexels.com/photos/2928383/pexels-photo-2928383.jpeg?w=800&q=80' // Sacred site
  ],
  'Thanjavur': [
    'https://images.unsplash.com/photo-1586345281423-a328ce11d304?w=800&q=80', // Brihadeeswarar Temple
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80', // Temple tower
    'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?w=800&q=80' // Heritage structure
  ],
  'Yercaud': [
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80', // Coffee plantations
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80', // Hill station view
    'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?w=800&q=80' // Scenic hills
  ],
  'Kodaikanal': [
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80', // Mountain lake
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80', // Hill station beauty
    'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg?w=800&q=80' // Nature landscape
  ]
};

/**
 * Update destination with actual image URLs
 */
async function updateDestinationWithImages(destinationName) {
  try {
    const images = destinationImages[destinationName];
    
    if (!images) {
      console.log(`⚠️  No images configured for ${destinationName}`);
      return null;
    }

    const result = await Destination.findOneAndUpdate(
      { name: destinationName },
      {
        images: images,
        imageUrl: images[0]
      },
      { new: true }
    );

    if (result) {
      console.log(`✅ ${destinationName.padEnd(20)} - ${images.length} images added`);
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
 * Main function to seed all Tamil Nadu destination images
 */
async function seedTamilNaduImages() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_travel_assistant', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('✓ Connected to MongoDB\n');
    console.log('═'.repeat(70));
    console.log('    ADDING HIGH-QUALITY IMAGES TO TAMIL NADU DESTINATIONS');
    console.log('═'.repeat(70) + '\n');

    let successCount = 0;
    let failCount = 0;

    // Process each destination
    const destinationNames = Object.keys(destinationImages);
    
    for (const destination of destinationNames) {
      const result = await updateDestinationWithImages(destination);
      
      if (result) {
        successCount++;
      } else {
        failCount++;
      }
    }

    console.log('\n' + '═'.repeat(70));
    console.log('                         SUMMARY REPORT');
    console.log('═'.repeat(70));
    console.log(`✅ Successfully updated: ${successCount} destinations`);
    console.log(`⚠️  Failed/Not found:     ${failCount} destinations`);
    console.log('═'.repeat(70) + '\n');

    // Display detailed information
    console.log('📸 DESTINATIONS WITH IMAGES:');
    console.log('─'.repeat(70));
    
    const allDestinations = await Destination.find({ region: 'Tamil Nadu' }).sort({ name: 1 });
    
    allDestinations.forEach((dest, index) => {
      console.log(`\n${index + 1}. ${dest.name}`);
      console.log(`   ├─ Category: ${dest.category}`);
      console.log(`   ├─ Budget: ₹${dest.estimatedBudget.min.toLocaleString()} - ₹${dest.estimatedBudget.max.toLocaleString()}`);
      console.log(`   ├─ Duration: ${dest.idealDuration.min}-${dest.idealDuration.max} ${dest.idealDuration.unit}`);
      console.log(`   ├─ Images: ${dest.images ? dest.images.length : 0}`);
      
      if (dest.images && dest.images.length > 0) {
        console.log(`   └─ Primary Image: ${dest.images[0]}`);
      }
    });

    console.log('\n' + '═'.repeat(70));
    console.log('✅ IMAGE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('═'.repeat(70) + '\n');
    
    console.log('📱 TESTING:');
    console.log('─'.repeat(70));
    console.log('Visit http://localhost:3000 to see destinations with images');
    console.log('API endpoint: GET http://localhost:5000/api/destinations');
    console.log('═'.repeat(70) + '\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding images:', error);
    process.exit(1);
  }
}

// Run the seed function
seedTamilNaduImages();
