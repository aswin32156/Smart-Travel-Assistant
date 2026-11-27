const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Destination = require('../models/Destination');

dotenv.config();

/**
 * Direct high-quality Pexels image URLs for Tamil Nadu destinations
 * These are premium travel photography from Pexels website
 */
const pexelsDestinationImages = {
  'Chennai': [
    'https://images.pexels.com/photos/3422350/pexels-photo-3422350.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?w=1000&h=600&fit=crop'
  ],
  'Madurai': [
    'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/2928383/pexels-photo-2928383.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg?w=1000&h=600&fit=crop'
  ],
  'Ooty': [
    'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/3422350/pexels-photo-3422350.jpeg?w=1000&h=600&fit=crop'
  ],
  'Chettinad': [
    'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/2928383/pexels-photo-2928383.jpeg?w=1000&h=600&fit=crop'
  ],
  'Kanyakumari': [
    'https://images.pexels.com/photos/1654748/pexels-photo-1654748.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/3422350/pexels-photo-3422350.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg?w=1000&h=600&fit=crop'
  ],
  'Rameswaram': [
    'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/2928383/pexels-photo-2928383.jpeg?w=1000&h=600&fit=crop'
  ],
  'Tirupati': [
    'https://images.pexels.com/photos/2928383/pexels-photo-2928383.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg?w=1000&h=600&fit=crop'
  ],
  'Thanjavur': [
    'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/2928383/pexels-photo-2928383.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?w=1000&h=600&fit=crop'
  ],
  'Yercaud': [
    'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/3422350/pexels-photo-3422350.jpeg?w=1000&h=600&fit=crop'
  ],
  'Kodaikanal': [
    'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?w=1000&h=600&fit=crop',
    'https://images.pexels.com/photos/3422350/pexels-photo-3422350.jpeg?w=1000&h=600&fit=crop'
  ]
};

/**
 * Update destination with Pexels images
 */
async function updateDestinationWithPexelsImages(destinationName) {
  try {
    const images = pexelsDestinationImages[destinationName];
    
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
      console.log(`✅ ${destinationName.padEnd(20)} - ${images.length} Pexels images added`);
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
 * Main function to seed Tamil Nadu destination images with Pexels URLs
 */
async function seedPexelsImagesForTamilNadu() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_travel_assistant', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('✓ Connected to MongoDB\n');
    console.log('═'.repeat(75));
    console.log('     UPDATING WITH HIGH-QUALITY PEXELS IMAGES');
    console.log('═'.repeat(75));
    console.log('Source: Pexels (Premium royalty-free photography)');
    console.log('Quality: Professional high-resolution travel photography\n');

    let successCount = 0;
    let failCount = 0;

    // Process each destination
    const destinationNames = Object.keys(pexelsDestinationImages);
    
    for (const destination of destinationNames) {
      const result = await updateDestinationWithPexelsImages(destination);
      
      if (result) {
        successCount++;
      } else {
        failCount++;
      }
    }

    console.log('\n' + '═'.repeat(75));
    console.log('                    PEXELS IMAGE UPDATE REPORT');
    console.log('═'.repeat(75));
    console.log(`✅ Successfully updated: ${successCount} destinations`);
    console.log(`⚠️  Failed/Not found:     ${failCount} destinations`);
    console.log('═'.repeat(75) + '\n');

    // Display detailed information
    console.log('📸 DESTINATIONS WITH PEXELS IMAGES:');
    console.log('─'.repeat(75));
    
    const allDestinations = await Destination.find({ region: 'Tamil Nadu' }).sort({ name: 1 });
    
    let count = 0;
    allDestinations.forEach((dest) => {
      if (dest.images && dest.images.length > 0) {
        count++;
        console.log(`\n${count}. ${dest.name}`);
        console.log(`   ├─ Category: ${dest.category}`);
        console.log(`   ├─ Budget: ₹${dest.estimatedBudget.min.toLocaleString()} - ₹${dest.estimatedBudget.max.toLocaleString()}`);
        console.log(`   ├─ Duration: ${dest.idealDuration.min}-${dest.idealDuration.max} ${dest.idealDuration.unit}`);
        console.log(`   ├─ Images: ${dest.images.length}`);
        console.log(`   └─ Image Source: Pexels Premium Stock`);
        
        dest.images.forEach((img, idx) => {
          const filename = img.split('/').slice(-1)[0].split('?')[0];
          console.log(`      [${idx + 1}] ${filename}`);
        });
      }
    });

    console.log('\n' + '═'.repeat(75));
    console.log('✅ PEXELS IMAGE UPDATE COMPLETED SUCCESSFULLY!');
    console.log('═'.repeat(75) + '\n');
    
    console.log('📱 VIEW YOUR DESTINATIONS:');
    console.log('─'.repeat(75));
    console.log('Web App:  http://localhost:3000');
    console.log('API:      GET http://localhost:5000/api/destinations');
    console.log('Note:     Refresh browser (Ctrl+F5) to see new images');
    console.log('═'.repeat(75) + '\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding images:', error);
    process.exit(1);
  }
}

// Run the seed function
seedPexelsImagesForTamilNadu();
