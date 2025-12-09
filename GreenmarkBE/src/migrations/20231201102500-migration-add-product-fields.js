'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // Check if Products table exists
        const tableExists = await queryInterface.showAllTables()
            .then(tables => tables.includes('Products') || tables.includes('products'));
        
        if (!tableExists) {
            console.log('Products table does not exist yet. Skipping this migration.');
            return;
        }

        // Add productCode field to Products table
        try {
            await queryInterface.addColumn('Products', 'productCode', {
                type: Sequelize.STRING,
                allowNull: true,
                after: 'name'
            });
        } catch (error) {
            if (!error.message.includes('Duplicate column name')) {
                console.log('Error adding productCode column:', error.message);
            }
        }

        // Add brand field to Products table (thương hiệu)
        try {
            await queryInterface.addColumn('Products', 'brand', {
                type: Sequelize.STRING,
                allowNull: true,
                after: 'brandId'
            });
        } catch (error) {
            if (!error.message.includes('Duplicate column name')) {
                console.log('Error adding brand column:', error.message);
            }
        }
    },

    down: async (queryInterface, Sequelize) => {
        // Remove added columns
        try {
            await queryInterface.removeColumn('Products', 'productCode');
        } catch (error) {
            console.log('Error removing productCode column:', error.message);
        }
        
        try {
            await queryInterface.removeColumn('Products', 'brand');
        } catch (error) {
            console.log('Error removing brand column:', error.message);
        }
    }
};






