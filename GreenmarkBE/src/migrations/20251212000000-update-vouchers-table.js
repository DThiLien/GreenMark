'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // Thêm các cột mới vào bảng Vouchers
        await queryInterface.addColumn('Vouchers', 'nameVoucher', {
            type: Sequelize.STRING,
            allowNull: true
        });
        await queryInterface.addColumn('Vouchers', 'description', {
            type: Sequelize.TEXT,
            allowNull: true
        });
        await queryInterface.addColumn('Vouchers', 'scopeApply', {
            type: Sequelize.STRING,
            allowNull: true,
            defaultValue: 'ALL'
        });
        await queryInterface.addColumn('Vouchers', 'isActive', {
            type: Sequelize.BOOLEAN,
            allowNull: true,
            defaultValue: true
        });
    },
    down: async (queryInterface, Sequelize) => {
        await queryInterface.removeColumn('Vouchers', 'nameVoucher');
        await queryInterface.removeColumn('Vouchers', 'description');
        await queryInterface.removeColumn('Vouchers', 'scopeApply');
        await queryInterface.removeColumn('Vouchers', 'isActive');
    }
};


