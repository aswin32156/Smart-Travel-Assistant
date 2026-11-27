/**
 * Utility function to convert Unsplash URLs to proxy URLs
 * This avoids CORS issues and improves performance
 */

export const getProxiedImageUrl = (originalUrl) => {
  if (!originalUrl) return null;
  
  // If it's already a proxy URL, return as is
  if (originalUrl.includes('/api/images/proxy')) {
    return originalUrl;
  }
  
  // If it's an Unsplash URL, convert to proxy
  if (originalUrl.includes('unsplash.com')) {
    const encodedUrl = encodeURIComponent(originalUrl);
    return `http://localhost:5000/api/images/proxy?url=${encodedUrl}`;
  }
  
  // Return original if not unsplash
  return originalUrl;
};
