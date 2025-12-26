const { Op } = require('sequelize');
const { Product } = require('../models');
const { getFileUrl, isVercel } = require('../middlewares/uploadMiddleware');

// Get all products
exports.getAllProducts = async (req, res) => {
    try {
        const { search, page = 1, limit = 20 } = req.query;

        const where = {};
        if (search) {
            where.name = { [Op.like]: `%${search}%` };
        }

        const offset = (page - 1) * limit;

        const { count, rows: products } = await Product.findAndCountAll({
            where,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['created_at', 'DESC']]
        });

        res.json({
            success: true,
            products,
            pagination: {
                total: count,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(count / limit)
            }
        });
    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil produk'
        });
    }
};

// Get single product
exports.getProductById = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Produk tidak ditemukan'
            });
        }

        res.json({
            success: true,
            product
        });
    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil produk'
        });
    }
};

// Get products by category
exports.getProductsByCategory = async (req, res) => {
    try {
        const { category } = req.params;
        const { search, page = 1, limit = 20 } = req.query;

        const where = { category };
        if (search) {
            where.name = { [Op.like]: `%${search}%` };
        }

        const offset = (page - 1) * limit;

        const { count, rows: products } = await Product.findAndCountAll({
            where,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['created_at', 'DESC']]
        });

        res.json({
            success: true,
            products,
            pagination: {
                total: count,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(count / limit)
            }
        });
    } catch (error) {
        console.error('Get products by category error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil produk'
        });
    }
};

// Create product (admin only)
exports.createProduct = async (req, res) => {
    try {
        const { name, description, price, category, stock } = req.body;

        // Handle image upload (Vercel Blob or local)
        const imageUrl = await getFileUrl(req);

        const product = await Product.create({
            name,
            description,
            price,
            category,
            stock,
            image: imageUrl
        });

        res.status(201).json({
            success: true,
            message: 'Produk berhasil ditambahkan',
            product
        });
    } catch (error) {
        console.error('Create product error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal menambahkan produk'
        });
    }
};

// Update product (admin only)
exports.updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, price, category, stock } = req.body;

        const product = await Product.findByPk(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Produk tidak ditemukan'
            });
        }

        const updateData = { name, description, price, category, stock };
        if (req.file) {
            // Handle image upload (Vercel Blob or local)
            updateData.image = await getFileUrl(req);
        }

        await product.update(updateData);

        res.json({
            success: true,
            message: 'Produk berhasil diupdate',
            product
        });
    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengupdate produk'
        });
    }
};

// Delete product (admin only)
exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await Product.findByPk(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Produk tidak ditemukan'
            });
        }

        await product.destroy();

        res.json({
            success: true,
            message: 'Produk berhasil dihapus'
        });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal menghapus produk'
        });
    }
};
