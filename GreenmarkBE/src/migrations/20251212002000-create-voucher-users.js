'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // Tạo bảng Voucher_Users mới
        await queryInterface.createTable('Voucher_Users', {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER
            },
            voucherId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'Vouchers',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },
            userId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'Users',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },
            status: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 0,
                comment: '0: chưa sử dụng, 1: đã sử dụng'
            },
            usedAt: {
                type: Sequelize.DATE,
                allowNull: true,
                comment: 'Thời gian sử dụng voucher'
            },
            createdAt: {
                allowNull: false,
                type: Sequelize.DATE
            },
            updatedAt: {
                allowNull: false,
                type: Sequelize.DATE
            }
        });

        // Tạo unique constraint
        await queryInterface.addIndex('Voucher_Users', ['voucherId', 'userId'], {
            unique: true,
            name: 'voucher_user_unique'
        });

        // Migrate dữ liệu từ Voucheruseds sang Voucher_Users nếu có
        const [results] = await queryInterface.sequelize.query(
            "SELECT COUNT(*) as count FROM information_schema.tables WHERE table_name = 'Voucheruseds'"
        );
        
        if (results && results[0] && results[0].count > 0) {
            await queryInterface.sequelize.query(`
                INSERT INTO Voucher_Users (voucherId, userId, status, createdAt, updatedAt)
                SELECT voucherId, userId, status, createdAt, updatedAt
                FROM Voucheruseds
                WHERE NOT EXISTS (
                    SELECT 1 FROM Voucher_Users vu 
                    WHERE vu.voucherId = Voucheruseds.voucherId 
                    AND vu.userId = Voucheruseds.userId
                )
            `);
        }
    },
    down: async (queryInterface, Sequelize) => {
        await queryInterface.dropTable('Voucher_Users');
    }
};


