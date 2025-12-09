import db from "../models/index";
const { Op } = require("sequelize");


let createNewAddressUser = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.userId) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
            } else {
                // If this address is set as default, unset all other default addresses for this user
                if (data.isDefault) {
                    await db.AddressUser.update(
                        { isDefault: false },
                        { where: { userId: data.userId } }
                    );
                }
                
                await db.AddressUser.create({
                    userId: data.userId,
                    shipName: data.shipName,
                    shipAdress: data.shipAdress,
                    shipEmail: data.shipEmail,
                    shipPhonenumber: data.shipPhonenumber,
                    isDefault: data.isDefault || false,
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
let getAllAddressUserByUserId = (userId) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!userId) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
            } else {
                let res = await db.AddressUser.findAll({
                    where: { userId: userId },
                    order: [['isDefault', 'DESC'], ['createdAt', 'ASC']] // Sort by isDefault first, then by createdAt
                })
                
                // Convert to plain objects and ensure isDefault is boolean
                let addresses = res.map(addr => {
                    let plainAddr = addr.get ? addr.get({ plain: true }) : addr;
                    return {
                        ...plainAddr,
                        isDefault: plainAddr.isDefault === true || plainAddr.isDefault === 1
                    };
                });
                
                // If no address has isDefault = true, set the first one as default
                const hasDefault = addresses.some(addr => addr.isDefault === true);
                if (addresses.length > 0 && !hasDefault) {
                    // Set first address as default in database
                    await db.AddressUser.update(
                        { isDefault: true },
                        { where: { id: addresses[0].id } }
                    );
                    addresses[0].isDefault = true;
                }
                
                resolve({
                    errCode: 0,
                    data: addresses
                })
            }
        } catch (error) {
            reject(error)
        }
    })
}
let deleteAddressUser = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
            } else {
                let addressUser = await db.AddressUser.findOne({
                    where: {
                        id: data.id
                    }
                })
                if (addressUser) {
                    await db.AddressUser.destroy({
                        where: {
                            id: data.id
                        }
                    })
                    resolve({
                        errCode: 0,
                        errMessage: 'ok'
                    })
                } else {
                    resolve({
                        errCode: -1,
                        errMessage: 'Địa chỉ user không tìm thấy'
                    })
                }

            }
        } catch (error) {
            reject(error)
        }
    })
}
let editAddressUser = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id || !data.shipName || !data.shipAdress || !data.shipEmail || !data.shipPhonenumber) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
            } else {
                let addressUser = await db.AddressUser.findOne({
                    where: {
                        id: data.id,
                    },
                    raw: false
                })
                if (addressUser) {
                    // If this address is set as default, unset all other default addresses for this user
                    if (data.isDefault && addressUser.userId) {
                        await db.AddressUser.update(
                            { isDefault: false },
                            { where: { userId: addressUser.userId, id: { [Op.ne]: data.id } } }
                        );
                    }
                    
                    addressUser.shipName = data.shipName
                    addressUser.shipPhonenumber = data.shipPhonenumber
                    addressUser.shipAdress = data.shipAdress
                    addressUser.shipEmail = data.shipEmail
                    addressUser.isDefault = data.isDefault || false

                    await addressUser.save()
                    resolve({
                        errCode: 0,
                        errMessage: 'ok'
                    })
                } else {
                    resolve({
                        errCode: 0,
                        errMessage: 'Địa chỉ người dùng không tồn tại'
                    })
                }

            }
        } catch (error) {
            reject(error)
        }
    })
}
let getDetailAddressUserById = (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
            } else {
                let res = await db.AddressUser.findOne({
                    where: { id: id }

                })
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
module.exports = {
    createNewAddressUser: createNewAddressUser,
    getAllAddressUserByUserId: getAllAddressUserByUserId,
    deleteAddressUser: deleteAddressUser,
    editAddressUser: editAddressUser,
    getDetailAddressUserById: getDetailAddressUserById
}