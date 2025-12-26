const { Review, Product, User } = require('../models');

// Create review
exports.createReview = async (req, res) => {
    try {
        const { product_id, rating, comment } = req.body;

        // Check if product exists
        const product = await Product.findByPk(product_id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Produk tidak ditemukan'
            });
        }

        // Check if user already reviewed this product
        const existingReview = await Review.findOne({
            where: {
                user_id: req.user.id,
                product_id
            }
        });

        if (existingReview) {
            return res.status(400).json({
                success: false,
                message: 'Anda sudah memberikan review untuk produk ini'
            });
        }

        const review = await Review.create({
            product_id,
            user_id: req.user.id,
            rating,
            comment,
            status: 'pending'
        });

        res.status(201).json({
            success: true,
            message: 'Review berhasil dikirim. Menunggu persetujuan admin.',
            review
        });
    } catch (error) {
        console.error('Create review error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengirim review'
        });
    }
};

// Get product reviews (approved only)
exports.getProductReviews = async (req, res) => {
    try {
        const { productId } = req.params;

        const reviews = await Review.findAll({
            where: {
                product_id: productId,
                status: 'approved'
            },
            include: [{
                model: User,
                attributes: ['id', 'name']
            }],
            order: [['created_at', 'DESC']]
        });

        res.json({
            success: true,
            reviews
        });
    } catch (error) {
        console.error('Get product reviews error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil review'
        });
    }
};

// Get pending reviews (admin)
exports.getPendingReviews = async (req, res) => {
    try {
        const reviews = await Review.findAll({
            where: { status: 'pending' },
            include: [
                { model: User, attributes: ['id', 'name', 'email'] },
                { model: Product, attributes: ['id', 'name'] }
            ],
            order: [['created_at', 'DESC']]
        });

        res.json({
            success: true,
            reviews
        });
    } catch (error) {
        console.error('Get pending reviews error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil review pending'
        });
    }
};

// Approve review (admin)
exports.approveReview = async (req, res) => {
    try {
        const { id } = req.params;

        const review = await Review.findByPk(id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review tidak ditemukan'
            });
        }

        await review.update({ status: 'approved' });

        res.json({
            success: true,
            message: 'Review berhasil disetujui',
            review
        });
    } catch (error) {
        console.error('Approve review error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal menyetujui review'
        });
    }
};

// Delete/reject review (admin)
exports.deleteReview = async (req, res) => {
    try {
        const { id } = req.params;

        const review = await Review.findByPk(id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review tidak ditemukan'
            });
        }

        await review.destroy();

        res.json({
            success: true,
            message: 'Review berhasil dihapus'
        });
    } catch (error) {
        console.error('Delete review error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal menghapus review'
        });
    }
};
