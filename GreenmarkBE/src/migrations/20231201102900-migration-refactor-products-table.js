'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // Step 1: Add new columns if they don't exist
        try {
            await queryInterface.addColumn('Products', 'description', {
                type: Sequelize.TEXT('long'),
                allowNull: true
            });
        } catch (error) {
            console.log('description column may already exist:', error.message);
        }

        try {
            await queryInterface.addColumn('Products', 'classificationId', {
                type: Sequelize.STRING,
                allowNull: true
            });
        } catch (error) {
            console.log('classificationId column may already exist:', error.message);
        }

        // Step 2: Copy data from brandId to classificationId if needed
        // (brandId is currently used to store classificationId)
        await queryInterface.sequelize.query(`
            UPDATE Products 
            SET classificationId = brandId 
            WHERE classificationId IS NULL AND brandId IS NOT NULL
        `);

        // Step 3: Add originalPrice, discountPrice, weight, image columns if they don't exist
        try {
            await queryInterface.addColumn('Products', 'originalPrice', {
                type: Sequelize.BIGINT,
                allowNull: true
            });
        } catch (error) {
            console.log('originalPrice column may already exist:', error.message);
        }

        try {
            await queryInterface.addColumn('Products', 'discountPrice', {
                type: Sequelize.BIGINT,
                allowNull: true
            });
        } catch (error) {
            console.log('discountPrice column may already exist:', error.message);
        }

        try {
            await queryInterface.addColumn('Products', 'weight', {
                type: Sequelize.STRING,
                allowNull: true
            });
        } catch (error) {
            console.log('weight column may already exist:', error.message);
        }

        try {
            await queryInterface.addColumn('Products', 'image', {
                type: Sequelize.BLOB('long'),
                allowNull: true
            });
        } catch (error) {
            console.log('image column may already exist:', error.message);
        }
        
        // Step 4: Remove columns that are no longer needed
        try {
            await queryInterface.removeColumn('Products', 'productCode');
        } catch (error) {
            console.log('productCode column may not exist:', error.message);
        }

        try {
            await queryInterface.removeColumn('Products', 'view');
        } catch (error) {
            console.log('view column may not exist:', error.message);
        }

        try {
            await queryInterface.removeColumn('Products', 'madeby');
        } catch (error) {
            console.log('madeby column may not exist:', error.message);
        }

        try {
            await queryInterface.removeColumn('Products', 'material');
        } catch (error) {
            console.log('material column may not exist:', error.message);
        }

        // Note: We keep brandId for now to maintain compatibility
        // You can remove it later if classificationId is fully migrated
    },

    down: async (queryInterface, Sequelize) => {
        // Restore removed columns
        try {
            await queryInterface.addColumn('Products', 'productCode', {
                type: Sequelize.STRING,
                allowNull: true
            });
        } catch (error) {
            console.log('Error restoring productCode:', error.message);
        }

        try {
            await queryInterface.addColumn('Products', 'view', {
                type: Sequelize.INTEGER,
                allowNull: true,
                defaultValue: 0
            });
        } catch (error) {
            console.log('Error restoring view:', error.message);
        }

        try {
            await queryInterface.addColumn('Products', 'madeby', {
                type: Sequelize.STRING,
                allowNull: true
            });
        } catch (error) {
            console.log('Error restoring madeby:', error.message);
        }

        try {
            await queryInterface.addColumn('Products', 'material', {
                type: Sequelize.STRING,
                allowNull: true
            });
        } catch (error) {
            console.log('Error restoring material:', error.message);
        }

        // Remove new columns
        try {
            await queryInterface.removeColumn('Products', 'description');
        } catch (error) {
            console.log('Error removing description:', error.message);
        }

        try {
            await queryInterface.removeColumn('Products', 'classificationId');
        } catch (error) {
            console.log('Error removing classificationId:', error.message);
        }

        try {
            await queryInterface.removeColumn('Products', 'originalPrice');
        } catch (error) {
            console.log('Error removing originalPrice:', error.message);
        }

        try {
            await queryInterface.removeColumn('Products', 'discountPrice');
        } catch (error) {
            console.log('Error removing discountPrice:', error.message);
        }

        try {
            await queryInterface.removeColumn('Products', 'weight');
        } catch (error) {
            console.log('Error removing weight:', error.message);
        }

        try {
            await queryInterface.removeColumn('Products', 'image');
        } catch (error) {
            console.log('Error removing image:', error.message);
        }
    }
};

