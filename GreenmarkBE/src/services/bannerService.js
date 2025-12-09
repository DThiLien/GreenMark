import db from "../models/index";
require('dotenv').config();
const { Op } = require("sequelize");
let createNewBanner = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.image1 || !data.image2 || !data.image3 || !data.name) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
            } else {
                await db.Banner.create({
                    name: data.name,
                    image1: data.image1,
                    image2: data.image2,
                    image3: data.image3,
                    statusId: 'S1'
                })
                resolve({
                    errCode: 0,
                    errMessage: 'ok'
                })
            }
        } catch (error) {
            reject(error)
        }
    })
}
let getDetailBanner = (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
            } else {
                let res = await db.Banner.findOne({
                    where: { id: id }
                })
                if (res) {
                    if (res.image1) {
                        res.image1 = new Buffer(res.image1, 'base64').toString('binary');
                    }
                    if (res.image2) {
                        res.image2 = new Buffer(res.image2, 'base64').toString('binary');
                    }
                    if (res.image3) {
                        res.image3 = new Buffer(res.image3, 'base64').toString('binary');
                    }
                }
                resolve({
                    errCode: 0,
                    data: res
                })
            }
        } catch (error) {
            reject(error)
        }
    })
}
let getAllBanner = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let objectFilter = {
                where: { statusId: 'S1' },
             
            }
            if (data.limit && data.offset) {
                objectFilter.limit = +data.limit
                objectFilter.offset = +data.offset
            }
            if(data.keyword !=='') objectFilter.where = {...objectFilter.where, name: {[Op.substring]: data.keyword  } }
            let res = await db.Banner.findAndCountAll(objectFilter)
                if (res.rows && res.rows.length > 0) {
                    res.rows.map(item => {
                        if (item.image1) {
                            item.image1 = new Buffer(item.image1, 'base64').toString('binary');
                        }
                        if (item.image2) {
                            item.image2 = new Buffer(item.image2, 'base64').toString('binary');
                        }
                        if (item.image3) {
                            item.image3 = new Buffer(item.image3, 'base64').toString('binary');
                        }
                    })
                }
                resolve({
                    errCode: 0,
                    data: res.rows,
                    count: res.count
                })
            


        } catch (error) {
            reject(error)
        }
    })
}
let updateBanner = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id || !data.image1 || !data.image2 || !data.image3 || !data.name) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
            } else {
                let banner = await db.Banner.findOne({
                    where: { id: data.id },
                    raw: false
                })
                if (banner) {
                    banner.name = data.name;
                    banner.image1 = data.image1;
                    banner.image2 = data.image2;
                    banner.image3 = data.image3;

                    await banner.save()
                    resolve({
                        errCode: 0,
                        errMessage: 'ok'
                    })
                }
            }

        } catch (error) {
            reject(error)
        }
    })
}
let deleteBanner = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
            } else {
                let banner = await db.Banner.findOne({
                    where: { id: data.id }
                })
                if (banner) {
                    await db.Banner.destroy({
                        where: { id: data.id }
                    })
                    resolve({
                        errCode: 0,
                        errMessage: 'ok'
                    })
                }
            }

        } catch (error) {
            reject(error)
        }
    })
}
module.exports = {
    createNewBanner: createNewBanner,
    getDetailBanner: getDetailBanner,
    getAllBanner: getAllBanner,
    updateBanner: updateBanner,
    deleteBanner: deleteBanner
}