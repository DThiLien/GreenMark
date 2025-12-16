import db from "../models/index";
import bcrypt from "bcryptjs";
import emailService from "./emailService";
import { v4 as uuidv4 } from 'uuid';
import CommonUtils from '../utils/CommonUtils';
const { Op } = require("sequelize");
require('dotenv').config();
const salt = bcrypt.genSaltSync(10);

let buildUrlEmail = (token, userId) => {

    let result = `${process.env.URL_REACT}/verify-email?token=${token}&userId=${userId}`;
    return result;
}

let hashUserPasswordFromBcrypt = (password) => {
    return new Promise(async (resolve, reject) => {
        try {
            let hashPassword = await bcrypt.hashSync(password, salt);
            resolve(hashPassword);
        } catch (error) {
            reject(error)
        }
    })
}
let checkUserEmail = (userEmail) => {
    return new Promise(async (resolve, reject) => {
        try {
            let user = await db.User.findOne({
                where: { email: userEmail }
            })
            if (user) {
                resolve(true)
            } else {
                resolve(false)
            }
        } catch (error) {
            reject(error)
        }
    })
}
let handleCreateNewUser = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.email || !data.lastName) {
                resolve({
                    errCode: 2,
                    errMessage: 'Missing required parameters !'
                })
            } else {
                let check = await checkUserEmail(data.email);
                if (check === true) {
                    resolve({
                        errCode: 1,
                        errMessage: 'Your email is already in used, Plz try another email!'
                    })
                } else {
                    let hashPassword = await hashUserPasswordFromBcrypt(data.password);
                    await db.User.create({
                        email: data.email,
                        password: hashPassword,
                        firstName: data.firstName,
                        lastName: data.lastName,
                        address: data.address,
                        roleId: data.roleId,
                        genderId: data.genderId,
                        phonenumber: data.phonenumber,
                        image: data.avatar,
                        dob: data.dob,
                        isActiveEmail: 1,
                        isActive: 1,
                        statusId: 'S1',
                        usertoken: '',
                    })
                    resolve({
                        errCode: 0,
                        message: 'OK'
                    })
                }

            }

        } catch (error) {
            reject(error)
        }
    })
}

let deleteUser = (userId) => {
    return new Promise(async (resolve, reject) => {
        try {

            if (!userId) {
                resolve({
                    errCode: 1,
                    errMessage: `Missing required parameters !`
                })
            } else {
                let foundUser = await db.User.findOne({
                    where: { id: userId }
                })
                if (!foundUser) {
                    resolve({
                        errCode: 2,
                        errMessage: `The user isn't exist`
                    })
                }
                await db.User.destroy({
                    where: { id: userId }
                })
                resolve({
                    errCode: 0,
                    message: `The user is deleted`
                })
            }

        } catch (error) {
            reject(error)
        }
    })
}
let updateUserData = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id) {
                resolve({
                    errCode: 2,
                    errMessage: `Missing required parameters`
                })
            } else {
                let user = await db.User.findOne({
                    where: { id: data.id },
                    raw: false
                })
                if (user) {
                    user.firstName = data.firstName
                    user.lastName = data.lastName
                    user.address = data.address
                    user.roleId = data.roleId
                    // Allow genderId to be empty string or null
                    user.genderId = data.genderId || null
                    user.phonenumber = data.phonenumber
                    user.dob = data.dob
                    if (data.statusId !== undefined) {
                        user.statusId = data.statusId
                    }
                    if (data.isActive !== undefined) {
                        user.isActive = data.isActive === true || data.isActive === 1 || data.isActive === '1'
                            ? 1
                            : 0
                    }
                    if (data.image) {
                        user.image = data.image
                    }
                    await user.save();
                    resolve({
                        errCode: 0,
                        errMessage: 'Update the user succeeds!'
                    })
                } else {
                    resolve({
                        errCode: 1,
                        errMessage: 'User not found!'
                    })
                }
            }

        } catch (error) {
            reject(error)
        }
    })
}
let handleLogin = (data) => {
    return new Promise(async (resolve, reject) => {
        try {

            if (!data.email || !data.password) {
                resolve({
                    errCode: 4,
                    errMessage: 'Missing required parameters!'
                })
            }
            else {
                let userData = {};

                let user = await db.User.findOne({
                    attributes: ['email', 'roleId', 'password', 'firstName', 'lastName', 'id', 'isActive', 'statusId'],
                    where: { email: data.email },
                    raw: true
                })

                if (!user) {
                    userData.errCode = 1;
                    userData.errMessage = `Your's email isn't exist in your system. plz try other email`
                    resolve(userData)
                    return
                }

                if (user.isActive === false || user.isActive === 0) {
                    userData.errCode = 5;
                    userData.errMessage = 'Tài khoản đang bị khóa hoạt động, vui lòng liên hệ admin để mở'
                    resolve(userData)
                    return
                }

                if (user.statusId && user.statusId !== 'S1') {
                    userData.errCode = 2;
                    userData.errMessage = 'Tài khoản đang bị khóa hoạt động, vui lòng liên hệ admin để mở'
                    resolve(userData)
                    return
                }

                let check = await bcrypt.compareSync(data.password, user.password);
                if (check) {
                    userData.errCode = 0;
                    userData.errMessage = 'Ok';

                    delete user.password;

                    userData.user = user;
                    userData.accessToken = CommonUtils.encodeToken(user.id)
                } else {
                    userData.errCode = 3;
                    userData.errMessage = 'Wrong password';
                }
                resolve(userData);
            }


        } catch (error) {
            reject(error)
        }
    })
}
let handleChangePassword = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id || !data.password || !data.oldpassword) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let user = await db.User.findOne({
                    where: { id: data.id },
                    raw: false
                })
                if (await bcrypt.compareSync(data.oldpassword, user.password)) {
                    if (user) {
                        user.password = await hashUserPasswordFromBcrypt(data.password);
                        await user.save();
                    }
                    resolve({
                        errCode: 0,
                        errMessage: 'ok'
                    })
                }
                else {
                    resolve({
                        errCode: 2,
                        errMessage: 'Mật khẩu cũ không chính xác'
                    })
                }

            }
        } catch (error) {
            reject(error)
        }
    })
}
let getAllUser = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let objectFilter = {
                where: {},
                attributes: {
                    exclude: ['password']
                    // Include image explicitly
                },
                include: [
                    { model: db.Allcode, as: 'roleData', attributes: ['value', 'code'] },
                    { model: db.Allcode, as: 'genderData', attributes: ['value', 'code'] },
                ],
                raw: false, // Keep as false to get model instance
                nest: true
            }
            if (data.limit && data.offset) {
                objectFilter.limit = +data.limit
                objectFilter.offset = +data.offset
            }
            if (data.keyword) objectFilter.where = { ...objectFilter.where, phonenumber: { [Op.substring]: data.keyword } }
            if (data.statusId) {
                objectFilter.where = { ...objectFilter.where, statusId: data.statusId }
            }
            if (data.isActive !== undefined) {
                const activeValue = data.isActive === '1' || data.isActive === 1 || data.isActive === true;
                objectFilter.where = { ...objectFilter.where, isActive: activeValue };
            }
            let res = await db.User.findAndCountAll(objectFilter)
            
            // Process users to include image and order count
            let processedUsers = []
            for (let i = 0; i < res.rows.length; i++) {
                // Get user instance first to access image before converting to plain
                const userInstance = res.rows[i]
                
                // Extract image directly from instance (before get({ plain: true }))
                let imageData = null
                if (userInstance.image) {
                    try {
                        const imageBuffer = userInstance.image
                        const base64Regex = /^[A-Za-z0-9+/=]+$/

                        // If stored as Buffer that actually contains base64 text, decode as utf8
                        if (Buffer.isBuffer(imageBuffer)) {
                            const utf8String = imageBuffer.toString('utf8')
                            if (base64Regex.test(utf8String.trim())) {
                                imageData = utf8String.trim()
                            } else {
                                // assume real binary
                                imageData = imageBuffer.toString('base64')
                            }
                        } else if (typeof imageBuffer === 'string') {
                            imageData = imageBuffer.trim()
                        } else if (imageBuffer && typeof imageBuffer === 'object' && imageBuffer.data) {
                            // Sequelize BLOB format
                            const buffer = Buffer.from(imageBuffer.data)
                            const utf8String = buffer.toString('utf8')
                            if (base64Regex.test(utf8String.trim())) {
                                imageData = utf8String.trim()
                            } else {
                                imageData = buffer.toString('base64')
                            }
                        }
                    } catch (err) {
                        console.error('Error extracting image:', err, 'User ID:', userInstance.id)
                    }
                }
                
                // Convert to plain object
                let user = userInstance.get({ plain: true })
                
                // Set processed image
                user.image = imageData
                
                // Get order stats for this user
                // Orders are linked through AddressUser -> OrderProduct -> OrderDetail
                let addressUsers = await db.AddressUser.findAll({
                    where: { userId: user.id },
                    attributes: ['id'],
                    raw: true
                })
                
                let orderCount = 0
                let totalSpend = 0
                if (addressUsers && addressUsers.length > 0) {
                    let addressUserIds = addressUsers.map(addr => addr.id)
                    const orders = await db.OrderProduct.findAll({
                        where: {
                            addressUserId: { [Op.in]: addressUserIds }
                        },
                        attributes: ['id', 'orderstatus', 'createdAt'],
                        order: [['createdAt', 'DESC']],
                        raw: true
                    })
                    orderCount = orders.length

                    if (orders.length > 0) {
                        const orderIds = orders.map(o => o.id)
                        const orderDetails = await db.OrderDetail.findAll({
                            where: { orderId: { [Op.in]: orderIds } },
                            attributes: ['orderId', 'quantity', 'realPrice', 'createdAt'],
                            raw: true
                        })

                        // Tính tổng tiền theo đơn
                        const totalByOrder = {}
                        const createdAtByOrder = {}
                        orderDetails.forEach((od) => {
                            const qty = Number(od.quantity) || 0
                            const price = Number(od.realPrice) || 0
                            const amount = qty * price
                            totalByOrder[od.orderId] = (totalByOrder[od.orderId] || 0) + amount

                            // Lấy thời gian sớm nhất của OrderDetail làm thời gian đơn
                            const detailDate = od.createdAt ? new Date(od.createdAt) : null
                            if (detailDate && !isNaN(detailDate.getTime())) {
                                if (!createdAtByOrder[od.orderId] || detailDate < createdAtByOrder[od.orderId]) {
                                    createdAtByOrder[od.orderId] = detailDate
                                }
                            }
                        })

                        totalSpend = Object.values(totalByOrder).reduce((a, b) => a + b, 0)

                        // Lấy 5 đơn gần nhất để hiển thị
                        // Map kèm thời gian chuẩn hóa, sau đó sort theo thời gian mới nhất
                        const orderWithDate = orders.map(o => {
                            const orderDate = createdAtByOrder[o.id] || o.createdAt
                            const timeValue = orderDate ? new Date(orderDate).getTime() : 0
                            return {
                                code: `#${String(o.id).padStart(6, '0')}`,
                                date: orderDate,
                                status: o.orderstatus,
                                total: totalByOrder[o.id] || 0,
                                _timeValue: timeValue
                            }
                        })

                        const sortedOrders = orderWithDate
                            .sort((a, b) => (b._timeValue || 0) - (a._timeValue || 0))
                        user.recentOrders = sortedOrders
                            .slice(0, 5)
                            .map(({ _timeValue, ...rest }) => rest)

                        // Thời gian đơn hàng gần nhất (phục vụ ô thống kê)
                        user.lastOrderDate = sortedOrders[0]?._timeValue
                            ? new Date(sortedOrders[0]._timeValue)
                            : null
                    } else {
                        user.recentOrders = []
                        user.lastOrderDate = null
                    }
                }
                
                user.orderCount = orderCount
                user.totalSpend = totalSpend
                user.averageValue = orderCount > 0 ? Math.round(totalSpend / orderCount) : 0
                processedUsers.push(user)
            }
            
            resolve({
                errCode: 0,
                data: processedUsers,
                count: res.count
            })


        } catch (error) {
            reject(error)
        }
    })
}
let getDetailUserById = (userid) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!userid) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameters!'
                })
            } else {
                let res = await db.User.findOne({
                    where: { id: userid },
                    attributes: {
                        exclude: ['password']
                    },
                    include: [
                        { model: db.Allcode, as: 'roleData', attributes: ['value', 'code'], required: false },
                        { model: db.Allcode, as: 'genderData', attributes: ['value', 'code'], required: false },
                    ],
                    raw: false
                })
                
                if (!res) {
                    resolve({
                        errCode: 1,
                        errMessage: 'User not found!'
                    })
                    return
                }
                
                // Convert to plain object and ensure genderId is included
                res = res.get({ plain: true });
                
                // Ensure genderId is set - prioritize genderData.code, then use genderId from user table
                // If genderId is empty string or null, keep it as empty string for dropdown
                if (res.genderData && res.genderData.code) {
                    res.genderId = res.genderData.code;
                } else if (res.genderId) {
                    // Keep the existing genderId from user table
                    res.genderId = String(res.genderId);
                } else {
                    // If no genderId and no genderData, set to empty string
                    res.genderId = '';
                }
                
                if (res.image) {
                    res.image = new Buffer(res.image, 'base64').toString('binary');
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
let getDetailUserByEmail = (email) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!email) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameters!'
                })
            } else {
                let res = await db.User.findOne({
                    where: { id: userid, statusId: 'S1' },
                    attributes: ['password']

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
let handleSendVerifyEmailUser = (data) => {
    return new Promise(async (resolve, reject) => {
        try {

            if (!data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let user = await db.User.findOne({
                    where: { id: data.id },
                    attributes: {
                        exclude: ['password']
                    },
                    raw: false
                })

                if (user) {
                    let token = uuidv4();
                    user.usertoken = token;
                    await emailService.sendSimpleEmail({
                        firstName: user.firstName,
                        lastName: user.lastName,
                        redirectLink: buildUrlEmail(token, user.id),
                        email: user.email,
                        type: 'verifyEmail'
                    })
                    await user.save();

                }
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
let handleVerifyEmailUser = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id || !data.token) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let user = await db.User.findOne({
                    where: {
                        id: data.id,
                        usertoken: data.token
                    },
                    attributes: {
                        exclude: ['password']
                    },
                    raw: false
                })

                if (user) {
                    user.isActiveEmail = 1
                    user.usertoken = "";

                    await user.save();
                    resolve({
                        errCode: 0,
                        errMessage: 'ok'
                    })

                } else {
                    resolve({
                        errCode: 2,
                        errMessage: 'User not found!'
                    })
                }

            }
        } catch (error) {
            reject(error)
        }
    })
}
let handleSendEmailForgotPassword = (email) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!email) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let check = await checkUserEmail(email)
                if (check === true) {
                    let user = await db.User.findOne({
                        where: { email: email },
                        attributes: {
                            exclude: ['password']
                        },
                        raw: false
                    })

                    if (user) {
                        let token = uuidv4();
                        user.usertoken = token;
                        await emailService.sendSimpleEmail({
                            firstName: user.firstName,
                            lastName: user.lastName,
                            redirectLink: `${process.env.URL_REACT}/verify-forgotpassword?token=${token}&userId=${user.id}`,
                            email: user.email,
                            type: 'forgotpassword'
                        })
                        await user.save();

                    }
                    resolve({
                        errCode: 0,
                        errMessage: 'ok'
                    })
                } else {
                    resolve({
                        errCode: 2,
                        errMessage: `Your's email isn't exist in your system. plz try other email`
                    })
                }



            }
        } catch (error) {
            reject(error)
        }
    })
}
let handleForgotPassword = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id || !data.token || !data.password) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let user = await db.User.findOne({
                    where: {
                        id: data.id,
                        usertoken: data.token
                    },
                    attributes: {
                        exclude: ['password']
                    },
                    raw: false
                })

                if (user) {
                    user.password = await hashUserPasswordFromBcrypt(data.password);
                    user.usertoken = "";

                    await user.save();

                }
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
let checkPhonenumberEmail = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let phone = await db.User.findOne({
                where: { phonenumber: data.phonenumber }
            })
            let email = await db.User.findOne({
                where: { email: data.email }
            })
            if (phone) {
                resolve({
                    isCheck: true,
                    errMessage: "Số điện thoại đã tồn tại"
                })
            }
            if (email) {
                resolve({
                    isCheck: true,
                    errMessage: "Email đã tồn tại"
                })
            }

            resolve({
                isCheck: false,
                errMessage: "Hợp lệ"
            })

        } catch (error) {
            reject(error)
        }
    })
}
let getExchangeRate = () => {
    return new Promise(async (resolve, reject) => {
        try {
            const https = require('https');
            https.get('https://tygia.com/json.php?ran=0&gold=0&bank=VIETCOM&date=now', (res) => {
                let data = '';
                res.on('data', (chunk) => {
                    data += chunk;
                });
                res.on('end', () => {
                    try {
                        const jsonData = JSON.parse(data);
                        resolve({
                            errCode: 0,
                            data: jsonData
                        });
                    } catch (parseError) {
                        resolve({
                            errCode: -1,
                            errMessage: 'Failed to parse exchange rate data',
                            data: null
                        });
                    }
                });
            }).on('error', (error) => {
                resolve({
                    errCode: -1,
                    errMessage: 'Failed to fetch exchange rate',
                    data: null
                });
            });
        } catch (error) {
            resolve({
                errCode: -1,
                errMessage: 'Failed to fetch exchange rate',
                data: null
            });
        }
    });
}

module.exports = {
    handleCreateNewUser: handleCreateNewUser,
    deleteUser: deleteUser,
    updateUserData: updateUserData,
    handleLogin: handleLogin,
    handleChangePassword: handleChangePassword,
    getAllUser: getAllUser,
    getDetailUserById: getDetailUserById,
    handleSendVerifyEmailUser: handleSendVerifyEmailUser,
    handleVerifyEmailUser: handleVerifyEmailUser,
    handleSendEmailForgotPassword: handleSendEmailForgotPassword,
    handleForgotPassword: handleForgotPassword,
    checkPhonenumberEmail: checkPhonenumberEmail
}