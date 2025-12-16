'use strict';
const {
    Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    class Allcode extends Model {
        static associate(models) {
            Allcode.hasMany(models.User, { foreignKey: 'genderId', as: 'genderData' })
            Allcode.hasMany(models.User, { foreignKey: 'roleId', as: 'roleData' })
            Allcode.hasMany(models.Product, { foreignKey: 'statusId', as: 'statusData' })

            Allcode.hasMany(models.TypeVoucher, { foreignKey: 'typeVoucher', as: 'typeVoucherData' })
            Allcode.hasMany(models.OrderProduct, { foreignKey: 'orderstatus', as: 'statusOrderData' })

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