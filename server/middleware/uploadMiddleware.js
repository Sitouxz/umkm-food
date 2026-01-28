/**
 * File Upload Middleware using Multer
 * 
 * Handles file uploads for:
 * 1. KTP images (UMKM registration)
 * 2. Payment proof images (Order payment verification)
 * 3. Menu item images
 * 4. QRIS images (UMKM payment info)
 * 
 * Files are stored in the /uploads directory with subdirectories
 * based on the type of upload.
 */

const multer = require('multer');

// ======================
// STORAGE CONFIGURATION
// ======================

/**
 * Use Memory Storage for Base64 saving
 */
const storage = multer.memoryStorage();

// ======================
// FILE FILTER
// ======================

/**
 * Filter to only allow image files
 */
const imageFilter = (req, file, cb) => {
    // Allowed MIME types
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed (JPEG, PNG, GIF, WebP)'), false);
    }
};

// ======================
// UPLOAD CONFIGURATIONS
// ======================

/**
 * KTP Image Upload - For UMKM registration
 * Max file size: 5MB
 */
const uploadKTP = multer({
    storage: storage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    }
}).single('ktpImage');

/**
 * Payment Proof Upload - For order payment verification
 * Max file size: 5MB
 */
const uploadPaymentProof = multer({
    storage: storage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    }
}).single('paymentProof');

/**
 * Menu Image Upload - For menu item images
 * Max file size: 5MB
 */
const uploadMenuImage = multer({
    storage: storage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    }
}).single('image');

/**
 * QRIS Image Upload - For UMKM payment QR code
 * Max file size: 2MB
 */
const uploadQRIS = multer({
    storage: storage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 2 * 1024 * 1024 // 2MB
    }
}).single('qrisImage');

/**
 * Cover Image Upload - For UMKM profile
 * Max file size: 5MB
 */
const uploadCoverImage = multer({
    storage: storage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    }
}).single('coverImage');

/**
 * Profile Update Upload - Handles coverImage and qrisImage
 */
const uploadProfileUpdate = multer({
    storage: storage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    }
}).fields([
    { name: 'coverImage', maxCount: 1 },
    { name: 'qrisImage', maxCount: 1 }
]);

// ======================
// MIDDLEWARE WRAPPERS
// ======================

/**
 * Wrapper to handle multer errors gracefully
 * @param {Function} uploadFn - Multer upload function
 */
const handleUpload = (uploadFn) => {
    return (req, res, next) => {
        uploadFn(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                // Multer-specific error
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(400).json({
                        success: false,
                        message: 'File too large. Maximum size is 5MB.'
                    });
                }
                return res.status(400).json({
                    success: false,
                    message: `Upload error: ${err.message}`
                });
            } else if (err) {
                // Other errors (e.g., file type validation)
                return res.status(400).json({
                    success: false,
                    message: err.message
                });
            }
            next();
        });
    };
};

/**
 * Helper to convert buffer to base64 string
 * @param {Object} file - Multer file object
 * @returns {string} - Base64 string with data URI prefix
 */
const bufferToBase64 = (file) => {
    if (!file || !file.buffer) return null;
    const base64String = file.buffer.toString('base64');
    return `data:${file.mimetype};base64,${base64String}`;
};

module.exports = {
    uploadKTP: handleUpload(uploadKTP),
    uploadPaymentProof: handleUpload(uploadPaymentProof),
    uploadMenuImage: handleUpload(uploadMenuImage),
    uploadQRIS: handleUpload(uploadQRIS),
    uploadCoverImage: handleUpload(uploadCoverImage),
    uploadProfileUpdate: handleUpload(uploadProfileUpdate),
    bufferToBase64
};

