// Social sharing utilities

export const shareOnWhatsApp = (text, url = '') => {
  const encodedText = encodeURIComponent(text + (url ? `\n\n${url}` : ''));
  const whatsappUrl = `https://wa.me/?text=${encodedText}`;
  window.open(whatsappUrl, '_blank');
};

export const shareOnTwitter = (text, url = '', hashtags = []) => {
  const encodedText = encodeURIComponent(text);
  const encodedUrl = encodeURIComponent(url);
  const encodedHashtags = hashtags.join(',');
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}&hashtags=${encodedHashtags}`;
  window.open(twitterUrl, '_blank');
};

export const shareOnFacebook = (url) => {
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  window.open(facebookUrl, '_blank');
};

export const shareOnLinkedIn = (url, title = '', summary = '') => {
  const linkedInUrl = `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}&summary=${encodeURIComponent(summary)}`;
  window.open(linkedInUrl, '_blank');
};

export const shareOnTelegram = (text, url = '') => {
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
  window.open(telegramUrl, '_blank');
};

export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      return true;
    } catch (e) {
      return false;
    } finally {
      document.body.removeChild(textArea);
    }
  }
};

export const shareNative = async (data) => {
  if (navigator.share) {
    try {
      await navigator.share(data);
      return true;
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Share failed:', err);
      }
      return false;
    }
  }
  return false;
};

// Generate shareable trip card message
export const generateTripShareMessage = (trip) => {
  const startDate = new Date(trip.startDate).toLocaleDateString('en-IN', { 
    day: 'numeric', 
    month: 'short' 
  });
  const endDate = new Date(trip.endDate).toLocaleDateString('en-IN', { 
    day: 'numeric', 
    month: 'short', 
    year: 'numeric' 
  });
  
  let message = `🌍 I'm planning a trip to ${trip.destination?.name}!\n\n`;
  message += `📅 ${startDate} - ${endDate}\n`;
  message += `👥 ${trip.numberOfPeople} traveler${trip.numberOfPeople > 1 ? 's' : ''}\n`;
  message += `🎯 ${trip.tripType?.charAt(0).toUpperCase() + trip.tripType?.slice(1)} Trip\n\n`;
  
  if (trip.dayPlans && trip.dayPlans.length > 0) {
    message += `📋 ${trip.dayPlans.length} days of adventure planned!\n\n`;
  }
  
  message += `Plan your trip with Smart Travel Assistant ✈️`;
  
  return message;
};

// Share trip via different platforms
export const shareTripTo = async (platform, trip, baseUrl = window.location.origin) => {
  const message = generateTripShareMessage(trip);
  const url = `${baseUrl}/trip/${trip._id}`;
  
  switch (platform) {
    case 'whatsapp':
      shareOnWhatsApp(message, url);
      break;
    case 'twitter':
      shareOnTwitter(message, url, ['travel', 'TravelPlanning', trip.destination?.name?.replace(/\s/g, '')]);
      break;
    case 'facebook':
      shareOnFacebook(url);
      break;
    case 'telegram':
      shareOnTelegram(message, url);
      break;
    case 'copy':
      return await copyToClipboard(`${message}\n\n${url}`);
    case 'native':
      return await shareNative({
        title: trip.title,
        text: message,
        url: url
      });
    default:
      return false;
  }
  return true;
};

export default {
  shareOnWhatsApp,
  shareOnTwitter,
  shareOnFacebook,
  shareOnLinkedIn,
  shareOnTelegram,
  copyToClipboard,
  shareNative,
  generateTripShareMessage,
  shareTripTo
};
