'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // Add 'content' column
        await queryInterface.addColumn('Blogs', 'content', {
            type: Sequelize.TEXT('long'),
            allowNull: true
        });

        // Remove unused columns
        await queryInterface.removeColumn('Blogs', 'shortdescription');
        await queryInterface.removeColumn('Blogs', 'subjectId');
        await queryInterface.removeColumn('Blogs', 'contentMarkdown');
        await queryInterface.removeColumn('Blogs', 'contentHTML');
        await queryInterface.removeColumn('Blogs', 'userId');
        await queryInterface.removeColumn('Blogs', 'view');
    },

    down: async (queryInterface, Sequelize) => {
        // Remove 'content' column
        await queryInterface.removeColumn('Blogs', 'content');

        // Restore columns (allowNull true since data is lost)
        await queryInterface.addColumn('Blogs', 'shortdescription', { type: Sequelize.TEXT('long') });
        await queryInterface.addColumn('Blogs', 'subjectId', { type: Sequelize.STRING });
        await queryInterface.addColumn('Blogs', 'contentMarkdown', { type: Sequelize.TEXT('long') });
        await queryInterface.addColumn('Blogs', 'contentHTML', { type: Sequelize.TEXT('long') });
        await queryInterface.addColumn('Blogs', 'userId', { type: Sequelize.INTEGER });
        await queryInterface.addColumn('Blogs', 'view', { type: Sequelize.INTEGER });
    }
};
