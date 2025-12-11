import db from "../models/index";
require('dotenv').config();
const { Op } = require("sequelize");

// Hàm tiện ích để chuyển đổi Base64 thành binary
const convertImageBase64 = (image) => {
    if (image) {
        try {
            return Buffer.from(image, 'base64').toString('binary');
        } catch (e) {
            console.error('Error converting blog image:', e);
            return null;
        }
    }
    return null;
}

/**
 * [HÀM CHÍNH] Tạo bài viết blog mới.
 * Yêu cầu tối thiểu: title, image, content (dùng để lưu nội dung chính).
 */
let createNewBlog = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            // Kiểm tra các tham số bắt buộc (Đã bỏ contentMarkdown)
            if (!data.title || !data.image || !data.content) {
                console.log('Missing parameter:', { title: !!data.title, image: !!data.image, content: !!data.content, data });
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
            } else {
                await db.Blog.create({
                    title: data.title,
                    statusId: data.statusId || 'S1',
                    image: data.image,
                    // Bỏ contentMarkdown
                    content: data.content, // Dùng content cho nội dung chính
                })
                resolve({
                    errCode: 0,
                    errMessage: 'Create new blog success'
                })
            }
        } catch (error) {
            reject(error)
        }
    })
}

/**
 * [HÀM CHÍNH] Lấy chi tiết blog theo ID và tăng lượt xem (view).
 * (Không cần thay đổi)
 */
let getDetailBlogById = (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
            } else {
                let blog = await db.Blog.findOne({
                    where: { id: id },
                    include: [
                        { model: db.Comment, as: 'commentData', attributes: ['id', 'content', 'userId', 'createdAt'] },
                    ],
                    raw: true,
                    nest: true
                });

                if (blog) {
                    blog.image = convertImageBase64(blog.image);
                    resolve({
                        errCode: 0,
                        data: blog
                    });
                } else {
                    resolve({
                        errCode: 2,
                        errMessage: 'Blog not found!'
                    });
                }
            }
        } catch (error) {
            reject(error)
        }
    })
}

/**
 * [HÀM PHỤ TRỢ] Hàm chung để lấy danh sách blog (Hỗ trợ phân trang, lọc và tìm kiếm).
 * (Không cần thay đổi)
 */
const getBlogList = async (data, orderBy) => {
    let objectFilter = {
        where: {},
        include: [
            { model: db.Comment, as: 'commentData', attributes: ['id', 'content', 'userId', 'createdAt'] },
        ],
        order: orderBy,
        raw: true,
        nest: true
    };

    // Logic phân trang
    if (data && data.limit) {
        objectFilter.limit = +data.limit;
        objectFilter.offset = data.offset ? +data.offset : 0;
    }

    // Logic lọc và tìm kiếm
    if (data && data.statusId && data.statusId !== 'ALL') {
        if (data.statusId === 'ACTIVE') {
            objectFilter.where.statusId = { [Op.or]: ['S1', 'S2'] };
        } else {
            objectFilter.where.statusId = data.statusId;
        }
    }
    if (data && data.keyword && data.keyword !== '') {
        objectFilter.where.title = { [Op.substring]: data.keyword };
    }

    console.log('getBlogList - objectFilter where:', objectFilter.where);
    console.log('getBlogList - objectFilter limit:', objectFilter.limit);
    let res = await db.Blog.findAndCountAll(objectFilter);
    console.log('getBlogList - found blogs:', res.count);

    if (res.rows && res.rows.length > 0) {
        for (let i = 0; i < res.rows.length; i++) {
            res.rows[i].image = convertImageBase64(res.rows[i].image);
        }
    }
    return res;
}

/**
 * [HÀM CHÍNH] Lấy tất cả blog (hỗ trợ Admin) - Order theo thời gian tạo mới nhất.
 * (Không cần thay đổi)
 */
let getAllBlog = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            console.log('getAllBlog - data:', data);
            let res = await getBlogList(data, [['createdAt', 'DESC']]);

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

/**
 * [HÀM CHÍNH] Lấy danh sách blog nổi bật (StatusId = S1, Order theo View).
 * (Không cần thay đổi)
 */
let getFeatureBlog = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            data.statusId = 'S1';
            let res = await getBlogList(data, [['createdAt', 'DESC']]);

            resolve({
                errCode: 0,
                data: res.rows
            })
        } catch (error) {
            reject(error)
        }
    })
}

/**
 * [HÀM CHÍNH] Lấy danh sách blog nổi bật với StatusId = S2 (Order theo CreatedAt).
 */
let getFeatureBlogS2 = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            // Đảm bảo data là object
            if (!data) {
                data = {};
            }
            data.statusId = 'S2';
            console.log('getFeatureBlogS2 - data:', data);
            let res = await getBlogList(data, [['createdAt', 'DESC']]);
            console.log('getFeatureBlogS2 - res.rows count:', res.rows ? res.rows.length : 0);

            resolve({
                errCode: 0,
                data: res.rows
            })
        } catch (error) {
            console.error('getFeatureBlogS2 error:', error);
            reject(error)
        }
    })
}

/**
 * [HÀM CHÍNH] Lấy danh sách blog mới nhất (StatusId = S1, Order theo CreatedAt).
 * (Không cần thay đổi)
 */
let getNewBlog = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            data.statusId = 'S1';
            let res = await getBlogList(data, [['createdAt', 'DESC']]);

            resolve({
                errCode: 0,
                data: res.rows
            })
        } catch (error) {
            reject(error)
        }
    })
}

/**
 * [HÀM CHÍNH] Cập nhật thông tin blog.
 * Yêu cầu: id, title, image, content (dùng cho nội dung chính).
 */
let updateBlog = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.title || !data.content || !data.image) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
            } else {
                let blog = await db.Blog.findOne({
                    where: { id: data.id },
                    raw: false
                })
                if (blog) {
                    blog.title = data.title;
                    blog.content = data.content;
                    blog.image = data.image;
                    blog.statusId = data.statusId;

                    await blog.save()
                    resolve({
                        errCode: 0,
                        errMessage: 'Update blog success'
                    })
                } else {
                    resolve({
                        errCode: 2,
                        errMessage: 'Blog not found!'
                    })
                }
            }

        } catch (error) {
            reject(error)
        }
    })
}

/**
 * [HÀM CHÍNH] Xóa blog theo ID.
 * (Không cần thay đổi)
 */
let deleteBlog = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
            } else {
                let blog = await db.Blog.findOne({
                    where: { id: data.id }
                })
                if (blog) {
                    await db.Blog.destroy({
                        where: { id: data.id }
                    })
                    resolve({
                        errCode: 0,
                        errMessage: 'Delete blog success'
                    })
                } else {
                    resolve({
                        errCode: 2,
                        errMessage: 'Blog not found!'
                    })
                }
            }

        } catch (error) {
            reject(error)
        }
    })
}

module.exports = {
    createNewBlog: createNewBlog,
    getDetailBlogById: getDetailBlogById,
    getAllBlog: getAllBlog,
    updateBlog: updateBlog,
    deleteBlog: deleteBlog,
    getFeatureBlog: getFeatureBlog,
    getFeatureBlogS2: getFeatureBlogS2,
    getNewBlog: getNewBlog
}