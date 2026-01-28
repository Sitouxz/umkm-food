/**
 * Database Seeder Script
 * 
 * Creates realistic mock data for the UMKM Food Ordering System.
 * Run with: node seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Menu = require('./models/Menu');
const Order = require('./models/Order');

// Connect to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected for seeding...');
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        process.exit(1);
    }
};

// Hash password helper
const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
};

// Seed Data
const seedData = async () => {
    try {
        // Clear existing data
        console.log('Clearing existing data...');
        await User.deleteMany({});
        await Menu.deleteMany({});
        await Order.deleteMany({});

        // Plain text password (model pre-save hook will hash it)
        const hashedPassword = 'password123';

        // ============ CREATE ADMIN ============
        console.log('Creating admin user...');
        const admin = await User.create({
            name: 'Administrator',
            email: 'admin@unklab.ac.id',
            password: hashedPassword,
            role: 'admin',
            phone: '08111111111'
        });

        // ============ CREATE STUDENTS ============
        console.log('Creating student users...');
        const students = await User.insertMany([
            {
                name: 'Yehezkiel Owen',
                email: 'owen@student.unklab.ac.id',
                password: hashedPassword,
                role: 'student',
                phone: '081234567890'
            },
            {
                name: 'Oxilia Kosegeran',
                email: 'oxilia@student.unklab.ac.id',
                password: hashedPassword,
                role: 'student',
                phone: '081234567891'
            },
            {
                name: 'John Mamahit',
                email: 'john@student.unklab.ac.id',
                password: hashedPassword,
                role: 'student',
                phone: '081234567892'
            },
            {
                name: 'Grace Rumangkang',
                email: 'grace@student.unklab.ac.id',
                password: hashedPassword,
                role: 'student',
                phone: '081234567893'
            },
            {
                name: 'David Tumiwa',
                email: 'david@student.unklab.ac.id',
                password: hashedPassword,
                role: 'student',
                phone: '081234567894'
            }
        ]);

        // ============ CREATE UMKM VENDORS ============
        console.log('Creating UMKM vendors...');

        // Approved UMKMs
        const warungMama = await User.create({
            name: 'Ibu Siti Rahayu',
            email: 'warungmama@gmail.com',
            password: hashedPassword,
            role: 'umkm',
            phone: '081345678901',
            businessName: 'Warung Mama Siti',
            address: 'Depan Gedung A, Kampus UNKLAB',
            coverImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
            isApproved: true,
            isOpen: true
        });

        const baksoKang = await User.create({
            name: 'Bapak Hendro Wijaya',
            email: 'baksokang@gmail.com',
            password: hashedPassword,
            role: 'umkm',
            phone: '081345678902',
            businessName: 'Bakso Kang Hendro',
            address: 'Kantin Fakultas Teknik',
            coverImage: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800&q=80',
            isApproved: true,
            isOpen: true
        });

        const ayamGeprek = await User.create({
            name: 'Pak Made Sudirman',
            email: 'ayamgeprek@gmail.com',
            password: hashedPassword,
            role: 'umkm',
            phone: '081345678903',
            businessName: 'Ayam Geprek Pak Made',
            address: 'Samping Perpustakaan UNKLAB',
            coverImage: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=800&q=80',
            isApproved: true,
            isOpen: false
        });

        const kopiKita = await User.create({
            name: 'Rina Wulandari',
            email: 'kopikita@gmail.com',
            password: hashedPassword,
            role: 'umkm',
            phone: '081345678904',
            businessName: 'Kopi Kita Manado',
            address: 'Gedung Student Center',
            coverImage: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&q=80',
            isApproved: true,
            isOpen: true
        });

        // Pending UMKM (for admin verification testing)
        const pendingUMKM = await User.create({
            name: 'Budi Santoso',
            email: 'nasigoreng@gmail.com',
            password: hashedPassword,
            role: 'umkm',
            phone: '081345678905',
            businessName: 'Nasi Goreng Bu Budi',
            address: 'Belakang Asrama Putra',
            coverImage: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=80',
            isApproved: false,
            isOpen: false
        });

        // ============ CREATE MENUS ============
        console.log('Creating menu items...');

        // Warung Mama Siti Menus
        const warungMamaMenus = await Menu.insertMany([
            {
                umkmId: warungMama._id,
                name: 'Nasi Campur Manado',
                description: 'Nasi putih dengan ayam rica, ikan cakalang fufu, tumis kangkung, dan sambal dabu-dabu',
                price: 20000,
                category: 'makanan',
                image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400&q=80',
                dailyStock: 30,
                isAvailable: true
            },
            {
                umkmId: warungMama._id,
                name: 'Mie Cakalang',
                description: 'Mie goreng dengan ikan cakalang suwir khas Manado',
                price: 15000,
                category: 'makanan',
                image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&q=80',
                dailyStock: 25,
                isAvailable: true
            },
            {
                umkmId: warungMama._id,
                name: 'Bubur Manado (Tinutuan)',
                description: 'Bubur khas Manado dengan sayuran dan ikan asin',
                price: 12000,
                category: 'makanan',
                image: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=400&q=80',
                dailyStock: 20,
                isAvailable: true
            },
            {
                umkmId: warungMama._id,
                name: 'Es Kelapa Muda',
                description: 'Kelapa muda segar dengan es dan sirup',
                price: 8000,
                category: 'minuman',
                image: 'https://images.unsplash.com/photo-1536304929831-ee1ca9d44906?w=400&q=80',
                dailyStock: 15,
                isAvailable: true
            },
            {
                umkmId: warungMama._id,
                name: 'Teh Manis',
                description: 'Teh manis hangat atau dingin',
                price: 5000,
                category: 'minuman',
                image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80',
                dailyStock: 50,
                isAvailable: true
            }
        ]);

        // Bakso Kang Hendro Menus
        const baksoMenus = await Menu.insertMany([
            {
                umkmId: baksoKang._id,
                name: 'Bakso Urat Spesial',
                description: 'Bakso urat jumbo dengan mie, bihun, dan tahu',
                price: 18000,
                category: 'makanan',
                image: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400&q=80',
                dailyStock: 40,
                isAvailable: true
            },
            {
                umkmId: baksoKang._id,
                name: 'Bakso Biasa',
                description: 'Bakso daging sapi dengan kuah kaldu gurih',
                price: 12000,
                category: 'makanan',
                image: 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=400&q=80',
                dailyStock: 50,
                isAvailable: true
            },
            {
                umkmId: baksoKang._id,
                name: 'Mie Ayam Bakso',
                description: 'Mie ayam dengan bakso dan pangsit',
                price: 15000,
                category: 'makanan',
                image: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400&q=80',
                dailyStock: 35,
                isAvailable: true
            },
            {
                umkmId: baksoKang._id,
                name: 'Es Jeruk',
                description: 'Es jeruk peras segar',
                price: 6000,
                category: 'minuman',
                image: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400&q=80',
                dailyStock: 30,
                isAvailable: true
            }
        ]);

        // Ayam Geprek Pak Made Menus
        const geprekMenus = await Menu.insertMany([
            {
                umkmId: ayamGeprek._id,
                name: 'Ayam Geprek Original',
                description: 'Ayam goreng crispy digeprek dengan sambal bawang pedas',
                price: 15000,
                category: 'makanan',
                image: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=400&q=80',
                dailyStock: 35,
                isAvailable: true
            },
            {
                umkmId: ayamGeprek._id,
                name: 'Ayam Geprek Mozarella',
                description: 'Ayam geprek dengan topping keju mozarella leleh',
                price: 22000,
                category: 'makanan',
                image: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400&q=80',
                dailyStock: 20,
                isAvailable: true
            },
            {
                umkmId: ayamGeprek._id,
                name: 'Ayam Geprek Level 5',
                description: 'Ayam geprek dengan sambal level pedas maksimal',
                price: 17000,
                category: 'makanan',
                image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=400&q=80',
                dailyStock: 25,
                isAvailable: true
            },
            {
                umkmId: ayamGeprek._id,
                name: 'Nasi Putih',
                description: 'Nasi putih hangat',
                price: 5000,
                category: 'makanan',
                image: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?w=400&q=80',
                dailyStock: 60,
                isAvailable: true
            },
            {
                umkmId: ayamGeprek._id,
                name: 'Es Teh Manis',
                description: 'Es teh manis dingin',
                price: 4000,
                category: 'minuman',
                image: 'https://images.unsplash.com/photo-1499638673689-79a0b5115d87?w=400&q=80',
                dailyStock: 40,
                isAvailable: true
            }
        ]);

        // Kopi Kita Manado Menus
        const kopiMenus = await Menu.insertMany([
            {
                umkmId: kopiKita._id,
                name: 'Kopi Susu Gula Aren',
                description: 'Espresso dengan susu segar dan gula aren asli',
                price: 18000,
                category: 'minuman',
                image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&q=80',
                dailyStock: 30,
                isAvailable: true
            },
            {
                umkmId: kopiKita._id,
                name: 'Americano',
                description: 'Espresso dengan air panas',
                price: 15000,
                category: 'minuman',
                image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=80',
                dailyStock: 25,
                isAvailable: true
            },
            {
                umkmId: kopiKita._id,
                name: 'Matcha Latte',
                description: 'Green tea matcha dengan susu segar',
                price: 20000,
                category: 'minuman',
                image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=400&q=80',
                dailyStock: 20,
                isAvailable: true
            },
            {
                umkmId: kopiKita._id,
                name: 'Cokelat Panas',
                description: 'Cokelat susu hangat dengan cream',
                price: 16000,
                category: 'minuman',
                image: 'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?w=400&q=80',
                dailyStock: 20,
                isAvailable: true
            },
            {
                umkmId: kopiKita._id,
                name: 'Roti Bakar Cokelat',
                description: 'Roti panggang dengan selai cokelat',
                price: 12000,
                category: 'snack',
                image: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=400&q=80',
                dailyStock: 20,
                isAvailable: true
            },
            {
                umkmId: kopiKita._id,
                name: 'Pisang Goreng Keju',
                description: 'Pisang goreng crispy dengan topping keju',
                price: 10000,
                category: 'snack',
                image: 'https://images.unsplash.com/photo-1528751014936-863e6e7a319c?w=400&q=80',
                dailyStock: 25,
                isAvailable: true
            }
        ]);

        // ============ CREATE COMPREHENSIVE ORDERS ============
        console.log('Creating comprehensive order history...');

        const orders = [];

        // Helper to get random item from array
        const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

        // Helper to random int
        const getRandomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

        // Helper to generate random past date (within last 7 days)
        const getPastDate = (daysAgo) => {
            const date = new Date();
            date.setDate(date.getDate() - daysAgo);
            date.setHours(getRandomInt(8, 20), getRandomInt(0, 59), 0, 0); // Open hours 8am-8pm
            return date;
        };

        // 1. Warung Mama Siti Orders (Popular)
        // ------------------------------------------------

        // Active Orders
        orders.push({
            studentId: students[0]._id, // Yehezkiel
            umkmId: warungMama._id,
            items: [
                { menuId: warungMamaMenus[0]._id, name: 'Nasi Campur Manado', price: 20000, qty: 1, subtotal: 20000 },
                { menuId: warungMamaMenus[3]._id, name: 'Es Kelapa Muda', price: 8000, qty: 1, subtotal: 8000 }
            ],
            totalAmount: 28000,
            status: 'processing',
            paidAt: new Date(Date.now() - 1000 * 60 * 30), // 30 mins ago
            notes: 'Pedas ya bu'
        });

        orders.push({
            studentId: students[1]._id, // Oxilia
            umkmId: warungMama._id,
            items: [
                { menuId: warungMamaMenus[1]._id, name: 'Mie Cakalang', price: 15000, qty: 2, subtotal: 30000 }
            ],
            totalAmount: 30000,
            status: 'paid', // Waiting for processing
            paymentProofImage: 'proof.jpg',
            notes: 'Jangan pakai bawang'
        });

        // Past Orders (Completed)
        for (let i = 0; i < 8; i++) {
            const date = getPastDate(getRandomInt(1, 7));
            orders.push({
                studentId: getRandom(students)._id,
                umkmId: warungMama._id,
                items: [
                    { menuId: warungMamaMenus[0]._id, name: 'Nasi Campur Manado', price: 20000, qty: 1, subtotal: 20000 }
                ],
                totalAmount: 20000,
                status: 'completed',
                createdAt: date,
                paidAt: new Date(date.getTime() + 1000 * 60 * 5),
                completedAt: new Date(date.getTime() + 1000 * 60 * 45)
            });
        }

        // 2. Bakso Kang Hendro Orders
        // ------------------------------------------------

        orders.push({
            studentId: students[2]._id,
            umkmId: baksoKang._id,
            items: [
                { menuId: baksoMenus[0]._id, name: 'Bakso Urat Spesial', price: 18000, qty: 2, subtotal: 36000 }
            ],
            totalAmount: 36000,
            status: 'ready', // Ready to pick up
            paidAt: new Date(Date.now() - 1000 * 60 * 60)
        });

        // Past Orders
        for (let i = 0; i < 6; i++) {
            const date = getPastDate(getRandomInt(1, 5));
            orders.push({
                studentId: getRandom(students)._id,
                umkmId: baksoKang._id,
                items: [
                    { menuId: baksoMenus[2]._id, name: 'Mie Ayam Bakso', price: 15000, qty: 1, subtotal: 15000 },
                    { menuId: baksoMenus[3]._id, name: 'Es Jeruk', price: 6000, qty: 1, subtotal: 6000 }
                ],
                totalAmount: 21000,
                status: 'completed',
                createdAt: date,
                paidAt: new Date(date.getTime() + 1000 * 60 * 5),
                completedAt: new Date(date.getTime() + 1000 * 60 * 30)
            });
        }

        // 3. Ayam Geprek Pak Made Orders
        // ------------------------------------------------

        orders.push({
            studentId: students[3]._id,
            umkmId: ayamGeprek._id,
            items: [
                { menuId: geprekMenus[2]._id, name: 'Ayam Geprek Level 5', price: 17000, qty: 1, subtotal: 17000 }
            ],
            totalAmount: 17000,
            status: 'pending_payment', // Needs to pay
            createdAt: new Date()
        });

        // Cancelled Order
        orders.push({
            studentId: students[4]._id,
            umkmId: ayamGeprek._id,
            items: [
                { menuId: geprekMenus[1]._id, name: 'Ayam Geprek Mozarella', price: 22000, qty: 1, subtotal: 22000 }
            ],
            totalAmount: 22000,
            status: 'cancelled',
            cancellationReason: 'Stok habis mendadak',
            createdAt: getPastDate(1)
        });

        // 4. Kopi Kita Manado Orders (High Volume Drinks)
        // ------------------------------------------------

        // Past Orders
        for (let i = 0; i < 10; i++) {
            const date = getPastDate(getRandomInt(1, 3));
            orders.push({
                studentId: getRandom(students)._id,
                umkmId: kopiKita._id,
                items: [
                    { menuId: kopiMenus[0]._id, name: 'Kopi Susu Gula Aren', price: 18000, qty: 1, subtotal: 18000 }
                ],
                totalAmount: 18000,
                status: 'completed',
                createdAt: date,
                paidAt: new Date(date.getTime() + 1000 * 60 * 2),
                completedAt: new Date(date.getTime() + 1000 * 60 * 15)
            });
        }

        // Insert all orders
        await Order.insertMany(orders);

        // ============ SUMMARY ============
        console.log('\n========================================');
        console.log('✅ Database seeded with COMPREHENSIVE data!');
        console.log('========================================\n');
        console.log('📊 Created:');
        console.log('   - 1 Admin');
        console.log('   - 5 Students');
        console.log('   - 4 Approved UMKMs + 1 Pending UMKM');
        console.log('   - 20 Menu items');
        console.log(`   - ${orders.length} Orders (Active & History)`);
        console.log('\n🔐 Login credentials (password: "password123" for all):');
        console.log('   Admin:   admin@unklab.ac.id');
        console.log('   Student: oxilia@student.unklab.ac.id');
        console.log('            (Also: yehes, maria, john, grace, david)');
        console.log('   UMKM:    warungmama@gmail.com');
        console.log('            baksokang@gmail.com');
        console.log('            ayamgeprek@gmail.com');
        console.log('            kopikita@gmail.com');
        console.log('========================================\n');

    } catch (error) {
        console.error('Seeding error:', error);
    } finally {
        mongoose.connection.close();
        console.log('Database connection closed.');
    }
};

// Run seeder
connectDB().then(() => seedData());
