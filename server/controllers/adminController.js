/**
 * Admin Controller
 * 
 * Admin-only operations:
 * - View pending UMKM registrations
 * - Approve/Reject UMKM accounts
 * - View all UMKMs
 * - View system statistics
 */

const User = require('../models/User');
const Order = require('../models/Order');

/**
 * @desc    Get all pending UMKM registrations
 * @route   GET /api/admin/pending-umkms
 * @access  Private (Admin only)
 */
const getPendingUMKMs = async (req, res) => {
    try {
        const pendingUMKMs = await User.find({
            role: 'umkm',
            isApproved: false
        }).select('-password').sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            umkms: pendingUMKMs,
            count: pendingUMKMs.length
        });

    } catch (error) {
        console.error('Get Pending UMKMs Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching pending UMKMs.'
        });
    }
};

/**
 * @desc    Approve an UMKM registration
 * @route   PUT /api/admin/approve-umkm/:id
 * @access  Private (Admin only)
 * 
 * Sets isApproved to true, allowing the UMKM to login and operate
 */
const approveUMKM = async (req, res) => {
    try {
        const umkm = await User.findById(req.params.id);

        if (!umkm) {
            return res.status(404).json({
                success: false,
                message: 'UMKM not found.'
            });
        }

        if (umkm.role !== 'umkm') {
            return res.status(400).json({
                success: false,
                message: 'User is not an UMKM vendor.'
            });
        }

        if (umkm.isApproved) {
            return res.status(400).json({
                success: false,
                message: 'UMKM is already approved.'
            });
        }

        umkm.isApproved = true;
        await umkm.save();

        res.status(200).json({
            success: true,
            message: `UMKM "${umkm.businessName}" has been approved successfully.`,
            umkm: {
                _id: umkm._id,
                name: umkm.name,
                email: umkm.email,
                businessName: umkm.businessName,
                isApproved: umkm.isApproved
            }
        });

    } catch (error) {
        console.error('Approve UMKM Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error approving UMKM.'
        });
    }
};

/**
 * @desc    Reject/Delete an UMKM registration
 * @route   DELETE /api/admin/reject-umkm/:id
 * @access  Private (Admin only)
 * 
 * Completely removes the UMKM account
 */
const rejectUMKM = async (req, res) => {
    try {
        const { reason } = req.body;
        const umkm = await User.findById(req.params.id);

        if (!umkm) {
            return res.status(404).json({
                success: false,
                message: 'UMKM not found.'
            });
        }

        if (umkm.role !== 'umkm') {
            return res.status(400).json({
                success: false,
                message: 'User is not an UMKM vendor.'
            });
        }

        const businessName = umkm.businessName;
        await umkm.deleteOne();

        res.status(200).json({
            success: true,
            message: `UMKM "${businessName}" registration has been rejected.`,
            reason: reason || 'No reason provided'
        });

    } catch (error) {
        console.error('Reject UMKM Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error rejecting UMKM.'
        });
    }
};

/**
 * @desc    Get all UMKMs (approved and pending)
 * @route   GET /api/admin/all-umkms
 * @access  Private (Admin only)
 */
const getAllUMKMs = async (req, res) => {
    try {
        const { status } = req.query;

        const query = { role: 'umkm' };
        if (status === 'approved') {
            query.isApproved = true;
        } else if (status === 'pending') {
            query.isApproved = false;
        }

        const umkms = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 });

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

/**
 * @desc    Get system statistics (admin dashboard)
 * @route   GET /api/admin/stats
 * @access  Private (Admin only)
 */
const getSystemStats = async (req, res) => {
    try {
        // Count users by role
        const userStats = await User.aggregate([
            {
                $group: {
                    _id: '$role',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Count pending UMKMs
        const pendingUMKMs = await User.countDocuments({
            role: 'umkm',
            isApproved: false
        });

        // Order statistics
        const orderStats = await Order.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$totalAmount' }
                }
            }
        ]);

        // Today's orders
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const todaysOrders = await Order.countDocuments({
            createdAt: { $gte: startOfDay }
        });

        res.status(200).json({
            success: true,
            stats: {
                users: userStats.reduce((acc, stat) => {
                    acc[stat._id] = stat.count;
                    return acc;
                }, {}),
                pendingUMKMs,
                orders: orderStats.reduce((acc, stat) => {
                    acc[stat._id] = { count: stat.count, totalAmount: stat.totalAmount };
                    return acc;
                }, {}),
                todaysOrders
            }
        });

    } catch (error) {
        console.error('Get System Stats Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching statistics.'
        });
    }
};

/**
 * @desc    View UMKM details including KTP image
 * @route   GET /api/admin/umkm/:id
 * @access  Private (Admin only)
 */
const getUMKMDetails = async (req, res) => {
    try {
        const umkm = await User.findById(req.params.id).select('-password');

        if (!umkm) {
            return res.status(404).json({
                success: false,
                message: 'UMKM not found.'
            });
        }

        if (umkm.role !== 'umkm') {
            return res.status(400).json({
                success: false,
                message: 'User is not an UMKM vendor.'
            });
        }

        res.status(200).json({
            success: true,
            umkm
        });

    } catch (error) {
        console.error('Get UMKM Details Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching UMKM details.'
        });
    }
};

module.exports = {
    getPendingUMKMs,
    approveUMKM,
    rejectUMKM,
    getAllUMKMs,
    getSystemStats,
    getUMKMDetails
};
