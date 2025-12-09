'use strict';
const {
    Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    class Banner extends Model {
        static associate(models) {

        }
    };
    Banner.init({
        name: DataTypes.STRING,
        statusId: DataTypes.STRING,
        image1: DataTypes.BLOB('long'),
        image2: DataTypes.BLOB('long'),
        image3: DataTypes.BLOB('long')
    }, {
        sequelize,
        modelName: 'Banner',
    });
    return Banner;
};