/**
 * Menu Model - Mongoose Schema
 * 
 * Represents food items offered by UMKM vendors.
 * Each menu item belongs to a specific UMKM (vendor).
 * 
 * Key Features:
 * - dailyStock: Tracks available quantity, decremented when orders are placed
 * - isAvailable: Manual toggle for vendors to hide items
 * - category: For filtering/organizing menu items
 */

const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema({
    // Reference to the UMKM vendor who owns this menu item
    umkmId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Menu must belong to an UMKM vendor'],
        index: true
    },

    name: {
        type: String,
        required: [true, 'Menu item name is required'],
        trim: true,
        maxlength: [100, 'Name cannot exceed 100 characters']
    },

    description: {
        type: String,
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters']
    },

    price: {
        type: Number,
        required: [true, 'Price is required'],
        min: [0, 'Price cannot be negative']
    },

    // Path to uploaded menu item image
    image: {
        type: String,
        default: null
    },

    // Category for filtering (e.g., 'makanan', 'minuman', 'snack')
    category: {
        type: String,
        trim: true,
        lowercase: true,
        default: 'lainnya'
    },

    /**
     * DAILY STOCK - CRUCIAL FOR INVENTORY MANAGEMENT
     * 
     * This field tracks how many units are available for ordering.
     * When a student places an order:
     * 1. Backend checks if dailyStock >= requested quantity
     * 2. If valid, dailyStock is decremented atomically
     * 3. If insufficient, order is rejected
     * 
     * Vendors should reset this daily or as needed.
     */
    dailyStock: {
        type: Number,
        required: [true, 'Daily stock is required'],
        min: [0, 'Stock cannot be negative'],
        default: 0
    },

    // Manual availability toggle - vendor can hide items
    isAvailable: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// ======================
// INDEXES
// ======================

// Compound index for querying menus by UMKM and availability
menuSchema.index({ umkmId: 1, isAvailable: 1 });

// Index for category filtering
menuSchema.index({ category: 1 });

// Text index for search functionality
menuSchema.index({ name: 'text', description: 'text' });

// ======================
// VIRTUAL FIELDS
// ======================

/**
 * Check if item can be ordered (available AND has stock)
 */
menuSchema.virtual('canOrder').get(function () {
    return this.isAvailable && this.dailyStock > 0;
});

// ======================
// STATIC METHODS
// ======================

/**
 * Find all available menu items for a specific UMKM
 * @param {ObjectId} umkmId - The UMKM vendor ID
 * @returns {Promise<Menu[]>} - Array of available menu items
 */
menuSchema.statics.findAvailableByUMKM = function (umkmId) {
    return this.find({
        umkmId,
        isAvailable: true,
        dailyStock: { $gt: 0 }
    });
};

/**
 * Decrement stock for multiple menu items (used during order creation)
 * This method handles stock validation and atomic update
 * 
 * @param {Array} items - Array of { menuId, qty } objects
 * @returns {Promise<Object>} - Result with success status and details
 */
menuSchema.statics.decrementStock = async function (items) {
    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        const results = [];

        for (const item of items) {
            // Find and update atomically, only if sufficient stock
            const menu = await this.findOneAndUpdate(
                {
                    _id: item.menuId,
                    dailyStock: { $gte: item.qty } // Only update if stock is sufficient
                },
                {
                    $inc: { dailyStock: -item.qty } // Decrement stock
                },
                {
                    new: true,
                    session
                }
            );

            if (!menu) {
                // Stock insufficient or item not found
                await session.abortTransaction();

                // Find the menu to get current stock for error message
                const currentMenu = await this.findById(item.menuId);

                return {
                    success: false,
                    error: currentMenu
                        ? `Insufficient stock for "${currentMenu.name}". Available: ${currentMenu.dailyStock}, Requested: ${item.qty}`
                        : `Menu item not found: ${item.menuId}`
                };
            }

            results.push(menu);
        }

        await session.commitTransaction();

        return { success: true, updatedMenus: results };

    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        session.endSession();
    }
};

/**
 * Restore stock when order is cancelled
 * @param {Array} items - Array of { menuId, qty } objects
 */
menuSchema.statics.restoreStock = async function (items) {
    const bulkOps = items.map(item => ({
        updateOne: {
            filter: { _id: item.menuId },
            update: { $inc: { dailyStock: item.qty } }
        }
    }));

    return this.bulkWrite(bulkOps);
};

const Menu = mongoose.model('Menu', menuSchema);

module.exports = Menu;
