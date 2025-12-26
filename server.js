require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Import database
const db = require('./models');

// Import routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Middleware
app.use(cors({
  origin: true, // Allow all origins in development
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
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

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
const isVercel = process.env.VERCEL === '1';

// For Vercel serverless, we export the app without calling listen
// For local development, we sync database and start the server
if (!isVercel) {
  // Sync database and start server (development only)
  db.sequelize.sync({ alter: true })
    .then(() => {
      console.log('Database synced successfully');
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server is running on http://0.0.0.0:${PORT}`);
        console.log(`Accessible from network at http://192.168.1.66:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to sync database:', err);
    });
} else {
  // For Vercel: Test database connection without sync
  db.sequelize.authenticate()
    .then(() => {
      console.log('Database connection established');
    })
    .catch((err) => {
      console.error('Failed to connect to database:', err);
    });
}

// Export for Vercel
module.exports = app;

