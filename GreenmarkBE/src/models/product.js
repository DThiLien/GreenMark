'use strict';

const {
    Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    class Product extends Model {

        static associate(models) {
            // categoryId in Products is INTEGER (Category.id), not Allcode.code
            Product.belongsTo(models.Category, { foreignKey: 'categoryId', targetKey: 'id', as: 'categoryData' })
            // classificationId in Products is INTEGER (Classification.id), not Classification.code
            Product.belongsTo(models.Classification, { foreignKey: 'classificationId', targetKey: 'id', as: 'classificationData' })
            // statusId is STRING code from Allcode
            Product.belongsTo(models.Allcode, { foreignKey: 'statusId', targetKey: 'code', as: 'statusData' })
        }
    };
    Product.init({
        name: DataTypes.STRING,
        brand: DataTypes.STRING, // Thương hiệu
        categoryId: DataTypes.INTEGER, // Danh mục (INTEGER to match database)
        classificationId: DataTypes.INTEGER, // Phân loại (INTEGER to match database)
        statusId: DataTypes.STRING, // Trạng thái
        originalPrice: DataTypes.BIGINT, // Giá gốc (old price)
        discountPrice: DataTypes.BIGINT, // Giá bán (new price)
        weight: DataTypes.STRING, // Trọng lượng tối thiểu
        description: DataTypes.TEXT('long'), // Mô tả
        image: DataTypes.BLOB('long') // Hình ảnh sản phẩm
    }, {
        sequelize,
        modelName: 'Product',
        tableName: 'Products', // Match the actual database table name from migration
        freezeTableName: true, // Prevent Sequelize from changing the table name
    });
    return Product;
};