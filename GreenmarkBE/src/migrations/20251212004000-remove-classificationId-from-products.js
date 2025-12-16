'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // Remove classificationId column from Products table
        try {
            await queryInterface.removeColumn('Products', 'classificationId');
        } catch (error) {
            console.log('Error removing classificationId column:', error.message);
        }
    },

    down: async (queryInterface, Sequelize) => {
        // Restore classificationId column if needed
        try {
            await queryInterface.addColumn('Products', 'classificationId', {
                type: Sequelize.INTEGER,
                allowNull: true
            });
        } catch (error) {
            console.log('Error restoring classificationId column:', error.message);
        }
    }
};
