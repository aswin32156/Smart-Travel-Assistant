# 🌍 Smart Travel Assistant Application

A comprehensive full-stack travel planning application that helps users plan trips, discover places, track expenses, and access trip information offline.

## ✨ Features

### 🔷 User Module
- User registration and authentication (JWT-based)
- Profile management
- Travel preferences settings (budget, travel style, food, accommodation)
- Favorite places collection
- Emergency contacts management
- Trip history

### 🔷 Smart Trip Planner (Core Feature)
- Auto-generated day-wise itineraries
- Intelligent activity scheduling
- Distance and travel time estimation
- Cost breakdown and budgeting
- Multiple travel modes support
- Trip notes and customization

### 🔷 Place Recommendation System
- Budget-based filtering
- Category-based filtering (Temple, Beach, Hill Station, etc.)
- Rating-based sorting
- Popularity ranking
- Personalized recommendations based on user preferences

### 🔷 Expense & Budget Tracker
- Add and categorize expenses
- Visual reports (Pie charts, Bar graphs)
- Budget alerts when exceeding limits
- Category breakdown (Food, Transport, Stay, Activities, Shopping)
- Daily spending analysis

### 🔷 Offline Travel Assistant
- Save trips for offline access
- Emergency contacts always available
- Trip itineraries accessible offline
- Local storage synchronization

## 🛠️ Tech Stack

### Frontend
- **React.js** - UI library
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Chart.js** - Data visualization
- **Lucide React** - Icons
- **Axios** - HTTP client
- **Vite** - Build tool

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing

## 📁 Project Structure

```
smart-travel-assistant/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Trip.js
│   │   ├── Place.js
│   │   └── Expense.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── trips.js
│   │   ├── places.js
│   │   └── expenses.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── seed.js
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── Footer.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── TripPlanner.jsx
│   │   │   ├── TripDetails.jsx
│   │   │   ├── Budget.jsx
│   │   │   ├── Places.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── OfflineTrips.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone/Navigate to the project**
   ```bash
   cd smart-travel-assistant
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   ```

3. **Configure Environment Variables**
   
   Edit `.env` file in backend folder:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/smart_travel_assistant
   JWT_SECRET=your_super_secret_jwt_key_change_in_production
   JWT_EXPIRE=30d
   ```

4. **Seed Database (Optional)**
   ```bash
   npm run seed
   # or
   node seed.js
   ```

5. **Start Backend Server**
   ```bash
   npm run dev
   # or
   npm start
   ```

6. **Setup Frontend (in new terminal)**
   ```bash
   cd ../frontend
   npm install
   ```

7. **Start Frontend**
   ```bash
   npm run dev
   ```

8. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 📱 Application Pages

### Home Page
- Hero section with search
- Features overview
- Popular destinations
- How it works section

### Dashboard
- Upcoming trips overview
- Budget summary
- Recommended places
- Quick actions

### Trip Planner
- Destination selection
- Date picker
- Budget input
- Trip type selection
- Travel mode preference
- Auto-generated itinerary

### Trip Details
- Day-wise itinerary
- Activities, meals, transport
- Budget overview
- Trip notes
- Offline save option

### Budget Tracker
- Add expenses
- Category breakdown (Pie chart)
- Daily spending (Bar chart)
- Budget alerts
- Recent expenses list

### Places
- Search and filter places
- Category pills
- Budget filters
- Rating filters
- Favorite places

### Profile
- Personal information
- Travel preferences
- Emergency contacts

### Offline Trips
- Saved trips list
- Emergency numbers
- Personal contacts

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Users
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/preferences` - Update preferences
- `GET /api/users/dashboard` - Get dashboard data
- `POST /api/users/favorites/:placeId` - Add favorite
- `DELETE /api/users/favorites/:placeId` - Remove favorite

### Trips
- `POST /api/trips` - Create trip with auto itinerary
- `GET /api/trips` - Get all user trips
- `GET /api/trips/:id` - Get single trip
- `PUT /api/trips/:id` - Update trip
- `DELETE /api/trips/:id` - Delete trip
- `PUT /api/trips/:id/offline` - Save for offline

### Places
- `GET /api/places` - Get places with filters
- `GET /api/places/recommendations` - Get personalized recommendations
- `GET /api/places/popular` - Get popular places
- `GET /api/places/categories` - Get categories
- `POST /api/places/:id/review` - Add review

### Expenses
- `POST /api/expenses` - Add expense
- `GET /api/expenses/trip/:tripId` - Get trip expenses
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

## 🎨 UI Components

The application uses a custom design system with:
- Primary colors (Blue shades)
- Secondary colors (Green shades)
- Accent colors (Amber/Orange)
- Custom button styles (`.btn-primary`, `.btn-secondary`, `.btn-outline`)
- Card components (`.card`)
- Form inputs (`.input`, `.label`)
- Badge styles (`.badge`)

## 🔐 Security Features

- Password hashing with bcrypt
- JWT authentication
- Protected routes
- Input validation
- CORS enabled

## 💡 Future Enhancements

- [ ] Real-time weather API integration
- [ ] Google Maps integration
- [ ] Social sharing features
- [ ] Group trip planning
- [ ] Trip reviews and ratings
- [ ] Push notifications
- [ ] PWA support for better offline experience
- [ ] Multi-language support

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Built with ❤️ for travelers everywhere
