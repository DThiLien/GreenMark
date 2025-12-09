'use strict';

const { sequelize } = require("../models");

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // Remove contentHTML column from Products table
        await queryInterface.removeColumn('Products', 'contentHTML');
        
        // Remove contentMarkdown column from Products table
        await queryInterface.removeColumn('Products', 'contentMarkdown');
    },

    down: async (queryInterface, Sequelize) => {
        // Restore columns if needed (rollback)
        await queryInterface.addColumn('Products', 'contentHTML', {
            type: Sequelize.TEXT('long'),
            allowNull: true
        });
        
        await queryInterface.addColumn('Products', 'contentMarkdown', {
            type: Sequelize.TEXT('long'),
            allowNull: true
        });
    }
};

