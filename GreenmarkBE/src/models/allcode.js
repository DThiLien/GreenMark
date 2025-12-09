'use strict';
const {
    Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    class Allcode extends Model {
        static associate(models) {
            Allcode.hasMany(models.User, { foreignKey: 'genderId', as: 'genderData' })
            Allcode.hasMany(models.User, { foreignKey: 'roleId', as: 'roleData' })
            // Removed: Allcode.hasMany(models.Product, { foreignKey: 'categoryId', as: 'categoryData' }) - categoryId is now INTEGER (Category.id)
            // Removed: Allcode.hasMany(models.Product, { foreignKey: 'brandId', as: 'brandData' }) - brandId column was removed
            Allcode.hasMany(models.Product, { foreignKey: 'statusId', as: 'statusData' })
            Allcode.hasMany(models.Blog, { foreignKey: 'subjectId', as: 'subjectData' })
            Allcode.hasMany(models.TypeVoucher, { foreignKey: 'typeVoucher', as: 'typeVoucherData' })
            Allcode.hasMany(models.ProductDetailSize, { foreignKey: 'sizeId', as: 'sizeData' })
            Allcode.hasMany(models.OrderProduct, { foreignKey: 'statusId', as: 'statusOrderData' })

        }
    };
    Allcode.init({
        type: DataTypes.STRING,
        value: DataTypes.STRING,
        code: DataTypes.STRING,
        image: DataTypes.BLOB('long')
    }, {
        sequelize,
        modelName: 'Allcode',
        tableName: 'Allcodes', // Match the actual database table name from migration
        freezeTableName: true, // Prevent Sequelize from changing the table name
    });
    return Allcode;
};