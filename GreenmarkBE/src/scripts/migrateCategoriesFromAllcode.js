import db from "../models/index";

const migrateCategoriesFromAllcode = async () => {
    try {
        console.log('=== Migrate Categories từ Allcode sang bảng Categories ===\n');

        // Kiểm tra xem bảng Categories đã tồn tại chưa
        const categoryTableExists = await db.sequelize.getQueryInterface().showAllTables()
            .then(tables => tables.includes('Categories'));
        
        if (!categoryTableExists) {
            console.log('❌ Bảng Categories chưa tồn tại. Vui lòng chạy migration trước.');
            console.log('Chạy: npx sequelize-cli db:migrate\n');
            process.exit(1);
        }

        // Lấy tất cả categories từ Allcode
        console.log('1. Lấy dữ liệu từ bảng Allcode (type = CATEGORY)...');
        const allcodeCategories = await db.Allcode.findAll({
            where: { type: 'CATEGORY' }
        });
        console.log(`✓ Tìm thấy ${allcodeCategories.length} categories trong Allcode\n`);

        if (allcodeCategories.length === 0) {
            console.log('Không có categories nào để migrate.');
            process.exit(0);
        }

        // Kiểm tra categories đã tồn tại trong bảng Categories
        console.log('2. Kiểm tra categories đã tồn tại...');
        const existingCategories = await db.Category.findAll({
            attributes: ['code']
        });
        const existingCodes = new Set(existingCategories.map(c => c.code));
        console.log(`✓ Đã có ${existingCodes.size} categories trong bảng Categories\n`);

        // Migrate categories
        let migratedCount = 0;
        let skippedCount = 0;
        let errorCount = 0;

        console.log('3. Bắt đầu migrate...\n');
        for (const allcodeCat of allcodeCategories) {
            try {
                // Kiểm tra xem category đã tồn tại chưa
                if (existingCodes.has(allcodeCat.code)) {
                    console.log(`⏭️  Bỏ qua "${allcodeCat.value}" (code: ${allcodeCat.code}) - đã tồn tại`);
                    skippedCount++;
                    continue;
                }

                // Tạo category mới
                const categoryData = {
                    name: allcodeCat.value,
                    code: allcodeCat.code,
                    image: allcodeCat.image || null
                };

                await db.Category.create(categoryData);
                console.log(`✓ Đã migrate: "${allcodeCat.value}" (code: ${allcodeCat.code})`);
                migratedCount++;
            } catch (error) {
                console.error(`❌ Lỗi khi migrate "${allcodeCat.value}":`, error.message);
                errorCount++;
            }
        }

        console.log('\n=== Kết quả ===');
        console.log(`✓ Đã migrate: ${migratedCount} categories`);
        console.log(`⏭️  Đã bỏ qua: ${skippedCount} categories (đã tồn tại)`);
        if (errorCount > 0) {
            console.log(`❌ Lỗi: ${errorCount} categories`);
        }
        console.log('\n=== Hoàn thành ===');
        process.exit(0);
    } catch (error) {
        console.error('❌ Lỗi khi migrate categories:', error);
        process.exit(1);
    }
};

// Kiểm tra tham số --confirm
const args = process.argv.slice(2);
if (args.includes('--confirm')) {
    migrateCategoriesFromAllcode();
} else {
    console.log('Script để migrate Categories từ Allcode sang bảng Categories');
    console.log('Để chạy script, sử dụng:');
    console.log('./node_modules/.bin/babel-node src/scripts/migrateCategoriesFromAllcode.js --confirm\n');
    process.exit(0);
}






