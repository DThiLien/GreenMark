'use strict';
const {
    Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    class Voucher extends Model {
        /**
         * Helper method for defining associations.
         * This method is not a part of Sequelize lifecycle.
         * The `models/index` file will call this method automatically.
         */
        static associate(models) {
            Voucher.belongsTo(models.TypeVoucher, { foreignKey: 'typeVoucherId', targetKey: 'id', as: 'typeVoucherOfVoucherData' })
            Voucher.hasMany(models.OrderProduct, { foreignKey: 'voucherId', as: 'voucherData' })
            Voucher.belongsToMany(models.Category, { 
                through: models.VoucherCategory, 
                foreignKey: 'voucherId', 
                as: 'categories' 
            });
            Voucher.hasMany(models.VoucherCategory, { foreignKey: 'voucherId', as: 'voucherCategories' });
            Voucher.belongsToMany(models.User, { 
                through: models.VoucherUser, 
                foreignKey: 'voucherId', 
                as: 'users' 
            });
            Voucher.hasMany(models.VoucherUser, { foreignKey: 'voucherId', as: 'voucherUsers' });
        }
    };
    Voucher.init({
        fromDate: DataTypes.STRING,
        toDate: DataTypes.STRING,
        typeVoucherId: DataTypes.INTEGER,
        amount: DataTypes.INTEGER,
        codeVoucher: DataTypes.STRING,
        nameVoucher: DataTypes.STRING,
        description: DataTypes.TEXT,
        scopeApply: {
            type: DataTypes.STRING,
            defaultValue: 'ALL'
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
        }
    }, {
        sequelize,
        modelName: 'Voucher',
    });
    return Voucher;
};