const { Order, OrderItem, Cart, Product, User, sequelize } = require('../models');
const { Op } = require('sequelize');
const { getFileUrl } = require('../middlewares/uploadMiddleware');

// Create order from cart
exports.createOrder = async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const { payment_method, items } = req.body;

        // Get cart items or use provided items
        let cartItems;
        if (items && items.length > 0) {
            cartItems = items;
        } else {
            cartItems = await Cart.findAll({
                where: { user_id: req.user.id },
                include: [{ model: Product }]
            });
        }

        if (!cartItems || cartItems.length === 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Keranjang kosong'
            });
        }

        // Calculate total and validate stock
        let total = 0;
        const orderItems = [];

        for (const item of cartItems) {
            const product = item.Product || await Product.findByPk(item.product_id);
            if (!product) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: `Produk tidak ditemukan`
                });
            }

            if (product.stock < item.quantity) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: `Stok ${product.name} tidak mencukupi`
                });
            }

            total += parseFloat(product.price) * item.quantity;
            orderItems.push({
                product_id: product.id,
                quantity: item.quantity,
                price: product.price
            });

            // Update stock
            await product.update(
                { stock: product.stock - item.quantity },
                { transaction }
            );
        }

        // Generate order code
        const orderCode = await Order.generateOrderCode();

        // Create order
        const order = await Order.create({
            order_code: orderCode,
            user_id: req.user.id,
            total,
            status: 'pending',
            payment_method
        }, { transaction });

        // Create order items
        for (const item of orderItems) {
            await OrderItem.create({
                order_id: order.id,
                ...item
            }, { transaction });
        }

        // Clear cart
        await Cart.destroy({
            where: { user_id: req.user.id },
            transaction
        });

        await transaction.commit();

        // Fetch complete order
        const completeOrder = await Order.findByPk(order.id, {
            include: [
                { model: OrderItem, include: [{ model: Product }] }
            ]
        });

        res.status(201).json({
            success: true,
            message: 'Pesanan berhasil dibuat',
            order: completeOrder
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Create order error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal membuat pesanan'
        });
    }
};

// Get user's orders
exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
            where: { user_id: req.user.id },
            include: [
                { model: OrderItem, include: [{ model: Product }] }
            ],
            order: [['created_at', 'DESC']]
        });

        res.json({
            success: true,
            orders
        });
    } catch (error) {
        console.error('Get my orders error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil pesanan'
        });
    }
};

// Get single order
exports.getOrderById = async (req, res) => {
    try {
        const order = await Order.findOne({
            where: {
                id: req.params.id,
                [Op.or]: [
                    { user_id: req.user.id },
                    { '$User.role$': 'admin' }
                ]
            },
            include: [
                { model: OrderItem, include: [{ model: Product }] },
                { model: User, attributes: ['id', 'name', 'email', 'phone'] }
            ]
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Pesanan tidak ditemukan'
            });
        }

        res.json({
            success: true,
            order
        });
    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil pesanan'
        });
    }
};

// Get all orders (admin)
exports.getAllOrders = async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;

        const where = {};
        if (status) {
            where.status = status;
        }

        const offset = (page - 1) * limit;

        const { count, rows: orders } = await Order.findAndCountAll({
            where,
            include: [
                { model: OrderItem, include: [{ model: Product }] },
                { model: User, attributes: ['id', 'name', 'email', 'phone'] }
            ],
            order: [['created_at', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        res.json({
            success: true,
            orders,
            pagination: {
                total: count,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(count / limit)
            }
        });
    } catch (error) {
        console.error('Get all orders error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil pesanan'
        });
    }
};

// Update order status (admin)
exports.updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, admin_notes } = req.body;

        const order = await Order.findByPk(id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Pesanan tidak ditemukan'
            });
        }

        await order.update({ status, admin_notes });

        res.json({
            success: true,
            message: 'Status pesanan berhasil diupdate',
            order
        });
    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengupdate status pesanan'
        });
    }
};

// Upload payment proof
exports.uploadPaymentProof = async (req, res) => {
    try {
        const { id } = req.params;

        const order = await Order.findOne({
            where: {
                id,
                user_id: req.user.id
            }
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Pesanan tidak ditemukan'
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'File bukti pembayaran tidak ditemukan'
            });
        }

        // Handle image upload (Vercel Blob or local)
        const paymentProofUrl = await getFileUrl(req);

        await order.update({
            payment_proof: paymentProofUrl,
            payment_method: req.body.payment_method || order.payment_method
        });

        res.json({
            success: true,
            message: 'Bukti pembayaran berhasil diupload',
            order
        });
    } catch (error) {
        console.error('Upload payment proof error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengupload bukti pembayaran'
        });
    }
};
