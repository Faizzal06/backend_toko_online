const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    order_code: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    total: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('pending', 'paid', 'processing', 'completed', 'cancelled'),
        defaultValue: 'pending'
    },
    payment_method: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    payment_proof: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    admin_notes: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'orders',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
});

// Generate unique order code
Order.generateOrderCode = async function () {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');

    // Count today's orders
    const count = await Order.count({
        where: sequelize.where(
            sequelize.fn('DATE', sequelize.col('created_at')),
            sequelize.fn('DATE', sequelize.literal('NOW()'))
        )
    });

    const orderNumber = String(count + 1).padStart(3, '0');
    return `ORD-${dateStr}-${orderNumber}`;
};

module.exports = Order;
