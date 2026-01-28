/**
 * Order Controller
 * 
 * Handles the complete order lifecycle:
 * 1. Create order (with stock validation and atomic decrement)
 * 2. Upload payment proof
 * 3. Update order status (UMKM workflow)
 * 4. Cancel order (with stock restoration)
 * 
 * KEY BUSINESS LOGIC:
 * - Stock is decremented IMMEDIATELY when order is created
 * - Stock is restored if order is cancelled
 * - Order items embed name/price at time of order for historical accuracy
 */

const Order = require('../models/Order');
const Menu = require('../models/Menu');
const User = require('../models/User');
const { bufferToBase64 } = require('../middleware/uploadMiddleware');

/**
 * @desc    Create a new order
 * @route   POST /api/orders
 * @access  Private (Student only)
 * 
 * Body: {
 *   umkmId: string,
 *   items: [{ menuId: string, qty: number }],
 *   notes?: string
 * }
 * 
 * CRITICAL LOGIC:
 * 1. Validate UMKM is open
 * 2. Validate all menu items exist and have sufficient stock
 * 3. Atomically decrement stock for all items
 * 4. Create order with embedded item details
 */
const createOrder = async (req, res) => {
    try {
        const { umkmId, items, notes } = req.body;

        // ======================
        // VALIDATION
        // ======================

        if (!umkmId || !items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'UMKM ID and at least one item are required.'
            });
        }

        // Check if UMKM exists, is approved, and is open
        const umkm = await User.findOne({
            _id: umkmId,
            role: 'umkm',
            isApproved: true
        });

        if (!umkm) {
            return res.status(404).json({
                success: false,
                message: 'UMKM vendor not found or not approved.'
            });
        }

        if (!umkm.isOpen) {
            return res.status(400).json({
                success: false,
                message: 'This UMKM is currently closed and not accepting orders.'
            });
        }

        // ======================
        // FETCH MENU ITEMS AND BUILD ORDER
        // ======================

        const menuIds = items.map(item => item.menuId);
        const menus = await Menu.find({
            _id: { $in: menuIds },
            umkmId,
            isAvailable: true
        });

        // Verify all requested items exist
        if (menus.length !== items.length) {
            return res.status(400).json({
                success: false,
                message: 'One or more menu items are not available.'
            });
        }

        // Create a map for quick lookup
        const menuMap = new Map(menus.map(m => [m._id.toString(), m]));

        // Build order items with embedded data and calculate totals
        const orderItems = [];
        let totalAmount = 0;

        for (const item of items) {
            const menu = menuMap.get(item.menuId);

            if (!menu) {
                return res.status(400).json({
                    success: false,
                    message: `Menu item ${item.menuId} not found.`
                });
            }

            // Validate quantity
            const qty = parseInt(item.qty);
            if (!qty || qty < 1) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid quantity for ${menu.name}.`
                });
            }

            /**
             * STOCK VALIDATION
             * Check if sufficient stock BEFORE attempting to decrement
             */
            if (menu.dailyStock < qty) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for "${menu.name}". Available: ${menu.dailyStock}, Requested: ${qty}`
                });
            }

            const subtotal = menu.price * qty;

            // Embed menu data for historical accuracy
            orderItems.push({
                menuId: menu._id,
                name: menu.name,      // Embedded - won't change if menu is edited later
                price: menu.price,    // Embedded - preserves price at time of order
                qty: qty,
                subtotal: subtotal
            });

            totalAmount += subtotal;
        }

        // ======================
        // ATOMIC STOCK DECREMENT
        // ======================

        /**
         * Use the Menu model's static method to atomically decrement stock
         * This handles concurrency - if two orders come in simultaneously,
         * only one will succeed if stock is limited
         */
        const stockResult = await Menu.decrementStock(
            items.map(item => ({
                menuId: item.menuId,
                qty: parseInt(item.qty)
            }))
        );

        if (!stockResult.success) {
            return res.status(400).json({
                success: false,
                message: stockResult.error
            });
        }

        // ======================
        // CREATE ORDER
        // ======================

        const order = await Order.create({
            studentId: req.userId,
            umkmId,
            items: orderItems,
            totalAmount,
            notes,
            status: 'pending_payment'
        });

        // Populate student and umkm info for response
        await order.populate([
            { path: 'studentId', select: 'name email phone' },
            { path: 'umkmId', select: 'businessName' }
        ]);

        res.status(201).json({
            success: true,
            message: 'Order created successfully. Please upload payment proof.',
            order
        });

    } catch (error) {
        console.error('Create Order Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error creating order.'
        });
    }
};

/**
 * @desc    Upload payment proof image
 * @route   POST /api/orders/:id/payment-proof
 * @access  Private (Order owner only)
 * 
 * This updates the order status from 'pending_payment' to 'paid'
 */
const uploadPaymentProof = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found.'
            });
        }

        // Verify ownership
        if (order.studentId.toString() !== req.userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to update this order.'
            });
        }

        // Check order status
        if (order.status !== 'pending_payment') {
            return res.status(400).json({
                success: false,
                message: `Cannot upload payment proof. Order status is: ${order.status}`
            });
        }

        // Check if file was uploaded
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Payment proof image is required.'
            });
        }

        // Update order with payment proof and change status
        order.paymentProofImage = bufferToBase64(req.file);
        order.status = 'paid';
        await order.save();

        res.status(200).json({
            success: true,
            message: 'Payment proof uploaded successfully. Waiting for vendor verification.',
            order
        });

    } catch (error) {
        console.error('Upload Payment Proof Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error uploading payment proof.'
        });
    }
};

/**
 * @desc    Update order status (UMKM workflow)
 * @route   PUT /api/orders/:id/status
 * @access  Private (UMKM owner only)
 * 
 * Body: { status: string }
 * 
 * Valid transitions (enforced by Order model):
 * paid -> processing -> ready -> delivering -> completed
 */
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'New status is required.'
            });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found.'
            });
        }

        // Verify UMKM ownership
        if (order.umkmId.toString() !== req.userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to update this order.'
            });
        }

        // Use the model's status update method (validates transitions)
        try {
            await order.updateStatus(status);
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        res.status(200).json({
            success: true,
            message: `Order status updated to: ${status}`,
            order
        });

    } catch (error) {
        console.error('Update Order Status Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error updating order status.'
        });
    }
};

/**
 * @desc    Cancel order (with stock restoration)
 * @route   PUT /api/orders/:id/cancel
 * @access  Private (Order owner or UMKM)
 * 
 * Body: { reason?: string }
 */
const cancelOrder = async (req, res) => {
    try {
        const { reason } = req.body;
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found.'
            });
        }

        // Check authorization (student or UMKM can cancel)
        const isStudent = order.studentId.toString() === req.userId.toString();
        const isUMKM = order.umkmId.toString() === req.userId.toString();

        if (!isStudent && !isUMKM) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to cancel this order.'
            });
        }

        // Check if order can be cancelled
        if (!['pending_payment', 'paid'].includes(order.status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot cancel order. Order status is: ${order.status}`
            });
        }

        /**
         * RESTORE STOCK
         * When order is cancelled, return the stock to inventory
         */
        await Menu.restoreStock(
            order.items.map(item => ({
                menuId: item.menuId,
                qty: item.qty
            }))
        );

        // Update order status
        order.status = 'cancelled';
        order.cancellationReason = reason || 'Cancelled by user';
        await order.save();

        res.status(200).json({
            success: true,
            message: 'Order cancelled successfully. Stock has been restored.',
            order
        });

    } catch (error) {
        console.error('Cancel Order Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error cancelling order.'
        });
    }
};

/**
 * @desc    Get orders for logged-in student
 * @route   GET /api/orders/my-orders
 * @access  Private (Student only)
 */
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ studentId: req.userId })
            .populate('umkmId', 'businessName')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            orders,
            count: orders.length
        });

    } catch (error) {
        console.error('Get My Orders Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching orders.'
        });
    }
};

/**
 * @desc    Get orders for UMKM vendor
 * @route   GET /api/orders/umkm-orders
 * @access  Private (UMKM only)
 */
const getUMKMOrders = async (req, res) => {
    try {
        const { status } = req.query;

        const query = { umkmId: req.userId };
        if (status) {
            query.status = status;
        }

        const orders = await Order.find(query)
            .populate('studentId', 'name phone')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            orders,
            count: orders.length
        });

    } catch (error) {
        console.error('Get UMKM Orders Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching orders.'
        });
    }
};

/**
 * @desc    Get single order details
 * @route   GET /api/orders/:id
 * @access  Private (Order owner or UMKM)
 */
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('studentId', 'name email phone')
            .populate('umkmId', 'businessName address paymentInfo');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found.'
            });
        }

        // Check authorization
        const isStudent = order.studentId._id.toString() === req.userId.toString();
        const isUMKM = order.umkmId._id.toString() === req.userId.toString();

        if (!isStudent && !isUMKM) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to view this order.'
            });
        }

        res.status(200).json({
            success: true,
            order
        });

    } catch (error) {
        console.error('Get Order Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching order.'
        });
    }
};

/**
 * @desc    Get UMKM order statistics
 * @route   GET /api/orders/umkm-stats
 * @access  Private (UMKM only)
 */
const getUMKMStats = async (req, res) => {
    try {
        const stats = await Order.getUMKMStats(req.userId);
        const todaysOrders = await Order.getTodaysOrders(req.userId);

        res.status(200).json({
            success: true,
            stats,
            todaysOrders,
            todaysOrderCount: todaysOrders.length
        });

    } catch (error) {
        console.error('Get UMKM Stats Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching statistics.'
        });
    }
};

module.exports = {
    createOrder,
    uploadPaymentProof,
    updateOrderStatus,
    cancelOrder,
    getMyOrders,
    getUMKMOrders,
    getOrderById,
    getUMKMStats
};
