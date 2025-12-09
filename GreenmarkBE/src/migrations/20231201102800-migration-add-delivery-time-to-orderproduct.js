'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.addColumn('OrderProducts', 'deliveryDate', {
            type: Sequelize.DATE,
            allowNull: true
        });
        await queryInterface.addColumn('OrderProducts', 'deliveryTimeFrom', {
            type: Sequelize.STRING,
            allowNull: true
        });
        await queryInterface.addColumn('OrderProducts', 'deliveryTimeTo', {
            type: Sequelize.STRING,
            allowNull: true
        });
    },

    down: async (queryInterface, Sequelize) => {
        await queryInterface.removeColumn('OrderProducts', 'deliveryDate');
        await queryInterface.removeColumn('OrderProducts', 'deliveryTimeFrom');
        await queryInterface.removeColumn('OrderProducts', 'deliveryTimeTo');
    }
};




