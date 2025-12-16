'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // Add classificationId column if it doesn't exist
        try {
            await queryInterface.addColumn('Products', 'classificationId', {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'Classifications',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
            });
        } catch (error) {
            if (!error.message.includes('Duplicate column name')) {
                console.log('classificationId column may already exist:', error.message);
            }
        }
    },

    down: async (queryInterface, Sequelize) => {
        // Remove added column
        try {
            await queryInterface.removeColumn('Products', 'classificationId');
        } catch (error) {
            console.log('Error removing classificationId column:', error.message);
        }
    }
};


