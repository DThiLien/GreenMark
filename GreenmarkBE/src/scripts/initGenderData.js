import db from '../models/index';

async function initGenderData() {
    try {
        await db.sequelize.authenticate();
        console.log('✅ Connection has been established successfully.\n');

        // Kiểm tra xem dữ liệu GENDER đã tồn tại chưa
        const existingGenders = await db.Allcode.findAll({
            where: { type: 'GENDER' }
        });

        if (existingGenders.length > 0) {
            console.log('ℹ️  Gender data already exists:');
            existingGenders.forEach(gender => {
                console.log(`   - ${gender.value} (${gender.code})`);
            });
            process.exit(0);
            return;
        }

        // Tạo dữ liệu GENDER
        console.log('🔄 Creating gender data...\n');
        
        const genders = [
            { type: 'GENDER', value: 'Nam', code: 'M' },
            { type: 'GENDER', value: 'Nữ', code: 'F' },
            { type: 'GENDER', value: 'Khác', code: 'O' }
        ];

        for (const gender of genders) {
            await db.Allcode.create(gender);
        }

        console.log('✅ Gender data created successfully!');
        console.log('   - Nam (M)');
        console.log('   - Nữ (F)');
        console.log('   - Khác (O)\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error initializing gender data:', error.message);
        console.error('\n🔍 Please check:');
        console.error('1. MySQL server is running');
        console.error('2. Database exists');
        console.error('3. Username and password are correct');
        console.error('4. Port is correct');
        process.exit(1);
    }
}

initGenderData();

