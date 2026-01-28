/**
 * User Model - Mongoose Schema
 * 
 * This schema handles three user roles:
 * 1. Student - Can browse menus and place orders
 * 2. UMKM (Vendor) - Can manage menus and process orders (requires admin approval)
 * 3. Admin - Can verify/approve UMKM vendors
 * 
 * UMKM-specific fields are only required when role is 'umkm'
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    // ======================
    // CORE USER FIELDS
    // ======================
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        maxlength: [100, 'Name cannot exceed 100 characters']
    },

    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email address'
        ]
    },

    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false // Don't include password in queries by default
    },

    role: {
        type: String,
        enum: {
            values: ['student', 'umkm', 'admin'],
            message: 'Role must be either student, umkm, or admin'
        },
        default: 'student'
    },

    phone: {
        type: String,
        trim: true,
        match: [/^[0-9+\-\s()]+$/, 'Please provide a valid phone number']
    },

    // ======================
    // UMKM-SPECIFIC FIELDS
    // These fields are only relevant when role === 'umkm'
    // ======================

    businessName: {
        type: String,
        trim: true,
        // Required only for UMKM users (validated in controller)
    },

    address: {
        type: String,
        trim: true,
    },

    coverImage: {
        type: String,
        default: null
    },

    // Start/End hours (optional, e.g. "08:00", "21:00")
    operatingHours: {
        start: String,
        end: String
    },

    // Payment Information
    bankName: {
        type: String,
        trim: true
    },
    accountNumber: {
        type: String,
        trim: true
    },
    qrisImage: {
        type: String // Path to uploaded QRIS image
    },

    // Path to uploaded KTP image for verification
    ktpImage: {
        type: String,
        // Required only for UMKM users (validated in controller)
    },

    // Admin approval status - UMKM cannot operate until approved
    isApproved: {
        type: Boolean,
        default: false
    },

    // Whether the UMKM is currently accepting orders
    isOpen: {
        type: Boolean,
        default: false
    },

    // Optional: QRIS/Bank account info for payment
    paymentInfo: {
        bankName: String,
        accountNumber: String,
        accountName: String,
        qrisImage: String
    }

}, {
    timestamps: true // Adds createdAt and updatedAt fields
});

// ======================
// INDEXES
// ======================

// Index for faster email lookups during login
userSchema.index({ email: 1 });

// Index for admin to find pending UMKM approvals
userSchema.index({ role: 1, isApproved: 1 });

// ======================
// PRE-SAVE MIDDLEWARE
// Hash password before saving
// ======================

userSchema.pre('save', async function (next) {
    // Only hash the password if it's modified (or new)
    if (!this.isModified('password')) {
        return next();
    }

    try {
        // Generate salt and hash password
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// ======================
// INSTANCE METHODS
// ======================

/**
 * Compare entered password with hashed password in database
 * @param {string} enteredPassword - Plain text password to compare
 * @returns {Promise<boolean>} - True if passwords match
 */
userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

/**
 * Check if UMKM user is allowed to operate
 * @returns {boolean} - True if UMKM is approved and open
 */
userSchema.methods.canAcceptOrders = function () {
    return this.role === 'umkm' && this.isApproved && this.isOpen;
};

// ======================
// STATIC METHODS
// ======================

/**
 * Find all pending UMKM registrations awaiting approval
 * @returns {Promise<User[]>} - Array of pending UMKM users
 */
userSchema.statics.findPendingUMKMs = function () {
    return this.find({
        role: 'umkm',
        isApproved: false
    }).select('-password');
};

/**
 * Find all approved and active UMKM vendors
 * @returns {Promise<User[]>} - Array of active UMKM users
 */
userSchema.statics.findActiveUMKMs = function () {
    return this.find({
        role: 'umkm',
        isApproved: true,
        isOpen: true
    }).select('name businessName address');
};

const User = mongoose.model('User', userSchema);

module.exports = User;
