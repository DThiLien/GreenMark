'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.createTable('Voucher_Categories', {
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
            categoryId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'Categories',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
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

        // Tạo unique constraint để tránh trùng lặp
        await queryInterface.addIndex('Voucher_Categories', ['voucherId', 'categoryId'], {
            unique: true,
            name: 'voucher_category_unique'
        });
    },
    down: async (queryInterface, Sequelize) => {
        await queryInterface.dropTable('Voucher_Categories');
    }
};


