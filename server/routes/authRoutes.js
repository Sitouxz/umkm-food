/**
 * Authentication Routes
 * 
 * POST /api/auth/register - Register new user (student or UMKM)
 * POST /api/auth/login - Login user
 * GET /api/auth/me - Get current user profile
 * PUT /api/auth/me - Update user profile
 * PUT /api/auth/toggle-open - Toggle UMKM open/closed status
 */

const express = require('express');
const router = express.Router();

const {
    register,
    login,
    getMe,
    updateProfile,
    toggleOpenStatus
} = require('../controllers/authController');

const authMiddleware = require('../middleware/authMiddleware');
const { uploadKTP, uploadProfileUpdate } = require('../middleware/uploadMiddleware');
const { umkmOnly } = require('../middleware/roleMiddleware');

// Public routes
router.post('/register', uploadKTP, register);
router.post('/login', login);

// Protected routes (require authentication)
router.get('/me', authMiddleware, getMe);
router.put('/me', authMiddleware, uploadProfileUpdate, updateProfile);
// Custom middleware to handle multiple profile uploads
// Note: This is now handled by uploadProfileUpdate imported from middleware



// UMKM-specific routes
router.put('/toggle-open', authMiddleware, umkmOnly, toggleOpenStatus);

module.exports = router;
