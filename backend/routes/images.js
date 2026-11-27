const express = require('express');
const axios = require('axios');
const router = express.Router();

/**
 * GET /api/images/proxy
 * Proxy images from external sources to avoid CORS issues
 * Query param: url - the image URL to proxy
 */
router.get('/proxy', async (req, res) => {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({ error: 'URL parameter required' });
    }

    // Validate URL is from unsplash
    if (!url.includes('unsplash.com')) {
      return res.status(403).json({ error: 'Only Unsplash images are allowed' });
    }

    // Fetch the image from Unsplash
    const response = await axios.get(url, {
      responseType: 'arraybuffer',
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    // Set appropriate headers for image response
    res.set('Content-Type', response.headers['content-type'] || 'image/jpeg');
    res.set('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
    res.set('Access-Control-Allow-Origin', '*');
    
    res.send(response.data);
  } catch (error) {
    console.error('Image proxy error:', error.message);
    res.status(500).json({
      error: 'Failed to fetch image',
      message: error.message
    });
  }
});

module.exports = router;
