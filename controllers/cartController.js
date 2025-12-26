const { Cart, Product } = require('../models');

// Get user's cart
exports.getCart = async (req, res) => {
    try {
        const cart = await Cart.findAll({
            where: { user_id: req.user.id },
            include: [{
                model: Product,
                attributes: ['id', 'name', 'price', 'image', 'category', 'stock']
            }]
        });

        res.json({
            success: true,
            cart
        });
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil keranjang'
        });
    }
};

// Add to cart
exports.addToCart = async (req, res) => {
    try {
        const { product_id, quantity = 1 } = req.body;

        // Check if product exists
        const product = await Product.findByPk(product_id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Produk tidak ditemukan'
            });
        }

        // Check stock
        if (product.stock < quantity) {
            return res.status(400).json({
                success: false,
                message: 'Stok tidak mencukupi'
            });
        }

        // Check if already in cart
        let cartItem = await Cart.findOne({
            where: {
                user_id: req.user.id,
                product_id
            }
        });

        if (cartItem) {
            // Update quantity
            const newQuantity = cartItem.quantity + quantity;
            if (newQuantity > product.stock) {
                return res.status(400).json({
                    success: false,
                    message: 'Stok tidak mencukupi'
                });
            }
            await cartItem.update({ quantity: newQuantity });
        } else {
            // Create new cart item
            cartItem = await Cart.create({
                user_id: req.user.id,
                product_id,
                quantity
            });
        }

        // Fetch with product info
        const updatedCartItem = await Cart.findByPk(cartItem.id, {
            include: [{ model: Product }]
        });

        res.json({
            success: true,
            message: 'Produk ditambahkan ke keranjang',
            cartItem: updatedCartItem
        });
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal menambahkan ke keranjang'
        });
    }
};

// Update cart quantity
exports.updateCart = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body;

        const cartItem = await Cart.findOne({
            where: {
                id,
                user_id: req.user.id
            },
            include: [{ model: Product }]
        });

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: 'Item tidak ditemukan di keranjang'
            });
        }

        // Check stock
        if (quantity > cartItem.Product.stock) {
            return res.status(400).json({
                success: false,
                message: 'Stok tidak mencukupi'
            });
        }

        await cartItem.update({ quantity });

        res.json({
            success: true,
            message: 'Keranjang diupdate',
            cartItem
        });
    } catch (error) {
        console.error('Update cart error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengupdate keranjang'
        });
    }
};

// Remove from cart
exports.removeFromCart = async (req, res) => {
    try {
        const { id } = req.params;

        const cartItem = await Cart.findOne({
            where: {
                id,
                user_id: req.user.id
            }
        });

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: 'Item tidak ditemukan di keranjang'
            });
        }

        await cartItem.destroy();

        res.json({
            success: true,
            message: 'Item dihapus dari keranjang'
        });
    } catch (error) {
        console.error('Remove from cart error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal menghapus dari keranjang'
        });
    }
};
