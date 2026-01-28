/**
 * Admin Routes
 * 
 * GET /api/admin/pending-umkms - Get pending UMKM registrations
 * GET /api/admin/all-umkms - Get all UMKMs
 * GET /api/admin/umkm/:id - Get UMKM details
 * PUT /api/admin/approve-umkm/:id - Approve UMKM
 * DELETE /api/admin/reject-umkm/:id - Reject UMKM
 * GET /api/admin/stats - Get system statistics
 */

const express = require('express');
const router = express.Router();

const {
    getPendingUMKMs,
    approveUMKM,
    rejectUMKM,
    getAllUMKMs,
    getSystemStats,
    getUMKMDetails
} = require('../controllers/adminController');

const authMiddleware = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

// All admin routes require authentication and admin role
router.use(authMiddleware);
router.use(adminOnly);

// UMKM management
router.get('/pending-umkms', getPendingUMKMs);
router.get('/all-umkms', getAllUMKMs);
router.get('/umkm/:id', getUMKMDetails);
router.put('/approve-umkm/:id', approveUMKM);
router.delete('/reject-umkm/:id', rejectUMKM);

// Statistics
router.get('/stats', getSystemStats);

module.exports = router;
