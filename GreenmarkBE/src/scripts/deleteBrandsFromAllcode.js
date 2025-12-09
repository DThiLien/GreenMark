import db from "../models/index";
const { Op } = require("sequelize");

const deleteBrandsFromAllcode = async () => {
    try {
        console.log('=== Xóa Brands từ bảng Allcode ===\n');

        // Đếm số lượng brands trước khi xóa
        const brandCount = await db.Allcode.count({
            where: { type: 'BRAND' }
        });
        console.log(`Tìm thấy ${brandCount} brands trong bảng Allcode\n`);

        if (brandCount === 0) {
            console.log('Không có brands nào để xóa.');
            process.exit(0);
        }

        // Hiển thị danh sách brands sẽ bị xóa
        const brands = await db.Allcode.findAll({
            where: { type: 'BRAND' },
            attributes: ['id', 'code', 'value']
        });
        
        console.log('Danh sách brands sẽ bị xóa:');
        brands.forEach((brand, index) => {
            console.log(`${index + 1}. ID: ${brand.id}, Code: ${brand.code}, Value: ${brand.value}`);
        });
        console.log('');

        // Kiểm tra xem có products nào đang sử dụng các brands này không
        console.log('Kiểm tra products đang sử dụng brands...');
        const brandCodes = brands.map(b => b.code);
        const productsWithBrands = await db.Product.findAll({
            where: {
                brandId: {
                    [Op.in]: brandCodes
                }
            },
            attributes: ['id', 'name', 'brandId'],
            limit: 10
        });

        if (productsWithBrands.length > 0) {
            console.log(`⚠️  CẢNH BÁO: Có ${productsWithBrands.length} products đang sử dụng các brands này:`);
            productsWithBrands.forEach(product => {
                console.log(`   - Product ID: ${product.id}, Name: ${product.name}, BrandId: ${product.brandId}`);
            });
            console.log('\n⚠️  Xóa brands có thể ảnh hưởng đến products. Bạn có chắc chắn muốn tiếp tục?');
            console.log('Để tiếp tục, hãy chạy lại script với tham số --confirm\n');
            process.exit(0);
        } else {
            console.log('✓ Không có products nào đang sử dụng các brands này.\n');
        }

        // Xóa brands
        const deletedCount = await db.Allcode.destroy({
            where: { type: 'BRAND' }
        });

        console.log(`✓ Đã xóa thành công ${deletedCount} brands từ bảng Allcode\n`);
        console.log('=== Hoàn thành ===');
        process.exit(0);
    } catch (error) {
        console.error('❌ Lỗi khi xóa brands:', error);
        process.exit(1);
    }
};

// Kiểm tra tham số --confirm
const args = process.argv.slice(2);
if (args.includes('--confirm')) {
    deleteBrandsFromAllcode();
} else {
    console.log('Script để xóa tất cả brands từ bảng Allcode');
    console.log('Để chạy script, sử dụng:');
    console.log('./node_modules/.bin/babel-node src/scripts/deleteBrandsFromAllcode.js --confirm\n');
    process.exit(0);
}

