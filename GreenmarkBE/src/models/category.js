'use strict';
const {
    Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    class Category extends Model {
        static associate(models) {
            Category.hasMany(models.Product, { foreignKey: 'categoryId', as: 'categoryData' })
            Category.hasMany(models.Classification, { foreignKey: 'categoryId', as: 'classificationData' })
            Category.belongsToMany(models.Voucher, { 
                through: models.VoucherCategory, 
                foreignKey: 'categoryId', 
                as: 'vouchers' 
            });
            Category.hasMany(models.VoucherCategory, { foreignKey: 'categoryId', as: 'voucherCategories' });
        }
    };
    Category.init({
        name: DataTypes.STRING,
        code: DataTypes.STRING,
        image: DataTypes.BLOB('long')
        // Note: classifications are stored in separate Classifications table, not here
    }, {
        sequelize,
        modelName: 'Category',
    });
    return Category;
};

