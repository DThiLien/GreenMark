import db from "../models/index";
const { Op } = require("sequelize");
let handleCreateNewAllCode = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.type || !data.value || !data.code) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameters !'
                })
            } else {

                let res = await db.Allcode.findOne({
                    where: { code: data.code }
                })

                if (res) {
                    resolve({
                        errCode: 2,
                        errMessage: 'Mã code đã tồn tại !'
                    })
                } else {
                    await db.Allcode.create({
                        type: data.type,
                        value: data.value,
                        code: data.code,
                        image: data.image ? Buffer.from(data.image, 'base64') : null
                    })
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
let getAllCodeService = (typeInput) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!typeInput) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameters !'
                })
            } else {
                // If type is CATEGORY, get from Categories table instead of Allcode
                if (typeInput === 'CATEGORY') {
                    let categories = await db.Category.findAll()
                    // Convert to Allcode format for compatibility
                    let formattedCategories = categories.map(cat => {
                        let formatted = {
                            id: cat.id,
                            type: 'CATEGORY',
                            value: cat.name,
                            code: cat.code,
                            createdAt: cat.createdAt,
                            updatedAt: cat.updatedAt
                        }
                        // Convert image to base64 if exists
                        if (cat.image) {
                            try {
                                let base64String = ''
                                if (Buffer.isBuffer(cat.image)) {
                                    base64String = cat.image.toString('base64')
                                } else if (typeof cat.image === 'string') {
                                    // If already a string, check if it's a data URL
                                    if (cat.image.startsWith('data:image/')) {
                                        // Extract base64 part from data URL
                                        const match = cat.image.match(/base64,(.+)$/)
                                        base64String = match ? match[1] : cat.image
                                    } else {
                                        base64String = cat.image
                                    }
                                } else {
                                    base64String = Buffer.from(cat.image).toString('base64')
                                }
                                // Return only base64 string, not data URL
                                formatted.image = base64String
                            } catch (e) {
                                console.log('Error converting category image to base64:', e)
                                formatted.image = null
                            }
                        }
                        return formatted
                    })
                    resolve({
                        errCode: 0,
                        data: formattedCategories
                    })
                } else {
                    // For other types, use Allcode table as before
                    try {
                        let allcode = await db.Allcode.findAll({
                            where: { type: typeInput },
                            attributes: {
                                exclude: ['image']
                            }
                        })

                        // Nếu không tìm thấy dữ liệu và type là ORDER_STATUS, tự động insert
                        if (allcode.length === 0 && typeInput === 'ORDER_STATUS') {
                            console.log('⚠️  Không tìm thấy dữ liệu ORDER_STATUS, đang tự động tạo...');
                            try {
                                const orderStatuses = [
                                    { code: "PENDING", value: "Chờ xác nhận" },
                                    { code: "CONFIRMED", value: "Đã xác nhận" },
                                    { code: "SHIPPING", value: "Đang vận chuyển" },
                                    { code: "COMPLETED", value: "Hoàn thành" },
                                    { code: "PAID", value: "Đã thanh toán" },
                                    { code: "CANCELLED", value: "Đã hủy" },
                                    { code: "REJECTED", value: "Từ chối" },
                                ];

                                for (const status of orderStatuses) {
                                    try {
                                        await db.Allcode.findOrCreate({
                                            where: { code: status.code, type: 'ORDER_STATUS' },
                                            defaults: {
                                                type: 'ORDER_STATUS',
                                                code: status.code,
                                                value: status.value
                                            }
                                        });
                                    } catch (createError) {
                                        console.error(`Lỗi khi tạo ${status.code}:`, createError.message);
                                    }
                                }

                                // Lấy lại dữ liệu sau khi insert
                                allcode = await db.Allcode.findAll({
                                    where: { type: typeInput }
                                });
                                console.log(`✅ Đã tự động tạo ${allcode.length} trạng thái ORDER_STATUS`);
                            } catch (autoInsertError) {
                                console.error('Lỗi khi tự động insert ORDER_STATUS:', autoInsertError);
                            }
                        }

                        resolve({
                            errCode: 0,
                            data: allcode
                        })
                    } catch (dbError) {
                        console.error('Database error in getAllCodeService:', dbError);
                        console.error('Error message:', dbError.message);
                        console.error('Error stack:', dbError.stack);
                        console.error('Type requested:', typeInput);
                        resolve({
                            errCode: -1,
                            errMessage: `Error querying database for type: ${typeInput}. ${dbError.message || ''}`,
                            data: []
                        })
                    }
                }
            }
        } catch (error) {
            console.error('Error in getAllCodeService:', error);
            reject(error)
        }
    })
}
let handleUpdateAllCode = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.value || !data.code || !data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameters !'
                })
            } else {
                let res = await db.Allcode.findOne({
                    where: {
                        id: data.id
                    },
                    raw: false
                })
                if (res) {
                    res.value = data.value
                    res.code = data.code
                    if (data.image !== undefined) {
                        res.image = data.image ? Buffer.from(data.image, 'base64') : null
                    }
                    await res.save();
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
let getDetailAllCodeById = (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameters !'
                })
            } else {
                let data = await db.Allcode.findOne({
                    where: { id: id }
                })
                if (data && data.image) {
                    data.image = data.image.toString('base64')
                }
                resolve({
                    errCode: 0,
                    data: data
                })
            }
        } catch (error) {
            reject(error)
        }
    })
}
let handleDeleteAllCode = (allcodeId) => {
    return new Promise(async (resolve, reject) => {
        try {

            if (!allcodeId) {
                resolve({
                    errCode: 1,
                    errMessage: `Missing required parameters !`
                })
            } else {
                let foundAllCode = await db.Allcode.findOne({
                    where: { id: allcodeId }
                })
                if (!foundAllCode) {
                    resolve({
                        errCode: 2,
                        errMessage: `The allCode isn't exist`
                    })
                }
                await db.Allcode.destroy({
                    where: { id: allcodeId }
                })
                resolve({
                    errCode: 0,
                    message: `The allCode is deleted`
                })
            }

        } catch (error) {
            reject(error)
        }
    })
}
let getListAllCodeService = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let objectFilter = {
                where: { type: data.type },
                attributes: {
                    exclude: ['image']
                }
            }
            if (data.limit && data.offset) {
                objectFilter.limit = +data.limit
                objectFilter.offset = +data.offset
            }
            if (data.keyword !== '') objectFilter.where = { ...objectFilter.where, value: { [Op.substring]: data.keyword } }
            let allcode = await db.Allcode.findAndCountAll(objectFilter)
            // Convert image to base64 for each category
            for (let i = 0; i < allcode.rows.length; i++) {
                if (allcode.rows[i].image) {
                    allcode.rows[i].image = allcode.rows[i].image.toString('base64')
                }
            }
            resolve({
                errCode: 0,
                data: allcode.rows,
                count: allcode.count
            })

        } catch (error) {
            reject(error)
        }
    })
}
let getAllCategoryBlog = (typeInput) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!typeInput) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameters !'
                })
            } else {

                let allcode = await db.Allcode.findAll({
                    where: { type: typeInput }
                })
                for (let i = 0; i < allcode.length; i++) {
                    let blog = await db.Blog.findAll({ where: { subjectId: allcode[i].code } })
                    if (blog)
                        allcode[i].countPost = blog.length
                    // Convert image to base64
                    if (allcode[i].image) {
                        allcode[i].image = allcode[i].image.toString('base64')
                    }
                }


                resolve({
                    errCode: 0,
                    data: allcode
                })
            }
        } catch (error) {
            reject(error)
        }
    })
}
module.exports = {
    handleCreateNewAllCode: handleCreateNewAllCode,
    getAllCodeService: getAllCodeService,
    handleUpdateAllCode: handleUpdateAllCode,
    getDetailAllCodeById: getDetailAllCodeById,
    handleDeleteAllCode: handleDeleteAllCode,
    getListAllCodeService: getListAllCodeService,
    getAllCategoryBlog: getAllCategoryBlog
}