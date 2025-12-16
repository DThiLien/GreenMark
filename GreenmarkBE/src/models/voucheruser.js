'use strict';
const {
    Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    class VoucherUser extends Model {
        static associate(models) {
            VoucherUser.belongsTo(models.Voucher, { foreignKey: 'voucherId', as: 'voucherData' });
            VoucherUser.belongsTo(models.User, { foreignKey: 'userId', as: 'userData' });
        }
    };
    VoucherUser.init({
        voucherId: DataTypes.INTEGER,
        userId: DataTypes.INTEGER,
        status: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
            comment: '0: chưa sử dụng, 1: đã sử dụng'
        },
        usedAt: DataTypes.DATE
    }, {
        sequelize,
        modelName: 'VoucherUser',
        tableName: 'Voucher_Users',
        freezeTableName: true
    });
    return VoucherUser;
};


