const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const tripRoutes = require('./routes/trips');
const placeRoutes = require('./routes/places');
const expenseRoutes = require('./routes/expenses');
const weatherRoutes = require('./routes/weather');
const reviewRoutes = require('./routes/reviews');
const photoRoutes = require('./routes/photos');
const notificationRoutes = require('./routes/notifications');
const collaborationRoutes = require('./routes/collaboration');
const aiRoutes = require('./routes/ai');
const expenseSplitRoutes = require('./routes/expenseSplit');
const servicesRoutes = require('./routes/services');
const visaRoutes = require('./routes/visa');
const destinationRoutes = require('./routes/destinations');
const imageRoutes = require('./routes/images');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serve static files (images, etc.)

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/places', placeRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/photos', photoRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/collaboration', collaborationRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/expense-split', expenseSplitRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/visa', visaRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/images', imageRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Smart Travel Assistant API is running!' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

module.exports = app;
