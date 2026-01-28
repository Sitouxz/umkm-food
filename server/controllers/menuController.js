/**
 * Menu Controller
 * 
 * CRUD operations for menu items.
 * Only UMKM vendors can manage their own menus.
 * 
 * Key Features:
 * - Stock management (dailyStock)
 * - Image upload for menu items
 * - Availability toggle
 */

const Menu = require('../models/Menu');
const User = require('../models/User');
const { bufferToBase64 } = require('../middleware/uploadMiddleware');

/**
 * @desc    Create a new menu item
 * @route   POST /api/menus
 * @access  Private (UMKM only)
 */
const createMenu = async (req, res) => {
    try {
        const { name, description, price, category, dailyStock, isAvailable } = req.body;

        // Build menu data
        const menuData = {
            umkmId: req.userId,
            name,
            description,
            price: parseFloat(price),
            category: category || 'lainnya',
            dailyStock: parseInt(dailyStock) || 0,
            isAvailable: isAvailable !== 'false' && isAvailable !== false
        };

        // Handle image upload
        if (req.file) {
            menuData.image = bufferToBase64(req.file);
        }

        const menu = await Menu.create(menuData);

        res.status(201).json({
            success: true,
            message: 'Menu item created successfully.',
            menu
        });

    } catch (error) {
        console.error('Create Menu Error:', error);

        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: messages.join(', ')
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error creating menu item.'
        });
    }
};

/**
 * @desc    Get all menus for a specific UMKM (public view)
 * @route   GET /api/menus/umkm/:umkmId
 * @access  Public
 */
const getMenusByUMKM = async (req, res) => {
    try {
        const { umkmId } = req.params;

        // Validate ObjectId
        if (!require('mongoose').isValidObjectId(umkmId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid UMKM ID.'
            });
        }

        // Check if UMKM exists and is approved
        const umkm = await User.findOne({
            _id: umkmId,
            role: 'umkm',
            isApproved: true
        }).select('businessName address isOpen coverImage');

        if (!umkm) {
            return res.status(404).json({
                success: false,
                message: 'UMKM vendor not found or not approved.'
            });
        }

        // Get available menus
        const menus = await Menu.find({
            umkmId,
            isAvailable: true
        }).sort({ category: 1, name: 1 });

        res.status(200).json({
            success: true,
            umkm,
            menus,
            count: menus.length
        });

    } catch (error) {
        console.error('Get Menus Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching menus.'
        });
    }
};

/**
 * @desc    Get all menus for logged-in UMKM (including unavailable)
 * @route   GET /api/menus/my-menus
 * @access  Private (UMKM only)
 */
const getMyMenus = async (req, res) => {
    try {
        const menus = await Menu.find({
            umkmId: req.userId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            menus,
            count: menus.length
        });

    } catch (error) {
        console.error('Get My Menus Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching your menus.'
        });
    }
};

/**
 * @desc    Get single menu item
 * @route   GET /api/menus/:id
 * @access  Public
 */
const getMenuById = async (req, res) => {
    try {
        const menu = await Menu.findById(req.params.id)
            .populate('umkmId', 'businessName address isOpen');

        if (!menu) {
            return res.status(404).json({
                success: false,
                message: 'Menu item not found.'
            });
        }

        res.status(200).json({
            success: true,
            menu
        });

    } catch (error) {
        console.error('Get Menu Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching menu item.'
        });
    }
};

/**
 * @desc    Update menu item
 * @route   PUT /api/menus/:id
 * @access  Private (UMKM owner only)
 */
const updateMenu = async (req, res) => {
    try {
        const { name, description, price, category, dailyStock, isAvailable } = req.body;

        // Find menu and verify ownership
        let menu = await Menu.findById(req.params.id);

        if (!menu) {
            return res.status(404).json({
                success: false,
                message: 'Menu item not found.'
            });
        }

        // Check if user owns this menu
        if (menu.umkmId.toString() !== req.userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to update this menu item.'
            });
        }

        // Build update data
        const updateData = {};
        if (name) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (price !== undefined) updateData.price = parseFloat(price);
        if (category) updateData.category = category;
        if (dailyStock !== undefined) updateData.dailyStock = parseInt(dailyStock);
        if (isAvailable !== undefined) {
            updateData.isAvailable = isAvailable !== 'false' && isAvailable !== false;
        }

        // Handle new image upload
        if (req.file) {
            updateData.image = bufferToBase64(req.file);
        }

        menu = await Menu.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Menu item updated successfully.',
            menu
        });

    } catch (error) {
        console.error('Update Menu Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error updating menu item.'
        });
    }
};

/**
 * @desc    Delete menu item
 * @route   DELETE /api/menus/:id
 * @access  Private (UMKM owner only)
 */
const deleteMenu = async (req, res) => {
    try {
        const menu = await Menu.findById(req.params.id);

        if (!menu) {
            return res.status(404).json({
                success: false,
                message: 'Menu item not found.'
            });
        }

        // Check if user owns this menu
        if (menu.umkmId.toString() !== req.userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to delete this menu item.'
            });
        }

        await menu.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Menu item deleted successfully.'
        });

    } catch (error) {
        console.error('Delete Menu Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error deleting menu item.'
        });
    }
};

/**
 * @desc    Update stock for a menu item
 * @route   PUT /api/menus/:id/stock
 * @access  Private (UMKM owner only)
 */
const updateStock = async (req, res) => {
    try {
        const { dailyStock } = req.body;

        if (dailyStock === undefined || dailyStock < 0) {
            return res.status(400).json({
                success: false,
                message: 'Valid stock quantity is required.'
            });
        }

        const menu = await Menu.findById(req.params.id);

        if (!menu) {
            return res.status(404).json({
                success: false,
                message: 'Menu item not found.'
            });
        }

        if (menu.umkmId.toString() !== req.userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to update this menu item.'
            });
        }

        menu.dailyStock = parseInt(dailyStock);
        await menu.save();

        res.status(200).json({
            success: true,
            message: 'Stock updated successfully.',
            menu
        });

    } catch (error) {
        console.error('Update Stock Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error updating stock.'
        });
    }
};

/**
 * @desc    Get all approved UMKMs with their menus
 * @route   GET /api/menus/all-umkms
 * @access  Public
 */
const getAllUMKMs = async (req, res) => {
    try {
        // Find all approved UMKMs
        const umkms = await User.find({
            role: 'umkm',
            isApproved: true
        }).select('businessName address isOpen coverImage _id');

        res.status(200).json({
            success: true,
            umkms,
            count: umkms.length
        });

    } catch (error) {
        console.error('Get All UMKMs Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching UMKMs.'
        });
    }
};

module.exports = {
    createMenu,
    getMenusByUMKM,
    getMyMenus,
    getMenuById,
    updateMenu,
    deleteMenu,
    updateStock,
    getAllUMKMs
};
