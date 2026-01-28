/**
 * Menu Routes
 * 
 * GET /api/menus/all-umkms - Get all approved UMKMs
 * GET /api/menus/umkm/:umkmId - Get menus for a specific UMKM (public)
 * GET /api/menus/my-menus - Get menus for logged-in UMKM
 * GET /api/menus/:id - Get single menu item
 * POST /api/menus - Create new menu item (UMKM only)
 * PUT /api/menus/:id - Update menu item (UMKM owner only)
 * PUT /api/menus/:id/stock - Update menu stock (UMKM owner only)
 * DELETE /api/menus/:id - Delete menu item (UMKM owner only)
 */

const express = require('express');
const router = express.Router();

const {
    createMenu,
    getMenusByUMKM,
    getMyMenus,
    getMenuById,
    updateMenu,
    deleteMenu,
    updateStock,
    getAllUMKMs
} = require('../controllers/menuController');

const authMiddleware = require('../middleware/authMiddleware');
const { umkmOnly } = require('../middleware/roleMiddleware');
const { uploadMenuImage } = require('../middleware/uploadMiddleware');

// Protected routes (UMKM only)
router.get('/my-menus', authMiddleware, umkmOnly, getMyMenus);
router.post('/', authMiddleware, umkmOnly, uploadMenuImage, createMenu);
router.put('/:id', authMiddleware, umkmOnly, uploadMenuImage, updateMenu);
router.put('/:id/stock', authMiddleware, umkmOnly, updateStock);
router.delete('/:id', authMiddleware, umkmOnly, deleteMenu);

// Public routes (must be after specific routes)
router.get('/all-umkms', getAllUMKMs);
router.get('/umkm/:umkmId', getMenusByUMKM); // Specific enough
router.get('/:id', getMenuById); // Generic ID route - MUST BE LAST

module.exports = router;
