import { ExternalLink, Plane, Hotel, Car, Train, Map, Ticket } from 'lucide-react';

const BookingLinks = ({ destination, dates, budget = 'medium' }) => {
  const encodedDest = encodeURIComponent(destination);
  const checkIn = dates?.start ? new Date(dates.start).toISOString().split('T')[0] : '';
  const checkOut = dates?.end ? new Date(dates.end).toISOString().split('T')[0] : '';
  
  const bookingServices = [
    {
      category: 'Flights',
      icon: Plane,
      services: [
        {
          name: 'MakeMyTrip',
          url: `https://www.makemytrip.com/flight/search?itinerary=${encodedDest}&tripType=O&paxType=A-1_C-0_I-0&cabinClass=E`,
          color: 'bg-red-500'
        },
        {
          name: 'Goibibo',
          url: `https://www.goibibo.com/flights/?srcCity=${encodedDest}`,
          color: 'bg-orange-500'
        },
        {
          name: 'Skyscanner',
          url: `https://www.skyscanner.co.in/transport/flights/del/${encodedDest}/`,
          color: 'bg-blue-500'
        },
        {
          name: 'Google Flights',
          url: `https://www.google.com/travel/flights?q=flights%20to%20${encodedDest}`,
          color: 'bg-teal-500'
        }
      ]
    },
    {
      category: 'Hotels',
      icon: Hotel,
      services: [
        {
          name: 'Booking.com',
          url: `https://www.booking.com/searchresults.html?ss=${encodedDest}${checkIn ? `&checkin=${checkIn}` : ''}${checkOut ? `&checkout=${checkOut}` : ''}`,
          color: 'bg-blue-700'
        },
        {
          name: 'Airbnb',
          url: `https://www.airbnb.co.in/s/${encodedDest}/homes`,
          color: 'bg-pink-500'
        },
        {
          name: 'OYO Rooms',
          url: `https://www.oyorooms.com/search?location=${encodedDest}`,
          color: 'bg-red-600'
        },
        {
          name: 'Agoda',
          url: `https://www.agoda.com/search?city=${encodedDest}`,
          color: 'bg-purple-600'
        }
      ]
    },
    {
      category: 'Transport',
      icon: Car,
      services: [
        {
          name: 'Ola',
          url: 'https://book.olacabs.com/',
          color: 'bg-green-500'
        },
        {
          name: 'Uber',
          url: 'https://www.uber.com/',
          color: 'bg-black'
        },
        {
          name: 'Zoomcar',
          url: `https://www.zoomcar.com/search?city=${encodedDest}`,
          color: 'bg-green-600'
        }
      ]
    },
    {
      category: 'Trains',
      icon: Train,
      services: [
        {
          name: 'IRCTC',
          url: `https://www.irctc.co.in/nget/train-search?destination=${encodedDest}`,
          color: 'bg-blue-800'
        },
        {
          name: 'Trainman',
          url: `https://www.trainman.in/`,
          color: 'bg-indigo-600'
        }
      ]
    },
    {
      category: 'Activities',
      icon: Ticket,
      services: [
        {
          name: 'Viator',
          url: `https://www.viator.com/searchResults/all?text=${encodedDest}`,
          color: 'bg-green-700'
        },
        {
          name: 'GetYourGuide',
          url: `https://www.getyourguide.com/s/?q=${encodedDest}`,
          color: 'bg-orange-600'
        },
        {
          name: 'Klook',
          url: `https://www.klook.com/search?query=${encodedDest}`,
          color: 'bg-orange-500'
        }
      ]
    },
    {
      category: 'Maps & Navigation',
      icon: Map,
      services: [
        {
          name: 'Google Maps',
          url: `https://www.google.com/maps/search/${encodedDest}`,
          color: 'bg-green-600'
        },
        {
          name: 'TripAdvisor',
          url: `https://www.tripadvisor.in/Search?q=${encodedDest}`,
          color: 'bg-green-500'
        }
      ]
    }
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-2 mb-6">
        <ExternalLink className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Book Your Trip</h3>
      </div>

      <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
        Find the best deals for your trip to <span className="font-semibold text-gray-700 dark:text-gray-300">{destination}</span>
      </p>

      <div className="space-y-6">
        {bookingServices.map(category => (
          <div key={category.category}>
            <div className="flex items-center gap-2 mb-3">
              <category.icon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <h4 className="font-medium text-gray-800 dark:text-gray-200">{category.category}</h4>
            </div>
            <div className="flex flex-wrap gap-2">
              {category.services.map(service => (
                <a
                  key={service.name}
                  href={service.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-4 py-2 ${service.color} text-white rounded-lg hover:opacity-90 transition-opacity text-sm font-medium`}
                >
                  {service.name}
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Budget Tips */}
      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
        <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-2">💡 Budget Tips</h4>
        <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
          <li>• Book flights 2-3 months in advance for best prices</li>
          <li>• Compare prices across multiple platforms</li>
          <li>• Consider off-season travel for lower rates</li>
          <li>• Look for combo deals (flight + hotel)</li>
        </ul>
      </div>
    </div>
  );
};

export default BookingLinks;
