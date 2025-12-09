'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // Add productId column to Shopcarts table
        await queryInterface.addColumn('Shopcarts', 'productId', {
            type: Sequelize.INTEGER,
            allowNull: true,
            references: {
                model: 'Products',
                key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE'
        });
    },

    down: async (queryInterface, Sequelize) => {
        // Remove productId column
        await queryInterface.removeColumn('Shopcarts', 'productId');
    }
};





