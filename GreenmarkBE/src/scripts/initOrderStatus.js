import db from "../models/index";

const initOrderStatus = async () => {
    try {
        console.log('=== Khởi tạo dữ liệu ORDER_STATUS ===\n');

        // Kiểm tra xem đã có dữ liệu ORDER_STATUS chưa
        const existingStatuses = await db.Allcode.findAll({
            where: { type: 'ORDER_STATUS' }
        });

        if (existingStatuses.length > 0) {
            console.log(`✓ Đã có ${existingStatuses.length} trạng thái ORDER_STATUS trong database:`);
            existingStatuses.forEach(status => {
                console.log(`  - ${status.code}: ${status.value}`);
            });
            console.log('\n✅ Không cần khởi tạo lại.\n');
            process.exit(0);
            return;
        }

        // Danh sách trạng thái cần tạo
        const orderStatuses = [
            { code: "PENDING", value: "Chờ xác nhận" },
            { code: "CONFIRMED", value: "Đã xác nhận" },
            { code: "SHIPPING", value: "Đang vận chuyển" },
            { code: "COMPLETED", value: "Hoàn thành" },
            { code: "PAID", value: "Đã thanh toán" },
            { code: "CANCELLED", value: "Đã hủy" },
            { code: "REJECTED", value: "Từ chối" },
        ];

        console.log('📝 Bắt đầu tạo dữ liệu ORDER_STATUS...\n');

        let createdCount = 0;
        let errorCount = 0;

        for (const status of orderStatuses) {
            try {
                // Kiểm tra xem code đã tồn tại chưa
                const existing = await db.Allcode.findOne({
                    where: { code: status.code }
                });

                if (existing) {
                    console.log(`⚠️  Code "${status.code}" đã tồn tại, bỏ qua.`);
                    continue;
                }

                await db.Allcode.create({
                    type: 'ORDER_STATUS',
                    code: status.code,
                    value: status.value
                });

                console.log(`✓ Đã tạo: ${status.code} - ${status.value}`);
                createdCount++;
            } catch (error) {
                console.error(`❌ Lỗi khi tạo ${status.code}:`, error.message);
                errorCount++;
            }
        }

        console.log(`\n✅ Hoàn thành!`);
        console.log(`   - Đã tạo: ${createdCount} trạng thái`);
        if (errorCount > 0) {
            console.log(`   - Lỗi: ${errorCount} trạng thái`);
        }
        console.log('');

        process.exit(0);
    } catch (error) {
        console.error('❌ Lỗi khi khởi tạo ORDER_STATUS:', error);
        console.error('Stack trace:', error.stack);
        process.exit(1);
    }
};

initOrderStatus();
