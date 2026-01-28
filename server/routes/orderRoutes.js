/**
 * Order Routes
 * 
 * POST /api/orders - Create new order (Student)
 * GET /api/orders/my-orders - Get student's orders
 * GET /api/orders/umkm-orders - Get UMKM's orders
 * GET /api/orders/umkm-stats - Get UMKM statistics
 * GET /api/orders/:id - Get single order
 * POST /api/orders/:id/payment-proof - Upload payment proof (Student)
 * PUT /api/orders/:id/status - Update order status (UMKM)
 * PUT /api/orders/:id/cancel - Cancel order
 */

const express = require('express');
const router = express.Router();

const {
    createOrder,
    uploadPaymentProof,
    updateOrderStatus,
    cancelOrder,
    getMyOrders,
    getUMKMOrders,
    getOrderById,
    getUMKMStats
} = require('../controllers/orderController');

const authMiddleware = require('../middleware/authMiddleware');
const { studentOnly, umkmOnly } = require('../middleware/roleMiddleware');
const { uploadPaymentProof: uploadPaymentProofMiddleware } = require('../middleware/uploadMiddleware');

// All routes require authentication
router.use(authMiddleware);

// Student routes
router.post('/', studentOnly, createOrder);
router.get('/my-orders', studentOnly, getMyOrders);
router.post('/:id/payment-proof', studentOnly, uploadPaymentProofMiddleware, uploadPaymentProof);

// UMKM routes
router.get('/umkm-orders', umkmOnly, getUMKMOrders);
router.get('/umkm-stats', umkmOnly, getUMKMStats);
router.put('/:id/status', umkmOnly, updateOrderStatus);

// Shared routes (Student or UMKM)
router.get('/:id', getOrderById);
router.put('/:id/cancel', cancelOrder);

module.exports = router;
