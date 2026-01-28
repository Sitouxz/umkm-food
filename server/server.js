/**
 * UMKM Food Ordering System - Express Server Entry Point
 * 
 * This is the main server file that:
 * 1. Loads environment variables
 * 2. Connects to MongoDB
 * 3. Configures middleware (CORS, JSON parsing)
 * 4. Mounts all API routes
 * 5. Starts the Express server
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Import database connection
const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// ======================
// MIDDLEWARE CONFIGURATION
// ======================

// Enable CORS for frontend requests
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
}));

// Parse JSON request bodies (increased limit for base64 images)
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ======================
// API ROUTES
// ======================

// Authentication routes (register, login)
app.use('/api/auth', authRoutes);

// Menu routes (CRUD operations for menu items)
app.use('/api/menus', menuRoutes);

// Order routes (create, update status, payment proof)
app.use('/api/orders', orderRoutes);

// Admin routes (UMKM verification)
app.use('/api/admin', adminRoutes);

// ======================
// HEALTH CHECK ENDPOINT
// ======================

app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'UMKM Food Ordering API is running',
        timestamp: new Date().toISOString()
    });
});

// ======================
// ERROR HANDLING
// ======================

// 404 Handler - Route not found
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Server Error:', err);

    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// ======================
// START SERVER
// ======================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`
  ╔════════════════════════════════════════════════════════════╗
  ║   UMKM Food Ordering System API                            ║
  ║   Server running on port ${PORT}                              ║
  ║   Environment: ${process.env.NODE_ENV || 'development'}                            ║
  ╚════════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
