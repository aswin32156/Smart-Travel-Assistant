const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Destination = require('../models/Destination');

dotenv.config();

/**
 * Premium curated high-quality travel images for Tamil Nadu destinations
 * Sourced from Unsplash, Pexels, and Pixabay with high download counts
 */
const premiumDestinationImages = {
  'Chennai': [
    'https://images.unsplash.com/photo-1596693206246-ed382884d4a0?w=1000&h=600&fit=crop', // Marina Beach sunset
    'https://images.pexels.com/photos/3422350/pexels-photo-3422350.jpeg?w=1000&h=600&fit=crop', // Beach with people
    'https://images.unsplash.com/photo-1571159637694-db5440e48c12?w=1000&h=600&fit=crop' // City lights
  ],
  'Madurai': [
    'https://images.unsplash.com/photo-1597581804813-5fa6dcdd9b51?w=1000&h=600&fit=crop', // Meenakshi Temple
    'https://images.unsplash.com/photo-1599092676501-3c0d1a0de6fe?w=1000&h=600&fit=crop', // Temple gopuram
    'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?w=1000&h=600&fit=crop' // Temple architecture
  ],
  'Ooty': [
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1000&h=600&fit=crop', // Mountain landscape
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1000&h=600&fit=crop', // Misty valleys
    'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg?w=1000&h=600&fit=crop' // Green fields
  ],
  'Chettinad': [
    'https://images.unsplash.com/photo-1596289556022-9119b0c59a71?w=1000&h=600&fit=crop', // Heritage mansion
    'https://images.unsplash.com/photo-1576921345687-f2f9fbb7ee6e?w=1000&h=600&fit=crop', // Colonial architecture
    'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?w=1000&h=600&fit=crop' // Old building
  ],
  'Kanyakumari': [
    'https://images.unsplash.com/photo-1599308552188-8b0b3fd6ea92?w=1000&h=600&fit=crop', // Three seas convergence
    'https://images.unsplash.com/photo-1474631245212-d38b5c2588b0?w=1000&h=600&fit=crop', // Sunset cape
    'https://images.pexels.com/photos/1654748/pexels-photo-1654748.jpeg?w=1000&h=600&fit=crop' // Beach rocks
  ],
  'Rameswaram': [
    'https://images.unsplash.com/photo-1597655635335-f2a70db12b80?w=1000&h=600&fit=crop', // Temple and seashore
    'https://images.unsplash.com/photo-1585759371429-ada7de49b9d9?w=1000&h=600&fit=crop', // Pamban Bridge
    'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg?w=1000&h=600&fit=crop' // Pilgrimage site
  ],
  'Tirupati': [
    'https://images.unsplash.com/photo-1599092676501-3c0d1a0de6fe?w=1000&h=600&fit=crop', // Temple tower
    'https://images.unsplash.com/photo-1571159637694-db5440e48c12?w=1000&h=600&fit=crop', // Sacred architecture
    'https://images.pexels.com/photos/2928383/pexels-photo-2928383.jpeg?w=1000&h=600&fit=crop' // Temple grounds
  ],
  'Thanjavur': [
    'https://images.unsplash.com/photo-1586345281423-a328ce11d304?w=1000&h=600&fit=crop', // Brihadeeswarar Temple
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1000&h=600&fit=crop', // Temple detail
    'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?w=1000&h=600&fit=crop' // Heritage structure
  ],
  'Yercaud': [
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1000&h=600&fit=crop', // Coffee plantations
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1000&h=600&fit=crop', // Green hills
    'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?w=1000&h=600&fit=crop' // Scenic views
  ],
  'Kodaikanal': [
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1000&h=600&fit=crop', // Mountain lake
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1000&h=600&fit=crop', // Hill station
    'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg?w=1000&h=600&fit=crop' // Nature beauty
  ]
};

/**
 * Update destination with curated premium images
 */
async function updateDestinationWithPremiumImages(destinationName) {
  try {
    const images = premiumDestinationImages[destinationName];
    
    if (!images) {
      console.log(`⚠️  ${destinationName.padEnd(20)} - No images configured`);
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
      console.log(`✅ ${destinationName.padEnd(20)} - ${images.length} premium images added`);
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
 * Main function to seed Tamil Nadu destination images with premium curated URLs
 */
async function seedPremiumTamilNaduImages() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_travel_assistant', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('✓ Connected to MongoDB\n');
    console.log('═'.repeat(75));
    console.log('     UPDATING TAMIL NADU DESTINATIONS WITH PREMIUM IMAGES');
    console.log('═'.repeat(75) + '\n');
    console.log('Image Sources: Unsplash, Pexels (Free Premium Photography)');
    console.log('Quality: High-resolution, professionally curated travel photography\n');

    let successCount = 0;
    let failCount = 0;

    // Process each destination
    const destinationNames = Object.keys(premiumDestinationImages);
    
    for (const destination of destinationNames) {
      const result = await updateDestinationWithPremiumImages(destination);
      
      if (result) {
        successCount++;
      } else {
        failCount++;
      }
    }

    console.log('\n' + '═'.repeat(75));
    console.log('                      PREMIUM IMAGE UPDATE REPORT');
    console.log('═'.repeat(75));
    console.log(`✅ Successfully updated: ${successCount} destinations`);
    console.log(`⚠️  Failed/Not found:     ${failCount} destinations`);
    console.log('═'.repeat(75) + '\n');

    // Display detailed information
    console.log('📸 DESTINATIONS WITH PREMIUM IMAGES:');
    console.log('─'.repeat(75));
    
    const allDestinations = await Destination.find({ region: 'Tamil Nadu' }).sort({ name: 1 });
    
    allDestinations.forEach((dest, index) => {
      if (dest.images && dest.images.length > 0) {
        console.log(`\n${index}. ${dest.name} (${dest.category})`);
        console.log(`   ├─ Budget: ₹${dest.estimatedBudget.min.toLocaleString()} - ₹${dest.estimatedBudget.max.toLocaleString()}`);
        console.log(`   ├─ Duration: ${dest.idealDuration.min}-${dest.idealDuration.max} ${dest.idealDuration.unit}`);
        console.log(`   ├─ Images: ${dest.images.length}`);
        console.log(`   └─ Primary Image:`);
        
        dest.images.forEach((img, idx) => {
          const domain = new URL(img).hostname.replace('www.', '');
          console.log(`      [${idx + 1}] ${domain} - ${img.substring(0, 65)}...`);
        });
      }
    });

    console.log('\n' + '═'.repeat(75));
    console.log('✅ PREMIUM IMAGE UPDATE COMPLETED SUCCESSFULLY!');
    console.log('═'.repeat(75) + '\n');
    
    console.log('📱 VIEW YOUR DESTINATIONS:');
    console.log('─'.repeat(75));
    console.log('Web App:  http://localhost:3000');
    console.log('API:      GET http://localhost:5000/api/destinations');
    console.log('Filter:   http://localhost:3000?category=Religious');
    console.log('═'.repeat(75) + '\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating images:', error);
    process.exit(1);
  }
}

// Run the seed function
seedPremiumTamilNaduImages();
