#!/usr/bin/env node

/**
 * Database Seed Script with Local Images
 * Make sure images are placed in: backend/public/images/destinations/
 */

// Example of how to format destinations with local images:
// 
// {
//   name: 'Goa',
//   imageUrl: 'http://localhost:5000/images/destinations/goa.jpg',
//   images: [
//     'http://localhost:5000/images/destinations/goa-1.jpg',
//     'http://localhost:5000/images/destinations/goa-2.jpg',
//     'http://localhost:5000/images/destinations/goa-3.jpg'
//   ],
//   ... other fields
// }
//
// Replace the imageUrl and images arrays in your destination objects with the above format.
// Make sure your image files are placed in: backend/public/images/destinations/
//
// Image naming convention:
// - Main image: destination-name.jpg (e.g., goa.jpg, kerala.jpg)
// - Gallery images: destination-name-1.jpg, destination-name-2.jpg, etc.

// QUICK SETUP:
// 1. Download your images
// 2. Rename them to match above pattern
// 3. Place in: c:\local\AppDev\smart-travel-assistant\backend\public\images\destinations\
// 4. Update the seed script imageUrl field to point to http://localhost:5000/images/destinations/filename.jpg
// 5. Run: node scripts/seedDatabase.js

console.log(`
📸 LOCAL IMAGE SETUP INSTRUCTIONS:
================================

1. Create this folder structure:
   backend/public/images/destinations/

2. Download and organize your images:
   - goa.jpg, goa-1.jpg, goa-2.jpg, goa-3.jpg
   - kerala.jpg, kerala-1.jpg, kerala-2.jpg, kerala-3.jpg
   - manali.jpg, manali-1.jpg, manali-2.jpg
   - ... etc for all 31 destinations

3. Update seedDatabase.js:
   Replace imageUrl values from:
     'https://images.unsplash.com/photo-xxx?w=800&auto=format&fit=crop'
   
   To:
     'http://localhost:5000/images/destinations/destination-name.jpg'

4. Run the seed script:
   node scripts/seedDatabase.js

5. Your images will be served from:
   http://localhost:5000/images/destinations/goa.jpg
   http://localhost:5000/images/destinations/kerala.jpg
   etc.

BENEFITS:
✓ No dependency on external URLs
✓ Images always available offline
✓ Faster loading (local server)
✓ Complete control over images
✓ No CORS issues
`);
