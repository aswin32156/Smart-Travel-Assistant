# Smart Travel Assistant - Setup & Testing Guide

## ✅ Pre-Deployment Checklist

Before launching the new features (Trip Templates, Tour Guides, Guide Bookings), verify all components are in place.

---

## 1. Backend Setup

### 1.1 Models Verification
- [x] TripTemplate.js - Trip type templates (6 types)
- [x] TourGuide.js - Professional guide profiles
- [x] GuideBooking.js - Booking transaction management

**Verify models exist:**
```bash
ls -la backend/models/TripTemplate.js
ls -la backend/models/TourGuide.js
ls -la backend/models/GuideBooking.js
```

### 1.2 Routes Setup
- [x] services.js - API routes (19 endpoints)

**Verify routes file exists:**
```bash
ls -la backend/routes/services.js
```

### 1.3 Server Configuration
- [x] server.js updated with services route registration
- [x] express-validator dependency installed (check package.json)

**Verify in package.json:**
```bash
grep "express-validator" backend/package.json
```

### 1.4 Dependencies Check
```bash
cd backend
npm list express-validator
npm list mongoose
npm list express
npm list cors
npm list dotenv
```

All should show installed versions (no errors).

---

## 2. Database Seeding

### 2.1 Populate Initial Data

**Run seed script to create trip templates and sample guides:**
```bash
cd backend
node scripts/seedDatabase.js
```

**Expected output:**
```
✅ Connected to MongoDB
🧹 Clearing existing data...
✅ Created 6 trip templates
✅ Created 6 tour guides
✨ Database seeding completed successfully!

Summary:
- Trip Templates: 6
- Tour Guides: 6
```

### 2.2 Verify Data in MongoDB

**Connect to MongoDB and verify:**
```bash
mongosh
use travel_assistant_db
db.triptemplates.find().count()      # Should show 6
db.tourguides.find().count()         # Should show 6
db.guidebookings.find().count()      # Should show 0 (no bookings yet)
```

---

## 3. Frontend Setup

### 3.1 New Components Created
- [x] TripTemplates.jsx - Template selector component
- [x] TourGuideSelector.jsx - Guide discovery and booking component

**Verify components exist:**
```bash
ls -la frontend/src/components/TripTemplates.jsx
ls -la frontend/src/components/TourGuideSelector.jsx
```

### 3.2 Component Imports (To be added to existing pages)

**In TripPlanner.jsx, add near top:**
```javascript
import TripTemplates from '../components/TripTemplates';
```

**In TripDetails.jsx (or create Guides page), add:**
```javascript
import TourGuideSelector from '../components/TourGuideSelector';
```

---

## 4. Testing Endpoints

### 4.1 Start Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Expected: 🚀 Server running on port 5000
#          ✅ Connected to MongoDB
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# Expected: VITE v... ready in ... ms
#          ➜  Local: http://localhost:5173
```

### 4.2 Test Public Endpoints (No Auth Required)

#### Get All Trip Templates
```bash
curl -X GET http://localhost:5000/api/services/templates
```

**Expected Response:**
```json
{
  "success": true,
  "count": 6,
  "data": [ /* 6 templates */ ]
}
```

#### Get Specific Template
```bash
curl -X GET http://localhost:5000/api/services/templates/honeymoon
```

**Expected Response:**
```json
{
  "success": true,
  "data": { /* honeymoon template */ }
}
```

#### Get All Guides
```bash
curl -X GET http://localhost:5000/api/services/guides
```

**Expected Response:**
```json
{
  "success": true,
  "count": 6,
  "data": [ /* 6 guides */ ]
}
```

#### Get Guides with Filters
```bash
curl -X GET "http://localhost:5000/api/services/guides?destination=Goa&specialization=beach&minRating=4"
```

**Expected Response:**
```json
{
  "success": true,
  "count": 1,
  "data": [ /* Raj Kumar guide */ ]
}
```

#### Get Specific Guide Details
```bash
curl -X GET http://localhost:5000/api/services/guides/{guideId}
```

Replace `{guideId}` with actual MongoDB ObjectId from previous response.

**Expected Response:**
```json
{
  "success": true,
  "data": { /* guide with reviews array */ }
}
```

---

### 4.3 Test Protected Endpoints (Require Authentication)

#### Step 1: Get Authentication Token
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testPassword123"
  }'
```

**Expected Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": "...", "name": "..." }
}
```

Save the token for next requests.

#### Get My Bookings
```bash
curl -X GET http://localhost:5000/api/services/my-bookings \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected Response (empty initially):**
```json
{
  "success": true,
  "count": 0,
  "data": [],
  "message": "No guide bookings found"
}
```

#### Create Guide Booking
```bash
curl -X POST http://localhost:5000/api/services/guides/book \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "guideId": "GUIDE_ID_FROM_EARLIER",
    "destination": "Goa",
    "startDate": "2026-04-15",
    "endDate": "2026-04-18",
    "numberOfPeople": 4,
    "guideType": "full-day",
    "specialRequirements": "Photography stops"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Guide booking created. Please complete payment to confirm.",
  "data": {
    "_id": "...",
    "guide": { "name": "Raj Kumar", ... },
    "totalCost": 7500,
    "status": "pending",
    "paymentStatus": "unpaid"
  }
}
```

Save the booking ID for next test.

#### Submit Guide Review
```bash
curl -X PUT http://localhost:5000/api/services/guides/{guideId}/review \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "rating": 5,
    "comment": "Amazing experience! Raj was very knowledgeable and friendly."
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Review submitted successfully",
  "data": {
    "average": 4.85,
    "count": 47
  }
}
```

#### Cancel Booking
```bash
curl -X PUT http://localhost:5000/api/services/guides/booking/{bookingId}/cancel \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Change of plans"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": { /* updated booking with status: cancelled */ }
}
```

---

## 5. Frontend Manual Testing

### 5.1 Trip Templates Component

1. Navigate to Trip Planner page
2. Scroll to "Choose a Trip Type" section (if integrated)
3. Verify 6 trip type cards display correctly:
   - Honeymoon (💕)
   - Family Adventure (👨‍👩‍👧‍👦)
   - Corporate Retreat (💼)
   - Group Getaway (👥)
   - Extreme Adventure (🪂)
   - Budget Backpacker (🎒)
4. Each card should show:
   - Icon and title
   - Description
   - Duration range
   - Budget range
   - Special services chips

### 5.2 Tour Guide Selector Component

1. Navigate to Trip Details or Guides page
2. Enter destination (e.g., "Goa")
3. Verify guides list loads with filters:
   - Specialization dropdown
   - Language dropdown
   - Rating filter
4. Click on a guide card to select
5. Verify booking form appears with:
   - Guide Type (Full-day, Half-day, Custom)
   - Custom hours input (if Custom selected)
   - Special requirements textarea
   - Calculate cost button
6. Complete booking by:
   - Selecting valid dates (start before end)
   - Entering number of people
   - Submitting form
7. Verify success message appears

### 5.3 Error Handling Tests

#### Invalid Dates
- Try selecting endDate before startDate
- Expected: Error message "End date must be after start date"

#### Invalid Guide Type
- Try booking with invalid guide type
- Expected: Error message "Invalid guide type"

#### Missing Fields
- Try submitting without selecting guide
- Expected: Error message "Please select a guide"

#### Unauth Code
- Try submitting booking without being logged in
- Expected: Redirect to login page or error "Not authorized"

---

## 6. Error Scenarios & Recovery

### 6.1 Backend Error Handling

**Test Case: Invalid MongoDB ID**
```bash
curl -X GET http://localhost:5000/api/services/guides/invalid-id
```

**Expected Response (400):**
```json
{
  "success": false,
  "errors": [{ "msg": "Invalid guide ID", "param": "id" }]
}
```

**Test Case: Non-existent Guide**
```bash
curl -X GET http://localhost:5000/api/services/guides/507f1f77bcf86cd799439011
```

**Expected Response (404):**
```json
{
  "success": false,
  "message": "Guide not found"
}
```

**Test Case: Missing Required Field**
```bash
curl -X POST http://localhost:5000/api/services/guides/book \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "guideId": "..."}' # Missing other required fields
```

**Expected Response (400):**
```json
{
  "success": false,
  "errors": [
    { "msg": "Destination is required", "param": "destination" },
    /* ... other missing fields ... */
  ]
}
```

### 6.2 Network Error Recovery

**Frontend should handle:**
- [ ] Connection timeout
- [ ] Server unreachable
- [ ] Failed image loads (use emoji fallback)
- [ ] Invalid JSON response

**Test by:**
1. Stopping backend server
2. Trying to load templates on frontend
3. Expected: Error message "Failed to load trip templates"
4. Retry button should work after server restarts

---

## 7. Performance Checklist

- [ ] Templates load in < 500ms
- [ ] Guides list loads in < 1s
- [ ] Booking creation completes in < 2s
- [ ] Filter changes update guide list in < 500ms
- [ ] Images lazy-load without blocking UI
- [ ] No console errors or warnings
- [ ] Responsive on mobile (< 768px width)
- [ ] Responsive on tablet (768-1024px)
- [ ] Responsive on desktop (> 1024px)

**Test Responsiveness:**
```bash
# Open DevTools (F12) and toggle device toolbar
# Test on: iPhone 12, iPad, Desktop 1920x1080
```

---

## 8. Browser Compatibility

Test on:
- [ ] Chrome/Edge (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Mobile Chrome
- [ ] Mobile Safari

---

## 9. Deployment Verification

### 9.1 Environment Variables
Verify `.env` file contains:
```
MONGODB_URI=mongodb://...
JWT_SECRET=your_secret_key
NODE_ENV=production
PORT=5000
```

### 9.2 Production Build
```bash
cd frontend
npm run build
# Check dist/ folder for bundle
```

### 9.3 Server Restart
```bash
cd backend
npm run start
# Verify: 🚀 Server running on port 5000
```

---

## 10. Troubleshooting

### Issue: "Cannot find module 'express-validator'"
**Solution:** Run `npm install` in backend directory

### Issue: "MongoDB connection failed"
**Solution:** Verify MONGODB_URI in .env and MongoDB is running

### Issue: "Templates not loading on frontend"
**Solution:**
1. Check browser console for errors (F12)
2. Check backend server logs
3. Verify services route is registered in server.js
4. Check API endpoint in component (should be /api/services/...)

### Issue: "Guide booking returns 401"
**Solution:**
1. Verify JWT token is valid (not expired)
2. Check Authorization header format: `Bearer TOKEN`
3. Verify user exists in database

### Issue: "CORS error in browser"
**Solution:**
1. Verify CORS is enabled in server.js
2. Check frontend API base URL matches backend URL

---

## 11. Final Sign-Off

Complete all checks below before marking features as "ready":

### Functionality ✅
- [ ] All 19 endpoints return correct responses
- [ ] All validation rules work correctly
- [ ] Error messages are user-friendly
- [ ] No unhandled exceptions in server logs

### Frontend ✅
- [ ] Components render without errors
- [ ] All buttons are clickable and functional
- [ ] Forms validate input correctly
- [ ] Success/error messages display properly

### Data Integrity ✅
- [ ] Bookings save correctly to database
- [ ] Reviews update guide ratings accurately
- [ ] Cancellations update status properly
- [ ] No duplicate bookings created

### Performance ✅
- [ ] No slow API endpoints
- [ ] Frontend loads quickly
- [ ] Images load optimally
- [ ] No memory leaks

### Security ✅
- [ ] Protected routes require auth
- [ ] User can only access own bookings
- [ ] Input validation prevents injection
- [ ] JWT tokens expire properly

---

## Support Commands

```bash
# Check server status
curl http://localhost:5000/api/health

# View server logs
npm run dev  # Shows real-time logs

# Test database connection
mongosh --eval "db.adminCommand('ping')"

# Clear database (development only)
npm run seed  # Re-seeds initial data

# Count documents
mongosh --eval "db.triptemplates.countDocuments()"
mongosh --eval "db.tourguides.countDocuments()"
mongosh --eval "db.guidebookings.countDocuments()"
```

---

## Success Metrics

Track these metrics post-deployment:

- **API Uptime:** Should be 99%+
- **Response Time:** Average < 500ms
- **Error Rate:** < 1% of requests
- **User Satisfaction:** Guides feature adoption
- **Booking Conversion:** Track completed bookings vs. started

---

## Next Steps After Verification

1. ✅ All tests pass → Ready for staging
2. ✅ Staging tests pass → Ready for production
3. ✅ Production deployment → Monitor for 24hrs
4. ✅ No critical issues → Mark as stable
5. 📈 Collect user feedback → Plan improvements

---

**Last Updated:** March 30, 2026  
**Status:** Ready for Testing  
**Tested By:** [Your Name]  
**Sign-off Date:** ___________

