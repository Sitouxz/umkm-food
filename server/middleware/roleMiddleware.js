/**
 * Role-Based Access Control Middleware
 * 
 * Checks if the authenticated user has one of the allowed roles.
 * Must be used AFTER authMiddleware.
 * 
 * Usage: 
 *   router.get('/admin-only', authMiddleware, roleMiddleware('admin'), handler);
 *   router.get('/multi-role', authMiddleware, roleMiddleware('admin', 'umkm'), handler);
 */

/**
 * Factory function that creates role-checking middleware
 * @param {...string} allowedRoles - Roles that are allowed to access the route
 * @returns {Function} Express middleware function
 */
const roleMiddleware = (...allowedRoles) => {
    return (req, res, next) => {
        // Ensure authMiddleware ran first
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required. Please login first.'
            });
        }

        // Check if user's role is in the allowed roles
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. This action requires one of the following roles: ${allowedRoles.join(', ')}`
            });
        }

        next();
    };
};

/**
 * Specific middleware for admin-only routes
 */
const adminOnly = roleMiddleware('admin');

/**
 * Specific middleware for UMKM vendor routes
 * Also checks if the UMKM is approved
 */
const umkmOnly = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required. Please login first.'
        });
    }

    if (req.user.role !== 'umkm') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. This action is only for UMKM vendors.'
        });
    }

    // Check if UMKM is approved
    if (!req.user.isApproved) {
        return res.status(403).json({
            success: false,
            message: 'Your UMKM account is pending approval. Please wait for admin verification.'
        });
    }

    next();
};

/**
 * Specific middleware for student routes
 */
const studentOnly = roleMiddleware('student');

module.exports = {
    roleMiddleware,
    adminOnly,
    umkmOnly,
    studentOnly
};
