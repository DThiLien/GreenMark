'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        return queryInterface.addColumn('Allcodes', 'image', {
            type: Sequelize.BLOB('long'),
            allowNull: true
        });
    },

    down: async (queryInterface, Sequelize) => {
        return queryInterface.removeColumn('Allcodes', 'image');
    }
};
