const { User, Product, Order, Review, sequelize } = require('../models');
const { Op } = require('sequelize');

// Get admin stats
exports.getStats = async (req, res) => {
    try {
        // Total counts
        const totalProducts = await Product.count();
        const totalUsers = await User.count({ where: { role: 'user' } });
        const totalOrders = await Order.count();
        const pendingOrders = await Order.count({ where: { status: 'pending' } });
        const pendingReviews = await Review.count({ where: { status: 'pending' } });

        // Revenue from completed orders
        const revenueResult = await Order.findOne({
            where: { status: 'completed' },
            attributes: [
                [sequelize.fn('SUM', sequelize.col('total')), 'totalRevenue']
            ],
            raw: true
        });

        // Orders by status
        const ordersByStatus = await Order.findAll({
            attributes: [
                'status',
                [sequelize.fn('COUNT', sequelize.col('id')), 'count']
            ],
            group: ['status'],
            raw: true
        });

        const statusCounts = {};
        ordersByStatus.forEach(item => {
            statusCounts[item.status] = parseInt(item.count);
        });

        res.json({
            success: true,
            stats: {
                totalProducts,
                totalUsers,
                totalOrders,
                pendingOrders,
                pendingReviews,
                totalRevenue: parseFloat(revenueResult?.totalRevenue || 0),
                ordersByStatus: statusCounts
            }
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil statistik'
        });
    }
};

// Get all users
exports.getUsers = async (req, res) => {
    try {
        const { page = 1, limit = 20, search } = req.query;

        const where = {};
        if (search) {
            where[Op.or] = [
                { name: { [Op.like]: `%${search}%` } },
                { email: { [Op.like]: `%${search}%` } }
            ];
        }

        const offset = (page - 1) * limit;

        const { count, rows: users } = await User.findAndCountAll({
            where,
            attributes: { exclude: ['password'] },
            order: [['created_at', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        res.json({
            success: true,
            users,
            pagination: {
                total: count,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(count / limit)
            }
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil pengguna'
        });
    }
};

// Update user role/status
exports.updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // 'user' or 'admin'

        const user = await User.findByPk(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User tidak ditemukan'
            });
        }

        await user.update({ role: status });

        res.json({
            success: true,
            message: 'Role user berhasil diupdate',
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Update user status error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengupdate user'
        });
    }
};
