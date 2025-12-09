import bcrypt from 'bcryptjs';
import db from '../models/index.js';

const createAdmin = async () => {
    try {
        // Kiểm tra xem admin đã tồn tại chưa
        const existingAdmin = await db.User.findOne({
            where: { email: 'Admin@gmail.com' }
        });

        if (existingAdmin) {
            console.log('⚠️  Admin account already exists!');
            console.log('   Email: Admin@gmail.com');
            console.log('   User ID:', existingAdmin.id);
            process.exit(0);
            return;
        }

        // Hash password
        const salt = bcrypt.genSaltSync(10);
        const hashPassword = bcrypt.hashSync('Admin123@', salt);

        // Tạo admin user
        const admin = await db.User.create({
            email: 'Admin@gmail.com',
            password: hashPassword,
            firstName: 'Admin',
            lastName: 'System',
            roleId: 'R1', // Admin role
            genderId: 'M', // Male (có thể thay đổi)
            statusId: 'S1', // Active status
            isActiveEmail: true,
            phonenumber: '',
            address: '',
            dob: '',
            usertoken: '',
            image: null
        });

        console.log('✅ Admin account created successfully!');
        console.log('   Email: Admin@gmail.com');
        console.log('   Password: Admin123@');
        console.log('   Role: R1 (Admin)');
        console.log('   User ID:', admin.id);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating admin account:', error);
        process.exit(1);
    }
};

// Chạy script
createAdmin();

