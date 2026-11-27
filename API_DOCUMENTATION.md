# Smart Travel Assistant - Services API Documentation

## Overview
The Services API provides endpoints for trip templates, tour guides, and guide bookings to enhance the travel planning experience.

---

## Trip Templates Endpoints

### GET /api/services/templates
Retrieve all available trip templates.

**Access:** Public  
**Response:**
```json
{
  "success": true,
  "count": 6,
  "data": [
    {
      "_id": "...",
      "name": "honeymoon",
      "displayName": "Romantic Honeymoon",
      "description": "Perfect for couples seeking romantic experiences",
      "icon": "💕",
      "color": "#FF1493",
      "idealDuration": { "min": 5, "max": 7 },
      "averageBudget": { "min": 150000, "max": 300000 },
      "specialServices": {
        "guide": true,
        "flight": true,
        "hotel": true,
        "transport": true,
        "meals": true
      },
      "recommendedActivities": ["Sunset Dinner", "Couple Spa", "Beach Walks"],
      "accommodationType": "luxury",
      "suitableDestinations": ["Bali", "Maldives", "Kashmir"],
      "bestMonth": ["Apr", "May", "Jun", "Oct", "Nov", "Dec"],
      "isActive": true
    }
  ]
}
```

---

### GET /api/services/templates/:id
Retrieve a single trip template by ID or name.

**Access:** Public  
**Parameters:**
- `id` (path): Template ID or template name

**Response:**
```json
{
  "success": true,
  "data": { /* template object */ }
}
```

---

## Tour Guides Endpoints

### GET /api/services/guides
Retrieve available tour guides with optional filters.

**Access:** Public  
**Query Parameters:**
- `destination` (optional): Filter by destination
- `specialization` (optional): beach, hill-station, cultural, adventure, wildlife, historical
- `language` (optional): Filter by language spoken
- `minRating` (optional): Minimum rating (0-5)

**Example:** `GET /api/services/guides?destination=Goa&specialization=beach&minRating=4`

**Response:**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "_id": "...",
      "name": "Raj Kumar",
      "phone": "+91-9876543210",
      "rating": { "average": 4.8, "count": 45 },
      "languages": ["English", "Hindi"],
      "specialization": "beach",
      "yearsExperience": 8,
      "dailyRate": 2500,
      "halfDayRate": 1500,
      "groupDiscounts": {
        "groupOf4": 10,
        "groupOf8": 20
      },
      "photo": "https://...",
      "bio": "Expert beach tour guide...",
      "verificationStatus": "verified",
      "isActive": true
    }
  ]
}
```

---

### GET /api/services/guides/:id
Retrieve detailed information about a specific tour guide including reviews.

**Access:** Public  
**Parameters:**
- `id` (path): Guide ID (MongoDB ObjectId)

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "Raj Kumar",
    "rating": { "average": 4.8, "count": 45 },
    "reviews": [
      {
        "_id": "...",
        "user": { "name": "John Doe", "photo": "..." },
        "rating": 5,
        "comment": "Amazing experience! Highly recommended.",
        "submittedAt": "2026-03-20T10:30:00Z"
      }
    ],
    /* ... other guide fields */
  }
}
```

---

## Guide Booking Endpoints

### POST /api/services/guides/book
Create a new guide booking.

**Access:** Private (requires authentication)  
**Request Body:**
```json
{
  "guideId": "6478a1b2c3d4e5f6g7h8i9j0",
  "destination": "Goa",
  "startDate": "2026-04-15T00:00:00Z",
  "endDate": "2026-04-18T00:00:00Z",
  "numberOfPeople": 4,
  "guideType": "full-day",
  "customHours": null,
  "specialRequirements": "Photography stops preferred"
}
```

**Validation Rules:**
- `guideId`: Must be valid MongoDB ObjectId
- `destination`: Required, non-empty string
- `startDate`: Valid ISO8601 date
- `endDate`: Must be after startDate
- `numberOfPeople`: 1-20 people
- `guideType`: "full-day", "half-day", or "custom"
- `customHours`: 1-12 hours (only if guideType is "custom")

**Response:**
```json
{
  "success": true,
  "message": "Guide booking created. Please complete payment to confirm.",
  "data": {
    "_id": "...",
    "user": "...",
    "guide": { "name": "Raj Kumar", ... },
    "destination": "Goa",
    "startDate": "2026-04-15T00:00:00Z",
    "endDate": "2026-04-18T00:00:00Z",
    "numberOfPeople": 4,
    "guideType": "full-day",
    "totalCost": 7500,
    "status": "pending",
    "paymentStatus": "unpaid",
    "createdAt": "2026-03-20T10:30:00Z"
  }
}
```

---

### GET /api/services/my-bookings
Retrieve all guide bookings for the authenticated user.

**Access:** Private (requires authentication)  
**Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "...",
      "guide": { "name": "Raj Kumar", "phone": "+91...", "rating": {...} },
      "destination": "Goa",
      "startDate": "2026-04-15T00:00:00Z",
      "endDate": "2026-04-18T00:00:00Z",
      "numberOfPeople": 4,
      "totalCost": 7500,
      "status": "pending",
      "paymentStatus": "unpaid",
      "createdAt": "2026-03-20T10:30:00Z"
    }
  ]
}
```

---

### PUT /api/services/guides/booking/:bookingId/cancel
Cancel an existing guide booking.

**Access:** Private (requires authentication, user must be booking owner)  
**Parameters:**
- `bookingId` (path): Valid MongoDB ObjectId

**Request Body:**
```json
{
  "reason": "Change of plans"
}
```

**Validation:**
- Booking cannot be cancelled if status is "completed" or already "cancelled"
- Only the booking creator can cancel

**Response:**
```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": { /* updated booking object */ }
}
```

---

### PUT /api/services/guides/:guideId/review
Submit a review and rating for a tour guide.

**Access:** Private (requires authentication)  
**Parameters:**
- `guideId` (path): Valid MongoDB ObjectId

**Request Body:**
```json
{
  "rating": 5,
  "comment": "Amazing experience! Raj was very knowledgeable and friendly. Highly recommended for anyone visiting Goa."
}
```

**Validation Rules:**
- `rating`: Integer 1-5 (required)
- `comment`: 10-500 characters (optional)
- User can only submit one review per guide

**Response:**
```json
{
  "success": true,
  "message": "Review submitted successfully",
  "data": {
    "average": 4.8,
    "count": 46
  }
}
```

---

## Error Handling

All endpoints follow consistent error response format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (development only)",
  "errors": [
    {
      "msg": "Field validation error",
      "param": "fieldName",
      "location": "body"
    }
  ]
}
```

### Common Status Codes
- **200 OK**: Successful request
- **201 Created**: Resource created successfully
- **400 Bad Request**: Validation error
- **401 Unauthorized**: Missing or invalid token
- **403 Forbidden**: Access denied (e.g., user unauthorized for resource)
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

---

## Authentication

All private endpoints require:
1. Valid JWT token in Authorization header
2. Token format: `Authorization: Bearer <jwt_token>`

Obtain token from:
- `POST /api/auth/register` (new user)
- `POST /api/auth/login` (existing user)

---

## Rate Limiting & Constraints

- Maximum 20 guides returned per request
- Maximum 40 chat messages stored per user (localStorage on frontend)
- Trip templates limited to 6 pre-defined types
- Phone numbers stored as strings for flexibility

---

## Tips for Integration

### Frontend Implementation
1. Load trip templates on trip planning page
2. Fetch guides based on selected destination
3. Implement date picker for booking dates
4. Handle payment integration for guide booking confirmation

### Backend Validation
- All endpoints validate input with express-validator
- Date validations ensure logical booking windows
- User authentication prevents unauthorized access
- Guide availability checks prevent double-booking

### Error Recovery
- Frontend should display error messages to users
- Retry logic recommended for network failures
- Fallback UI when services unavailable

---

## Example Usage Workflow

### Complete Guide Booking Flow:
1. User selects destination on trip planner
2. Frontend calls `GET /api/services/guides?destination=Goa`
3. User selects a guide from results
4. Display guide details via `GET /api/services/guides/:guideId`
5. User confirms booking with dates and group size
6. Frontend calls `POST /api/services/guides/book`
7. System calculates total cost including group discounts
8. Store booking in pending status (payment required)
9. User submits payment (integrate with payment gateway)
10. After payment confirmation, update booking status to "confirmed"
11. After trip, user can submit review via `PUT /api/services/guides/:guideId/review`

---

## Testing Endpoints

### Using cURL:
```bash
# Get all templates
curl -X GET http://localhost:5000/api/services/templates

# Get guides for Goa
curl -X GET "http://localhost:5000/api/services/guides?destination=Goa&minRating=4"

# Create booking (with auth token)
curl -X POST http://localhost:5000/api/services/guides/book \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "guideId": "...",
    "destination": "Goa",
    "startDate": "2026-04-15",
    "endDate": "2026-04-18",
    "numberOfPeople": 4,
    "guideType": "full-day"
  }'
```

---

## Support & Issues

For API issues:
1. Check error response message for specific validation failures
2. Verify authentication token is valid and not expired
3. Ensure MongoDB connection is active
4. Check server logs for detailed error information
5. Validate request body format matches documentation
