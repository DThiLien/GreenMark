'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // Add brand column if it doesn't exist
        try {
            await queryInterface.addColumn('Products', 'brand', {
                type: Sequelize.STRING,
                allowNull: true
            });
        } catch (error) {
            if (!error.message.includes('Duplicate column name')) {
                console.log('brand column may already exist:', error.message);
            }
        }

        // Add origin column if it doesn't exist
        try {
            await queryInterface.addColumn('Products', 'origin', {
                type: Sequelize.STRING,
                allowNull: true
            });
        } catch (error) {
            if (!error.message.includes('Duplicate column name')) {
                console.log('origin column may already exist:', error.message);
            }
        }
    },

    down: async (queryInterface, Sequelize) => {
        // Remove added columns
        try {
            await queryInterface.removeColumn('Products', 'brand');
        } catch (error) {
            console.log('Error removing brand column:', error.message);
        }

        try {
            await queryInterface.removeColumn('Products', 'origin');
        } catch (error) {
            console.log('Error removing origin column:', error.message);
        }
    }
};


