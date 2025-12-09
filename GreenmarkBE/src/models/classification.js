'use strict';
const {
    Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    class Classification extends Model {
        static associate(models) {
            Classification.belongsTo(models.Category, { foreignKey: 'categoryId', as: 'categoryData' })
        }
    };
    Classification.init({
        categoryId: DataTypes.INTEGER,
        name: DataTypes.STRING,
        code: DataTypes.STRING
    }, {
        sequelize,
        modelName: 'Classification',
    });
    return Classification;
};

