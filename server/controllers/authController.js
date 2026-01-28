/**
 * Authentication Controller
 * 
 * Handles user registration and login for all roles:
 * - Student: Basic registration
 * - UMKM: Registration with KTP upload (requires admin approval)
 * - Admin: Created manually in database
 * 
 * Key Business Logic:
 * - UMKM users cannot login until isApproved is true
 * - Passwords are hashed by the User model pre-save hook
 * - JWT tokens are issued on successful login
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { bufferToBase64 } = require('../middleware/uploadMiddleware');

/**
 * Generate JWT token for authenticated user
 * @param {string} userId - User's MongoDB _id
 * @returns {string} - JWT token
 */
const generateToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

/**
 * @desc    Register a new user (Student or UMKM)
 * @route   POST /api/auth/register
 * @access  Public
 * 
 * For Student: { name, email, password, phone }
 * For UMKM: { name, email, password, phone, role: 'umkm', businessName, address } + ktpImage file
 */
const register = async (req, res) => {
    try {
        const { name, email, password, phone, role, businessName, address } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email is already registered.'
            });
        }

        // Build user data object
        const userData = {
            name,
            email: email.toLowerCase(),
            password,
            phone,
            role: role || 'student'
        };

        // Handle UMKM-specific registration
        if (role === 'umkm') {
            // Validate required UMKM fields
            if (!businessName) {
                return res.status(400).json({
                    success: false,
                    message: 'Business name is required for UMKM registration.'
                });
            }

            // Check if KTP image was uploaded
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'KTP image is required for UMKM registration.'
                });
            }

            userData.businessName = businessName;
            userData.address = address;
            userData.ktpImage = bufferToBase64(req.file);
            userData.isApproved = false; // UMKM must be approved by admin
        }

        // Create the user (password is hashed by model pre-save hook)
        const user = await User.create(userData);

        // Prepare response based on role
        const responseData = {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone
        };

        if (user.role === 'umkm') {
            responseData.businessName = user.businessName;
            responseData.isApproved = user.isApproved;
        }

        // For UMKM, don't issue token yet (must wait for approval)
        if (user.role === 'umkm') {
            return res.status(201).json({
                success: true,
                message: 'UMKM registration successful. Please wait for admin approval before logging in.',
                user: responseData
            });
        }

        // For students, issue token immediately
        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            message: 'Registration successful.',
            token,
            user: responseData
        });

    } catch (error) {
        console.error('Registration Error:', error);

        // Handle validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: messages.join(', ')
            });
        }

        // Handle duplicate key error
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Email is already registered.'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error during registration.'
        });
    }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 * 
 * Body: { email, password }
 * 
 * Business Logic:
 * - UMKM users cannot login until approved by admin
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password.'
            });
        }

        // Find user and include password for comparison
        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        // Check password
        const isPasswordMatch = await user.comparePassword(password);

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        /**
         * BUSINESS LOGIC: UMKM Approval Check
         * UMKM users cannot login until an admin approves their account
         */
        if (user.role === 'umkm' && !user.isApproved) {
            return res.status(403).json({
                success: false,
                message: 'Your UMKM account is pending approval. Please wait for admin verification.'
            });
        }

        // Generate token
        const token = generateToken(user._id);

        // Prepare response data
        const responseData = {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone
        };

        if (user.role === 'umkm') {
            responseData.businessName = user.businessName;
            responseData.address = user.address;
            responseData.isApproved = user.isApproved;
            responseData.isOpen = user.isOpen;
        }

        res.status(200).json({
            success: true,
            message: 'Login successful.',
            token,
            user: responseData
        });

    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login.'
        });
    }
};

/**
 * @desc    Get current logged in user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error('Get Profile Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching profile.'
        });
    }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/me
 * @access  Private
 */
const updateProfile = async (req, res) => {
    try {
        const { name, phone, address, businessName } = req.body;

        // Fields that can be updated
        const updateData = {};
        if (name) updateData.name = name;
        if (phone) updateData.phone = phone;
        if (address) updateData.address = address;
        if (address) updateData.address = address;
        if (businessName && req.user.role === 'umkm') {
            updateData.businessName = businessName;

            // Payment info updates (UMKM only)
            const { bankName, accountNumber } = req.body;
            if (bankName) updateData.bankName = bankName;
            if (accountNumber) updateData.accountNumber = accountNumber;
        }

        // Handle file uploads (Cover, Profile, QRIS)
        // Note: uploadProfileUpdate uses .fields(), so files are in req.files
        if (req.files) {
            if (req.files.coverImage) {
                updateData.coverImage = bufferToBase64(req.files.coverImage[0]);
            }
            if (req.files.qrisImage) {
                updateData.qrisImage = bufferToBase64(req.files.qrisImage[0]);
            }
        }
        // Fallback for single file upload middleware if used elsewhere or legacy
        else if (req.file) {
            if (req.file.fieldname === 'coverImage') {
                updateData.coverImage = bufferToBase64(req.file);
            } else if (req.file.fieldname === 'qrisImage') {
                updateData.qrisImage = bufferToBase64(req.file);
            }
        }

        const user = await User.findByIdAndUpdate(
            req.userId,
            updateData,
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully.',
            user
        });

    } catch (error) {
        console.error('Update Profile Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error updating profile.'
        });
    }
};

/**
 * @desc    Toggle UMKM open/closed status
 * @route   PUT /api/auth/toggle-open
 * @access  Private (UMKM only)
 */
const toggleOpenStatus = async (req, res) => {
    try {
        const user = await User.findById(req.userId);

        if (!user || user.role !== 'umkm') {
            return res.status(403).json({
                success: false,
                message: 'Only UMKM vendors can toggle open status.'
            });
        }

        user.isOpen = !user.isOpen;
        await user.save();

        res.status(200).json({
            success: true,
            message: user.isOpen ? 'Your store is now OPEN.' : 'Your store is now CLOSED.',
            isOpen: user.isOpen
        });

    } catch (error) {
        console.error('Toggle Open Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error toggling open status.'
        });
    }
};

module.exports = {
    register,
    login,
    getMe,
    updateProfile,
    toggleOpenStatus
};
