'use strict';

const {
    Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    class Product extends Model {

        static associate(models) {
            // categoryId in Products is INTEGER (Category.id), not Allcode.code
            Product.belongsTo(models.Category, { foreignKey: 'categoryId', targetKey: 'id', as: 'categoryData' })
            // statusId is STRING code from Allcode
            Product.belongsTo(models.Allcode, { foreignKey: 'statusId', targetKey: 'code', as: 'statusData' })
            // classificationId in Products is INTEGER (Classification.id)
            Product.belongsTo(models.Classification, { foreignKey: 'classificationId', targetKey: 'id', as: 'classificationData' })
        }
    };
    Product.init({
        name: DataTypes.STRING,
        categoryId: DataTypes.INTEGER, // Danh mục (INTEGER to match database)
        classificationId: DataTypes.INTEGER, // Phân loại (INTEGER to match Classification.id)
        statusId: DataTypes.STRING, // Trạng thái
        originalPrice: DataTypes.BIGINT, // Giá gốc (old price)
        discountPrice: DataTypes.BIGINT, // Giá bán (new price)
        weight: DataTypes.STRING, // Trọng lượng tối thiểu
        description: DataTypes.TEXT('long'), // Mô tả
        image: DataTypes.BLOB('long'), // Hình ảnh sản phẩm
        brand: DataTypes.STRING, // Thương hiệu sản phẩm
        origin: DataTypes.STRING // Xuất xứ sản phẩm
    }, {
        sequelize,
        modelName: 'Product',
        tableName: 'Products', // Match the actual database table name from migration
        freezeTableName: true, // Prevent Sequelize from changing the table name
    });
    return Product;
};