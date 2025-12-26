require('dotenv').config();
const { sequelize, User, Product } = require('../models');
const bcrypt = require('bcryptjs');

const seedDatabase = async () => {
    try {
        console.log('Starting database seeding...');

        // Sync database
        await sequelize.sync({ force: true });
        console.log('Database synced');

        // Create admin user
        const adminPassword = await bcrypt.hash('miminbaikhatidanrajinmenabung123#', 10);
        await User.create({
            email: 'admin@admin.com',
            password: adminPassword,
            name: 'Administrator',
            phone: '081234567890',
            role: 'admin'
        }, { hooks: false });
        console.log('Admin user created: admin@admin.com / admin123');

        // Create test user
        const userPassword = await bcrypt.hash('user123', 10);
        await User.create({
            email: 'user@test.com',
            password: userPassword,
            name: 'Test User',
            phone: '089876543210',
            role: 'user'
        }, { hooks: false });
        console.log('Test user created: user@test.com / user123');

        // Create sample products
        const products = [
            // Applications
            {
                name: 'Microsoft Office 365',
                description: 'Paket lengkap Microsoft Office termasuk Word, Excel, PowerPoint, dan lainnya. Lisensi 1 tahun untuk 1 device.',
                price: 249000,
                category: 'app',
                stock: 50,
                image: null
            },
            {
                name: 'Adobe Photoshop CC',
                description: 'Software editing foto profesional dengan fitur lengkap. Lisensi 1 tahun.',
                price: 350000,
                category: 'app',
                stock: 30,
                image: null
            },
            {
                name: 'Spotify Premium',
                description: 'Akun Spotify Premium 1 bulan. Nikmati musik tanpa iklan dengan kualitas audio tertinggi.',
                price: 35000,
                category: 'app',
                stock: 100,
                image: null
            },
            {
                name: 'Netflix Premium',
                description: 'Akun Netflix Premium 1 bulan. Streaming film dan series unlimited.',
                price: 65000,
                category: 'app',
                stock: 80,
                image: null
            },
            {
                name: 'Canva Pro',
                description: 'Akses Canva Pro selama 1 bulan. Design grafis tanpa batas dengan template premium.',
                price: 45000,
                category: 'app',
                stock: 60,
                image: null
            },
            // Top-up Games
            {
                name: 'Mobile Legends 86 Diamonds',
                description: 'Top-up 86 Diamonds untuk Mobile Legends Bang Bang. Proses instan.',
                price: 22000,
                category: 'topup',
                stock: 200,
                image: null
            },
            {
                name: 'Mobile Legends 172 Diamonds',
                description: 'Top-up 172 Diamonds untuk Mobile Legends Bang Bang. Proses instan.',
                price: 44000,
                category: 'topup',
                stock: 150,
                image: null
            },
            {
                name: 'Free Fire 100 Diamonds',
                description: 'Top-up 100 Diamonds untuk Free Fire. Proses cepat dan aman.',
                price: 15000,
                category: 'topup',
                stock: 200,
                image: null
            },
            {
                name: 'PUBG Mobile 60 UC',
                description: 'Top-up 60 UC untuk PUBG Mobile. Langsung masuk ke akun.',
                price: 15000,
                category: 'topup',
                stock: 180,
                image: null
            },
            {
                name: 'Genshin Impact 60 Genesis Crystals',
                description: 'Top-up 60 Genesis Crystals untuk Genshin Impact. Bonus 60 crystals!',
                price: 16000,
                category: 'topup',
                stock: 100,
                image: null
            },
            {
                name: 'Valorant 475 VP',
                description: 'Top-up 475 Valorant Points. Beli skin favorit kamu!',
                price: 75000,
                category: 'topup',
                stock: 120,
                image: null
            },
            {
                name: 'Steam Wallet IDR 60.000',
                description: 'Kode Steam Wallet senilai IDR 60.000. Untuk membeli game di Steam.',
                price: 65000,
                category: 'topup',
                stock: 90,
                image: null
            }
        ];

        // for (const product of products) {
        //     await Product.create(product);
        // }
        // console.log(`${products.length} products created`);

        console.log('\n========================================');
        console.log('Database seeding completed successfully!');
        console.log('========================================');
        console.log('\nTest Accounts:');
        console.log('Admin: admin@admin.com / admin123');
        console.log('User: user@test.com / user123');
        console.log('========================================\n');

        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
};

seedDatabase();
