/**
 * Order Model - Mongoose Schema
 * 
 * Represents a food order placed by a student to a specific UMKM vendor.
 * 
 * KEY DESIGN DECISION: Embedded Items
 * The 'items' array embeds name and price directly instead of just referencing menuId.
 * This preserves historical accuracy - if a menu item's price changes after an order
 * is placed, the order record still shows the original price paid.
 * 
 * Order Status Workflow:
 * 1. pending_payment - Order created, awaiting payment proof
 * 2. paid - Student uploaded payment proof
 * 3. processing - UMKM verified payment and is preparing food
 * 4. ready - Food is ready for pickup/delivery (optional intermediate state)
 * 5. delivering - Food is being delivered (if applicable)
 * 6. completed - Order fulfilled
 * 7. cancelled - Order cancelled (stock restored)
 */

const mongoose = require('mongoose');

// Sub-schema for embedded order items
const orderItemSchema = new mongoose.Schema({
    menuId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Menu',
        required: true
    },
    // EMBEDDED FIELDS - Preserve historical data
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    qty: {
        type: Number,
        required: true,
        min: [1, 'Quantity must be at least 1']
    },
    // Computed subtotal for this item
    subtotal: {
        type: Number,
        required: true
    }
}, { _id: false }); // Don't create _id for subdocuments

const orderSchema = new mongoose.Schema({
    // Student who placed the order
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Order must have a student'],
        index: true
    },

    // UMKM vendor receiving the order
    umkmId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Order must have an UMKM vendor'],
        index: true
    },

    /**
     * ORDER ITEMS - Embedded with historical data
     * Each item contains:
     * - menuId: Reference to original menu item
     * - name: Menu item name AT TIME OF ORDER
     * - price: Price AT TIME OF ORDER
     * - qty: Quantity ordered
     * - subtotal: price * qty
     */
    items: {
        type: [orderItemSchema],
        validate: {
            validator: function (items) {
                return items && items.length > 0;
            },
            message: 'Order must have at least one item'
        }
    },

    // Total amount for the entire order
    totalAmount: {
        type: Number,
        required: true,
        min: [0, 'Total amount cannot be negative']
    },

    /**
     * PAYMENT PROOF - Hybrid payment system
     * Student transfers money externally (Bank/QRIS) and uploads
     * a screenshot of the receipt. Vendor verifies manually.
     */
    paymentProofImage: {
        type: String,
        default: null
    },

    /**
     * ORDER STATUS - Workflow states
     * See file header for detailed workflow description
     */
    status: {
        type: String,
        enum: {
            values: ['pending_payment', 'paid', 'processing', 'ready', 'delivering', 'completed', 'cancelled'],
            message: 'Invalid order status'
        },
        default: 'pending_payment',
        index: true
    },

    // Optional notes from student (e.g., "no spicy", "extra sauce")
    notes: {
        type: String,
        trim: true,
        maxlength: [500, 'Notes cannot exceed 500 characters']
    },

    // Reason for cancellation (if cancelled)
    cancellationReason: {
        type: String,
        trim: true
    },

    // Timestamp when payment was verified
    paidAt: {
        type: Date
    },

    // Timestamp when order was completed
    completedAt: {
        type: Date
    }

}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// ======================
// INDEXES
// ======================

// Compound index for student order history
orderSchema.index({ studentId: 1, createdAt: -1 });

// Compound index for UMKM order management
orderSchema.index({ umkmId: 1, status: 1 });

// Index for finding orders by status
orderSchema.index({ status: 1, createdAt: -1 });

// ======================
// VIRTUAL FIELDS
// ======================

/**
 * Generate a human-readable order number
 * Format: ORD-{last 6 chars of _id}
 */
orderSchema.virtual('orderNumber').get(function () {
    return `ORD-${this._id.toString().slice(-6).toUpperCase()}`;
});

/**
 * Check if order can be cancelled
 * Only pending_payment and paid orders can be cancelled
 */
orderSchema.virtual('canCancel').get(function () {
    return ['pending_payment', 'paid'].includes(this.status);
});

// ======================
// INSTANCE METHODS
// ======================

/**
 * Update order status with validation
 * @param {string} newStatus - The new status to set
 * @returns {Promise<Order>} - Updated order
 */
orderSchema.methods.updateStatus = async function (newStatus) {
    // Define valid status transitions
    const validTransitions = {
        'pending_payment': ['paid', 'cancelled'],
        'paid': ['processing', 'cancelled'],
        'processing': ['ready', 'delivering', 'completed', 'cancelled'],
        'ready': ['delivering', 'completed'],
        'delivering': ['completed'],
        'completed': [],
        'cancelled': []
    };

    const allowedNextStatuses = validTransitions[this.status];

    if (!allowedNextStatuses.includes(newStatus)) {
        throw new Error(`Cannot transition from "${this.status}" to "${newStatus}"`);
    }

    this.status = newStatus;

    // Set timestamps for specific statuses
    if (newStatus === 'processing') {
        this.paidAt = new Date();
    } else if (newStatus === 'completed') {
        this.completedAt = new Date();
    }

    return this.save();
};

// ======================
// STATIC METHODS
// ======================

/**
 * Get order statistics for an UMKM vendor
 * @param {ObjectId} umkmId - The UMKM vendor ID
 * @returns {Promise<Object>} - Statistics object
 */
orderSchema.statics.getUMKMStats = async function (umkmId) {
    const stats = await this.aggregate([
        { $match: { umkmId: new mongoose.Types.ObjectId(umkmId) } },
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 },
                totalAmount: { $sum: '$totalAmount' }
            }
        }
    ]);

    return stats.reduce((acc, stat) => {
        acc[stat._id] = { count: stat.count, totalAmount: stat.totalAmount };
        return acc;
    }, {});
};

/**
 * Get today's orders for an UMKM vendor
 * @param {ObjectId} umkmId - The UMKM vendor ID
 * @returns {Promise<Order[]>} - Today's orders
 */
orderSchema.statics.getTodaysOrders = function (umkmId) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    return this.find({
        umkmId,
        createdAt: { $gte: startOfDay }
    })
        .populate('studentId', 'name phone')
        .sort({ createdAt: -1 });
};

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
