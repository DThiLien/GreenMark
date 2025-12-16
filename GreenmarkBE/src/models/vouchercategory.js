'use strict';
const {
    Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    class VoucherCategory extends Model {
        static associate(models) {
            VoucherCategory.belongsTo(models.Voucher, { foreignKey: 'voucherId', as: 'voucherData' });
            VoucherCategory.belongsTo(models.Category, { foreignKey: 'categoryId', as: 'categoryData' });
        }
    };
    VoucherCategory.init({
        voucherId: DataTypes.INTEGER,
        categoryId: DataTypes.INTEGER
    }, {
        sequelize,
        modelName: 'VoucherCategory',
        tableName: 'Voucher_Categories',
        freezeTableName: true
    });
    return VoucherCategory;
};


