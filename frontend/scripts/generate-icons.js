// Icon Generator Script for Smart Travel Assistant PWA
// Run: node scripts/generate-icons.js

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// This script creates basic placeholder SVG icons that can be used
// For production, replace with proper branded icons

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const iconsDir = path.join(__dirname, '../public/icons');

// Ensure icons directory exists
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Generate SVG template for each size
const generateSVG = (size) => {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="100" fill="#3b82f6"/>
  <g transform="translate(56, 56) scale(0.78)">
    <!-- Airplane -->
    <path fill="white" d="M480 192c0-88.4-71.6-160-160-160-46.3 0-88 19.7-117.2 51.1L119 192H48c-26.5 0-48 21.5-48 48v32c0 26.5 21.5 48 48 48h71l83.8 108.9C231.9 460.3 273.7 480 320 480c88.4 0 160-71.6 160-160V192z"/>
    <!-- Globe -->
    <circle cx="320" cy="320" r="140" fill="none" stroke="white" stroke-width="20"/>
    <ellipse cx="320" cy="320" rx="140" ry="56" fill="none" stroke="white" stroke-width="12"/>
    <line x1="320" y1="180" x2="320" y2="460" stroke="white" stroke-width="12"/>
    <line x1="180" y1="320" x2="460" y2="320" stroke="white" stroke-width="12"/>
    <!-- Location Pin -->
    <path fill="#fbbf24" d="M140 100c-44.2 0-80 35.8-80 80 0 44.2 80 160 80 160s80-115.8 80-160c0-44.2-35.8-80-80-80zm0 120c-22.1 0-40-17.9-40-40s17.9-40 40-40 40 17.9 40 40-17.9 40-40 40z"/>
  </g>
</svg>`;
};

// For actual PNG generation, you would need a library like 'sharp' or 'canvas'
// Install sharp: npm install sharp
// Then uncomment and modify the code below:

/*
const sharp = require('sharp');

async function generatePNGs() {
  const svgBuffer = Buffer.from(generateSVG(512));
  
  for (const size of sizes) {
    const outputPath = path.join(iconsDir, \`icon-\${size}x\${size}.png\`);
    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(outputPath);
    console.log(\`Generated: \${outputPath}\`);
  }
}

generatePNGs().catch(console.error);
*/

// For now, generate SVG files as placeholders
sizes.forEach(size => {
  const filename = path.join(iconsDir, `icon-${size}x${size}.svg`);
  fs.writeFileSync(filename, generateSVG(size));
  console.log(`Generated: ${filename}`);
});

// Generate shortcut icons
const shortcuts = ['plan', 'weather', 'explore'];
shortcuts.forEach(name => {
  const filename = path.join(iconsDir, `shortcut-${name}.svg`);
  fs.writeFileSync(filename, generateSVG(96));
  console.log(`Generated: ${filename}`);
});

console.log('\\n✅ Icon generation complete!');
console.log('\\nFor production, consider:');
console.log('1. Install sharp: npm install sharp --save-dev');
console.log('2. Uncomment the PNG generation code above');
console.log('3. Or use online tools like https://realfavicongenerator.net/');
console.log('   to generate proper icons from your brand logo');
