import db from "../models/index";
import jsrecommender from 'js-recommender'
require('dotenv').config();
const { Op } = require("sequelize");
function dynamicSort(property) {
    var sortOrder = 1;
    if (property[0] === "-") {
        sortOrder = -1;
        property = property.substr(1);
    }
    return function (a, b) {
        /// sap xep tang dan
        var result = (a[property] < b[property]) ? -1 : (a[property] > b[property]) ? 1 : 0;
        return result * sortOrder;
    }
}
function dynamicSortMultiple() {

    var props = arguments;
    return function (obj1, obj2) {
        var i = 0, result = 0, numberOfProperties = props.length;
        /* try getting a different result from 0 (equal)
         * as long as we have extra properties to compare
         */
        while (result === 0 && i < numberOfProperties) {
            result = dynamicSort(props[i])(obj1, obj2);
            i++;
        }
        return result;
    }
}

let createNewProduct = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.categoryId || !data.classificationId || !data.name) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                // Extract base64 from image if it contains data URL prefix
                let base64Image = data.image;
                let imageBuffer = null;
                if (base64Image && typeof base64Image === 'string') {
                    // Remove data URL prefix if present
                    if (base64Image.includes(',')) {
                        base64Image = base64Image.split(',')[1];
                    }
                    // Remove any whitespace
                    base64Image = base64Image.trim();
                    // Convert image to buffer
                    try {
                        imageBuffer = Buffer.from(base64Image, 'base64');
                    } catch (error) {
                        console.error('Error converting image to buffer:', error);
                    }
                }
                
                let product = await db.Product.create({
                    name: data.name,
                    brand: data.brand || null, // Thương hiệu
                    categoryId: data.categoryId, // Danh mục
                    classificationId: data.classificationId || data.brandId, // Phân loại (danh mục id)
                    statusId: data.statusId || 'S1', // Trạng thái
                    originalPrice: data.originalPrice || null, // Giá gốc
                    discountPrice: data.discountPrice || null, // Giá bán
                    weight: data.weight || null, // Trọng lượng tối thiểu
                    description: data.description || null, // Mô tả
                    image: imageBuffer // Hình ảnh sản phẩm
                })
                
                resolve({
                    errCode: 0,
                    errMessage: 'ok'
                })
            }
        } catch (error) {
            console.error('Error creating product:', error);
            
            // Xử lý các lỗi database phổ biến
            if (error.name === 'SequelizeUniqueConstraintError') {
                resolve({
                    errCode: 2,
                    errMessage: `Mã sản phẩm hoặc tên sản phẩm đã tồn tại: ${error.errors?.map(e => e.message).join(', ') || error.message}`
                })
            } else if (error.name === 'SequelizeValidationError') {
                resolve({
                    errCode: 3,
                    errMessage: `Dữ liệu không hợp lệ: ${error.errors?.map(e => e.message).join(', ') || error.message}`
                })
            } else if (error.name === 'SequelizeForeignKeyConstraintError') {
                resolve({
                    errCode: 4,
                    errMessage: `Dữ liệu tham chiếu không hợp lệ: ${error.message}`
                })
            } else if (error.message && error.message.includes('Data too long')) {
                resolve({
                    errCode: 5,
                    errMessage: 'Dữ liệu quá dài. Vui lòng kiểm tra lại thông tin nhập vào.'
                })
            } else if (error.message && error.message.includes('max_allowed_packet')) {
                resolve({
                    errCode: 6,
                    errMessage: 'Kích thước dữ liệu quá lớn. Vui lòng giảm kích thước ảnh hoặc liên hệ quản trị viên để tăng giới hạn MySQL max_allowed_packet.'
                })
            } else {
                reject(error)
            }
        }
    })
}
let getAllProductAdmin = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            
            // Try to load products without associations first to see if basic query works
            let objectFilter = {
                raw: true,
                nest: true
            }
            
            // Build where clause
            let whereClause = {}
            
            // Only set limit/offset if both are provided and not empty strings
            if (data.limit && data.limit !== '' && data.offset !== undefined && data.offset !== '') {
                objectFilter.limit = +data.limit
                objectFilter.offset = +data.offset
            }

            if (data.categoryId && data.categoryId !== 'ALL') {
                // Convert to integer if it's a string
                const categoryId = typeof data.categoryId === 'string' ? parseInt(data.categoryId) : data.categoryId
                if (!isNaN(categoryId)) {
                    whereClause.categoryId = categoryId
                }
            }
            if (data.classificationId && data.classificationId !== 'ALL') {
                // Convert to integer if it's a string
                const classificationId = typeof data.classificationId === 'string' ? parseInt(data.classificationId) : data.classificationId
                if (!isNaN(classificationId)) {
                    whereClause.classificationId = classificationId
                }
            }
            if (data.statusId && data.statusId !== 'ALL') {
                whereClause.statusId = data.statusId
            }
            
            // Only set where if there are conditions
            if (Object.keys(whereClause).length > 0) {
                objectFilter.where = whereClause
            }
            if (data.sortName === "true") objectFilter.order = [['name', 'ASC']]
            if (data.keyword && data.keyword !== '') {
                // Search by name or product ID
                if (!isNaN(data.keyword)) {
                    // If keyword is a number, search by ID
                    if (!objectFilter.where) objectFilter.where = {}
                    objectFilter.where.id = parseInt(data.keyword)
                } else {
                    // Otherwise search by name
                    if (!objectFilter.where) objectFilter.where = {}
                    objectFilter.where.name = { [Op.substring]: data.keyword }
                }
            }

            let res
            try {
                res = await db.Product.findAndCountAll(objectFilter)
            } catch (queryError) {
                throw queryError
            }
            
            // Now manually load associations for each product (skip if models don't exist)
            if (db.Category && db.Classification && db.Allcode) {
                for (let i = 0; i < res.rows.length; i++) {
                    // Load category
                    if (res.rows[i].categoryId) {
                        try {
                            // Convert to integer if needed
                            const categoryId = typeof res.rows[i].categoryId === 'string' ? parseInt(res.rows[i].categoryId) : res.rows[i].categoryId
                            if (!isNaN(categoryId)) {
                                const category = await db.Category.findOne({ 
                                    where: { id: categoryId },
                                    attributes: ['id', 'name', 'code'],
                                    raw: true
                                })
                                res.rows[i].categoryData = category
                            }
                        } catch (err) {
                            // Continue even if category load fails
                        }
                    }
                    
                    // Load classification
                    if (res.rows[i].classificationId) {
                        try {
                            // Convert to integer if needed
                            const classificationId = typeof res.rows[i].classificationId === 'string' ? parseInt(res.rows[i].classificationId) : res.rows[i].classificationId
                            if (!isNaN(classificationId)) {
                                const classification = await db.Classification.findOne({ 
                                    where: { id: classificationId },
                                    attributes: ['id', 'name', 'code'],
                                    raw: true
                                })
                                res.rows[i].classificationData = classification
                            }
                        } catch (err) {
                            // Continue even if classification load fails
                        }
                    }
                    
                    // Load status
                    if (res.rows[i].statusId) {
                        try {
                            const status = await db.Allcode.findOne({ 
                                where: { code: res.rows[i].statusId },
                                attributes: ['value', 'code'],
                                raw: true
                            })
                            res.rows[i].statusData = status
                        } catch (err) {
                            // Continue even if status load fails
                        }
                    }
                }
            }
            
            // Process images and prices for all products
            for (let i = 0; i < res.rows.length; i++) {
                // Convert image to base64 string for display
                if (res.rows[i].image) {
                    // Check if image is a Buffer
                    if (Buffer.isBuffer(res.rows[i].image)) {
                        res.rows[i].image = res.rows[i].image.toString('base64')
                    } else if (typeof res.rows[i].image === 'string') {
                        // Already a string, keep it as is
                        res.rows[i].image = res.rows[i].image
                    }
                }
                // Price is now directly in the product
                res.rows[i].price = res.rows[i].discountPrice
            }
            
            if (data.sortPrice && data.sortPrice === "true") {
                res.rows.sort(dynamicSortMultiple("price"))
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
let getAllProductUser = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let objectFilter = {
                where: { statusId: 'S1' },
                include: [
                    { model: db.Classification, as: 'classificationData', attributes: ['id', 'name', 'code'], required: false },
                    { model: db.Category, as: 'categoryData', attributes: ['id', 'name', 'code'], required: false },
                    { model: db.Allcode, as: 'statusData', attributes: ['value', 'code'], required: false },
                ],
                raw: true,
                nest: true
            }
            if (data.limit !== undefined && data.offset !== undefined) {
                objectFilter.limit = +data.limit
                objectFilter.offset = +data.offset
            }

            // Build where clause properly
            if (data.categoryId && data.categoryId !== '' && data.categoryId !== 'ALL') {
                // Convert to integer if it's a string number
                const categoryIdNum = typeof data.categoryId === 'string' ? parseInt(data.categoryId) : data.categoryId;
                if (!isNaN(categoryIdNum)) {
                    objectFilter.where.categoryId = categoryIdNum
                }
            }
            if (data.classificationId && data.classificationId !== '' && data.classificationId !== 'ALL') {
                // Convert to integer if it's a string number
                const classificationIdNum = typeof data.classificationId === 'string' ? parseInt(data.classificationId) : data.classificationId;
                if (!isNaN(classificationIdNum)) {
                    objectFilter.where.classificationId = classificationIdNum
                }
            }
            if (data.sortName === "true") objectFilter.order = [['name', 'ASC']]
            if (data.keyword && data.keyword !== '') {
                objectFilter.where.name = { [Op.substring]: data.keyword }
            }
            
            // Safe logging - avoid circular references
            const logFilter = {
                where: objectFilter.where,
                limit: objectFilter.limit,
                offset: objectFilter.offset,
                order: objectFilter.order,
                hasInclude: !!objectFilter.include,
                includeCount: objectFilter.include?.length || 0
            }
            console.log('Backend getAllProductUser - objectFilter:', JSON.stringify(logFilter, null, 2))

            let res = await db.Product.findAndCountAll(objectFilter)
            for (let i = 0; i < res.rows.length; i++) {
                // Convert image to base64 string for display
                if (res.rows[i].image) {
                    // Check if image is a Buffer
                    if (Buffer.isBuffer(res.rows[i].image)) {
                        res.rows[i].image = res.rows[i].image.toString('base64')
                    } else if (typeof res.rows[i].image === 'string') {
                        // Already a string, keep it as is
                        res.rows[i].image = res.rows[i].image
                    }
                }
                
                // Load productDetail and productImage for each product (if table exists)
                try {
                    let objectFilterProductDetail = {
                        where: { productId: res.rows[i].id }, 
                        raw: true
                    }
                    res.rows[i].productDetail = await db.ProductDetail.findAll(objectFilterProductDetail)
                    
                    if (res.rows[i].productDetail && res.rows[i].productDetail.length > 0) {
                        for (let j = 0; j < res.rows[i].productDetail.length; j++) {
                            try {
                                res.rows[i].productDetail[j].productImage = await db.ProductImage.findAll({ 
                                    where: { productdetailId: res.rows[i].productDetail[j].id }, 
                                    raw: true 
                                })
                                
                                // Convert productImage to base64
                                if (res.rows[i].productDetail[j].productImage && res.rows[i].productDetail[j].productImage.length > 0) {
                                    for (let k = 0; k < res.rows[i].productDetail[j].productImage.length; k++) {
                                        if (res.rows[i].productDetail[j].productImage[k].image) {
                                            if (Buffer.isBuffer(res.rows[i].productDetail[j].productImage[k].image)) {
                                                res.rows[i].productDetail[j].productImage[k].image = res.rows[i].productDetail[j].productImage[k].image.toString('base64')
                                            } else if (typeof res.rows[i].productDetail[j].productImage[k].image === 'string') {
                                                res.rows[i].productDetail[j].productImage[k].image = res.rows[i].productDetail[j].productImage[k].image
                                            }
                                        }
                                    }
                                }
                            } catch (imgError) {
                                console.error(`Error loading product images for productDetail ${res.rows[i].productDetail[j].id}:`, imgError.message)
                                res.rows[i].productDetail[j].productImage = []
                            }
                        }
                        // Set price from first productDetail
                        res.rows[i].price = res.rows[i].productDetail[0]?.discountPrice || res.rows[i].discountPrice || 0
                    } else {
                        res.rows[i].price = res.rows[i].discountPrice || 0
                    }
                } catch (detailError) {
                    // If ProductDetail table doesn't exist or query fails, use product's own price
                    console.warn(`ProductDetail table not available or error loading details for product ${res.rows[i].id}:`, detailError.message)
                    res.rows[i].productDetail = []
                    res.rows[i].price = res.rows[i].discountPrice || res.rows[i].originalPrice || 0
                }
            }
            if (data.sortPrice && data.sortPrice === "true") {

                res.rows.sort(dynamicSortMultiple("price"))
            }

            resolve({
                errCode: 0,
                data: res.rows,
                count: res.count
            })


        } catch (error) {
            console.error('Error in getAllProductUser service:', error)
            console.error('Error stack:', error.stack)
            reject(error)
        }
    })
}
let UnactiveProduct = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let product = await db.Product.findOne({
                    where: { id: data.id },
                    raw: false
                })
                if (!product) {
                    resolve({
                        errCode: 2,
                        errMessage: `The product isn't exist`
                    })
                } else {
                    product.statusId = 'S2';
                    await product.save();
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
let ActiveProduct = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let product = await db.Product.findOne({
                    where: { id: data.id },
                    raw: false
                })
                if (!product) {
                    resolve({
                        errCode: 2,
                        errMessage: `The product isn't exist`
                    })
                } else {
                    product.statusId = 'S1';
                    await product.save();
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
let getDetailProductById = (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let res = await db.Product.findOne({
                    where: { id: id },
                    raw: true
                })
                
                // Load associations manually
                if (res) {
                    // Load category
                    if (res.categoryId) {
                        try {
                            const categoryId = typeof res.categoryId === 'string' ? parseInt(res.categoryId) : res.categoryId
                            if (!isNaN(categoryId) && db.Category) {
                                const category = await db.Category.findOne({ 
                                    where: { id: categoryId },
                                    attributes: ['id', 'name', 'code'],
                                    raw: true
                                })
                                res.categoryData = category
                            }
                        } catch (err) {
                            console.error('Error loading category:', err.message)
                        }
                    }
                    
                    // Load classification
                    if (res.classificationId) {
                        try {
                            const classificationId = typeof res.classificationId === 'string' ? parseInt(res.classificationId) : res.classificationId
                            if (!isNaN(classificationId) && db.Classification) {
                                const classification = await db.Classification.findOne({ 
                                    where: { id: classificationId },
                                    attributes: ['id', 'name', 'code'],
                                    raw: true
                                })
                                res.classificationData = classification
                            }
                        } catch (err) {
                            console.error('Error loading classification:', err.message)
                        }
                    }
                    
                    // Load status
                    if (res.statusId && db.Allcode) {
                        try {
                            const status = await db.Allcode.findOne({ 
                                where: { code: res.statusId },
                                attributes: ['value', 'code'],
                                raw: true
                            })
                            res.statusData = status
                        } catch (err) {
                            console.error('Error loading status:', err.message)
                        }
                    }
                    
                    // No productDetail table - all data comes from product table
                    // Set empty array for productDetail to maintain compatibility
                    res.productDetail = []
                }
                let product = await db.Product.findOne({
                    where: { id: id },
                    raw: false
                })
                if (product) {
                    product.view = product.view + 1
                    await product.save()
                }

                // Convert image to base64 string for display
                if (res.image) {
                    // Check if image is a Buffer
                    if (Buffer.isBuffer(res.image)) {
                        res.image = `data:image/jpeg;base64,${res.image.toString('base64')}`
                    } else if (typeof res.image === 'string') {
                        // If it's already a base64 string, add data URL prefix if needed
                        if (!res.image.startsWith('data:')) {
                            res.image = `data:image/jpeg;base64,${res.image}`
                        }
                    }
                }
                
                // Create productImage array from product.image for compatibility
                if (res.image) {
                    res.productImage = [{
                        image: res.image,
                        id: res.id
                    }]
                } else {
                    res.productImage = []
                }
                
                // Ensure productDetail is always an array (even if empty)
                if (!res.productDetail) {
                    res.productDetail = []
                }
                
                console.log(`[getDetailProductById] Final response - productImage length: ${res.productImage ? res.productImage.length : 0}`)
                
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
let updateProduct = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id || !data.categoryId || !data.classificationId) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let product = await db.Product.findOne({
                    where: { id: data.id },
                    raw: false
                })
                if (product) {
                    product.name = data.name || product.name;
                    product.brand = data.brand || product.brand;
                    product.categoryId = data.categoryId;
                    product.classificationId = data.classificationId || data.brandId;
                    product.statusId = data.statusId || product.statusId;
                    product.originalPrice = data.originalPrice || product.originalPrice;
                    product.discountPrice = data.discountPrice || product.discountPrice;
                    product.weight = data.weight || product.weight;
                    product.description = data.description || product.description;
                    
                    // Handle image update if provided
                    if (data.image) {
                        let base64Image = data.image;
                        if (base64Image && typeof base64Image === 'string') {
                            if (base64Image.includes(',')) {
                                base64Image = base64Image.split(',')[1];
                            }
                            base64Image = base64Image.trim();
                            try {
                                product.image = Buffer.from(base64Image, 'base64');
                            } catch (error) {
                                console.error('Error converting image to buffer:', error);
                            }
                        }
                    }

                    await product.save()
                    resolve({
                        errCode: 0,
                        errMessage: ''
                    })
                }
            }

        } catch (error) {
            reject(error)
        }
    })
}
let deleteProduct = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
                return;
            }
            
            let product = await db.Product.findOne({
                where: { id: data.id },
                raw: false
            })
            
            if (!product) {
                resolve({
                    errCode: 2,
                    errMessage: 'Product not found!'
                })
                return;
            }
            
            // Delete related product details first
            let productDetails = await db.ProductDetail.findAll({
                where: { productId: data.id },
                raw: false
            })
            
            if (productDetails && productDetails.length > 0) {
                for (let productDetail of productDetails) {
                    const productDetailId = productDetail.id || productDetail.dataValues?.id;
                    
                    if (productDetailId) {
                        try {
                            // Delete product detail images
                            await db.ProductImage.destroy({
                                where: { productdetailId: productDetailId }
                            })
                        } catch (err) {
                            // Continue even if images don't exist
                        }
                        
                        try {
                            // Delete product detail sizes
                            await db.ProductDetailSize.destroy({
                                where: { productdetailId: productDetailId }
                            })
                        } catch (err) {
                            // Continue even if sizes don't exist
                        }
                        
                        try {
                            // Delete product detail
                            await db.ProductDetail.destroy({
                                where: { id: productDetailId }
                            })
                        } catch (err) {
                            throw err; // Throw if product detail deletion fails
                        }
                    }
                }
            }
            
            // Delete the product
            await db.Product.destroy({
                where: { id: data.id }
            })
            
            resolve({
                errCode: 0,
                errMessage: 'ok'
            })
        } catch (error) {
            console.error('Error deleting product:', error);
            reject(error)
        }
    })
}
let getAllProductDetailById = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id || !data.limit || !data.offset) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let productdetail = await db.ProductDetail.findAndCountAll({
                    where: { productId: data.id },
                    limit: +data.limit,
                    offset: +data.offset,
                })
                if (productdetail.rows && productdetail.rows.length > 0) {
                    for (let i = 0; i < productdetail.rows.length; i++) {
                        productdetail.rows[i].productImageData = await db.ProductImage.findAll({
                            where: { productdetailId: productdetail.rows[i].id }
                        })
                        productdetail.rows[i].productsize = await db.ProductDetailSize.findAll({
                            where: { productdetailId: productdetail.rows[i].id }
                        })
                        if (productdetail.rows[i].productImageData && productdetail.rows[i].productImageData.length > 0) {
                            for (let j = 0; j < productdetail.rows[i].productImageData.length > 0; j++) {
                                productdetail.rows[i].productImageData[j].image = new Buffer(productdetail.rows[i].productImageData[j].image, 'base64').toString('binary')
                            }
                        }

                    }
                }
                resolve({
                    errCode: 0,
                    data: productdetail.rows,
                    count: productdetail.count
                })
            }

        } catch (error) {
            reject(error)
        }
    })
}
let getAllProductDetailImageById = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id || !data.limit || !data.offset) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let productImage = await db.ProductImage.findAndCountAll({
                    where: { productdetailId: data.id },
                    limit: +data.limit,
                    offset: +data.offset,
                })
                if (productImage.rows && productImage.rows.length > 0) {
                    productImage.rows.map(item => item.image = new Buffer(item.image, 'base64').toString('binary'))
                }

                resolve({
                    errCode: 0,
                    data: productImage.rows,
                    count: productImage.count
                })
            }

        } catch (error) {
            reject(error)
        }
    })
}
let createNewProductDetail = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.image || !data.nameDetail || !data.originalPrice || !data.discountPrice || !data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {

                let productdetail = await db.ProductDetail.create({
                    productId: data.id,
                    description: data.description,
                    originalPrice: data.originalPrice,
                    discountPrice: data.discountPrice,
                    nameDetail: data.nameDetail
                })
                if (productdetail) {
                    await db.ProductImage.create({

                        productdetailId: productdetail.id,
                        image: data.image
                    })
                    await db.ProductDetailSize.create({
                        productdetailId: productdetail.id,
                        width: data.width,
                        height: data.height,
                        sizeId: data.sizeId,
                        weight: data.weight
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
let updateProductDetail = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.nameDetail || !data.originalPrice || !data.discountPrice || !data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {

                let productDetail = await db.ProductDetail.findOne({
                    where: { id: data.id },
                    raw: false
                })
                if (productDetail) {
                    productDetail.nameDetail = data.nameDetail
                    productDetail.originalPrice = data.originalPrice
                    productDetail.discountPrice = data.discountPrice
                    productDetail.description = data.description
                    await productDetail.save();
                    resolve({
                        errCode: 0,
                        errMessage: 'ok'
                    })
                } else {
                    resolve({
                        errCode: 2,
                        errMessage: 'Product not found!'
                    })
                }

            }


        } catch (error) {
            reject(error)
        }
    })
}
let getDetailProductDetailById = (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let productdetail = await db.ProductDetail.findOne({
                    where: { id: id },
                })

                resolve({
                    errCode: 0,
                    data: productdetail
                })
            }

        } catch (error) {
            reject(error)
        }
    })
}
let createNewProductDetailImage = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.image || !data.caption || !data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                await db.ProductImage.create({
                    productdetailId: data.id,
                    caption: data.caption,
                    image: data.image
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
let getDetailProductImageById = (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let productdetailImage = await db.ProductImage.findOne({
                    where: { id: id },
                })
                if (productdetailImage) {
                    productdetailImage.image = new Buffer(productdetailImage.image, 'base64').toString('binary');
                }
                resolve({
                    errCode: 0,
                    data: productdetailImage
                })
            }

        } catch (error) {
            reject(error)
        }
    })
}
let updateProductDetailImage = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id || !data.caption || !data.image) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {

                let productImage = await db.ProductImage.findOne({
                    where: { id: data.id },
                    raw: false
                })
                if (productImage) {
                    productImage.caption = data.caption
                    productImage.image = data.image


                    await productImage.save();
                    resolve({
                        errCode: 0,
                        errMessage: 'ok'
                    })
                } else {
                    resolve({
                        errCode: 2,
                        errMessage: 'Product Image not found!'
                    })
                }

            }


        } catch (error) {
            reject(error)
        }
    })
}
let deleteProductDetailImage = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {

                let productImage = await db.ProductImage.findOne({
                    where: { id: data.id },
                    raw: false
                })
                if (productImage) {
                    await db.ProductImage.destroy({
                        where: { id: data.id }
                    })
                    resolve({
                        errCode: 0,
                        errMessage: 'ok'
                    })
                } else {
                    resolve({
                        errCode: 2,
                        errMessage: 'Product Image not found!'
                    })
                }

            }


        } catch (error) {
            reject(error)
        }
    })
}
let deleteProductDetail = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {

                let productDetail = await db.ProductDetail.findOne({
                    where: { id: data.id }
                })
                if (productDetail) {
                    await db.ProductDetail.destroy({
                        where: { id: data.id }
                    })

                    let productImg = await db.ProductImage.findOne({
                        where: { productdetailId: data.id }
                    })
                    let productSize = await db.ProductDetailSize.findOne({
                        where: { productdetailId: data.id }
                    })
                    if (productImg) {
                        await db.ProductImage.destroy({
                            where: { productdetailId: data.id }
                        })
                    }
                    if (productSize) {
                        await db.ProductDetailSize.destroy({
                            where: { productdetailId: data.id }
                        })
                    }
                    resolve({
                        errCode: 0,
                        errMessage: 'ok'
                    })
                } else {
                    resolve({
                        errCode: 2,
                        errMessage: 'Product Image not found!'
                    })
                }

            }


        } catch (error) {
            reject(error)
        }
    })
}
let getAllProductDetailSizeById = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id || !data.limit || !data.offset) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let productsize = await db.ProductDetailSize.findAndCountAll({
                    where: { productdetailId: data.id },
                    limit: +data.limit,
                    offset: +data.offset,
                    include: [
                        { model: db.Allcode, as: 'sizeData', attributes: ['value', 'code'] },

                    ],
                    raw: true,
                    nest: true
                })
                for (let i = 0; i < productsize.rows.length > 0; i++) {
                    let receiptDetail = await db.ReceiptDetail.findAll({ where: { productDetailSizeId: productsize.rows[i].id } })
                    let orderDetail = await db.OrderDetail.findAll({ where: { productId: productsize.rows[i].id } })
                    let quantity = 0
                    for (let j = 0; j < receiptDetail.length; j++) {
                        quantity = quantity + receiptDetail[j].quantity
                    }
                    for (let k = 0; k < orderDetail.length; k++) {
                        let order = await db.OrderProduct.findOne({ where: { id: orderDetail[k].orderId } })
                        if (order.statusId != 'S7') {

                            quantity = quantity - orderDetail[k].quantity
                        }

                    }



                    productsize.rows[i].stock = quantity
                }
                resolve({
                    errCode: 0,
                    data: productsize.rows,
                    count: productsize.count
                })
            }

        } catch (error) {
            reject(error)
        }
    })
}
let createNewProductDetailSize = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.productdetailId || !data.sizeId) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                await db.ProductDetailSize.create({
                    productdetailId: data.productdetailId,
                    sizeId: data.sizeId,
                    width: data.width,
                    height: data.height,
                    weight: data.weight,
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
let getDetailProductDetailSizeById = (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let res = await db.ProductDetailSize.findOne({
                    where: { id: id },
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
let updateProductDetailSize = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id || !data.sizeId) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {

                let res = await db.ProductDetailSize.findOne({
                    where: { id: data.id },
                    raw: false
                })
                if (res) {
                    res.sizeId = data.sizeId
                    res.width = data.width
                    res.height = data.height

                    res.weight = data.weight
                    await res.save();
                    resolve({
                        errCode: 0,
                        errMessage: 'ok'
                    })
                } else {
                    resolve({
                        errCode: 2,
                        errMessage: 'Product Image not found!'
                    })
                }

            }


        } catch (error) {
            reject(error)
        }
    })
}
let deleteProductDetailSize = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {

                let res = await db.ProductDetailSize.findOne({
                    where: { id: data.id },
                    raw: false
                })
                if (res) {
                    await db.ProductDetailSize.destroy({
                        where: { id: data.id }
                    })
                    resolve({
                        errCode: 0,
                        errMessage: 'ok'
                    })
                } else {
                    resolve({
                        errCode: 2,
                        errMessage: 'Product Image not found!'
                    })
                }

            }


        } catch (error) {
            reject(error)
        }
    })
}
let getProductFeature = (limit) => {
    return new Promise(async (resolve, reject) => {
        try {
            let res = await db.Product.findAll({
                where: { statusId: 'S1' },
                include: [
                    { model: db.Allcode, as: 'statusData', attributes: ['value', 'code'], required: false },
                ],
                limit: +limit,
                order: [['view', 'DESC']],
                raw: true,
                nest: true
            })
            for (let i = 0; i < res.length; i++) {
                let objectFilterProductDetail = {
                    where: { productId: res[i].id }, raw: true
                }

                res[i].productDetail = await db.ProductDetail.findAll(objectFilterProductDetail)

                for (let j = 0; j < res[i].productDetail.length; j++) {
                    res[i].productDetail[j].productDetailSize = await db.ProductDetailSize.findAll({ where: { productdetailId: res[i].productDetail[j].id }, raw: true })

                    res[i].price = res[i].productDetail[0].discountPrice
                    res[i].productDetail[j].productImage = await db.ProductImage.findAll({ where: { productdetailId: res[i].productDetail[j].id }, raw: true })
                    for (let k = 0; k < res[i].productDetail[j].productImage.length > 0; k++) {
                        res[i].productDetail[j].productImage[k].image = new Buffer(res[i].productDetail[j].productImage[k].image, 'base64').toString('binary')
                    }
                }
            }


            resolve({
                errCode: 0,
                data: res
            })


        } catch (error) {
            reject(error)
        }
    })
}
let getProductNew = (limit) => {
    return new Promise(async (resolve, reject) => {
        try {
            let res = await db.Product.findAll({
                where: { statusId: 'S1' },
                include: [
                    { model: db.Allcode, as: 'statusData', attributes: ['value', 'code'], required: false },
                ],
                limit: +limit,
                order: [['createdAt', 'DESC']],
                raw: true,
                nest: true
            })
            for (let i = 0; i < res.length; i++) {
                let objectFilterProductDetail = {
                    where: { productId: res[i].id }, raw: true
                }

                res[i].productDetail = await db.ProductDetail.findAll(objectFilterProductDetail)

                for (let j = 0; j < res[i].productDetail.length; j++) {
                    res[i].productDetail[j].productDetailSize = await db.ProductDetailSize.findAll({ where: { productdetailId: res[i].productDetail[j].id }, raw: true })

                    res[i].price = res[i].productDetail[0].discountPrice
                    res[i].productDetail[j].productImage = await db.ProductImage.findAll({ where: { productdetailId: res[i].productDetail[j].id }, raw: true })
                    for (let k = 0; k < res[i].productDetail[j].productImage.length > 0; k++) {
                        res[i].productDetail[j].productImage[k].image = new Buffer(res[i].productDetail[j].productImage[k].image, 'base64').toString('binary')
                    }
                }
            }


            resolve({
                errCode: 0,
                data: res
            })


        } catch (error) {
            reject(error)
        }
    })
}
let getProductShopCart = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let productArr = []
            if (!data.userId && !data.limit) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let shopcart = await db.ShopCart.findAll({ where: { userId: data.userId } })

                for (let i = 0; i < shopcart.length; i++) {
                    let productDetailSize = await db.ProductDetailSize.findOne({ where: { id: shopcart[i].productdetailsizeId } })

                    let productDetail = await db.ProductDetail.findOne({ where: { id: productDetailSize.productdetailId } })

                    let product = await db.Product.findOne({
                        where: { id: productDetail.productId },
                        include: [
                            { model: db.Allcode, as: 'statusData', attributes: ['value', 'code'] },
                        ],

                        limit: +data.limit,
                        order: [['view', 'DESC']],
                        raw: true,
                        nest: true
                    })
                    productArr.push(product)

                }

                if (productArr && productArr.length > 0) {
                    for (let g = 0; g < productArr.length; g++) {
                        let objectFilterProductDetail = {
                            where: { productId: productArr[g].id }, raw: true
                        }

                        productArr[g].productDetail = await db.ProductDetail.findAll(objectFilterProductDetail)

                        for (let j = 0; j < productArr[g].productDetail.length; j++) {
                            productArr[g].productDetail[j].productDetailSize = await db.ProductDetailSize.findAll({ where: { productdetailId: productArr[g].productDetail[j].id }, raw: true })

                            productArr[g].price = productArr[g].productDetail[0].discountPrice
                            productArr[g].productDetail[j].productImage = await db.ProductImage.findAll({ where: { productdetailId: productArr[g].productDetail[j].id }, raw: true })
                            for (let k = 0; k < productArr[g].productDetail[j].productImage.length > 0; k++) {
                                productArr[g].productDetail[j].productImage[k].image = new Buffer(productArr[g].productDetail[j].productImage[k].image, 'base64').toString('binary')
                            }
                        }
                    }
                }


            }



            resolve({
                errCode: 0,
                data: productArr
            })


        } catch (error) {
            reject(error)
        }
    })
}
let getProductRecommend = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let productArr = []
            if (!data.userId && !data.limit) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter!'
                })
            } else {
                let recommender = new jsrecommender.Recommender();

                let table = new jsrecommender.Table();
                let rateList = await db.Comment.findAll({
                    where: {
                        star: { [Op.not]: null }
                    }
                })

                for (let i = 0; i < rateList.length; i++) {
                    table.setCell(`${rateList[i].productId}`, `${rateList[i].userId}`, rateList[i].star)
                }
                let model = recommender.fit(table);
                let predicted_table = recommender.transform(table);

                for (let i = 0; i < predicted_table.columnNames.length; ++i) {
                    let user = predicted_table.columnNames[i];

                    for (let j = 0; j < predicted_table.rowNames.length; ++j) {
                        let product = predicted_table.rowNames[j];
                        if (user == data.userId && Math.round(predicted_table.getCell(product, user)) > 3) {
                            let productdata = await db.Product.findOne({ where: { id: product } })
                            if (productArr.length == +data.limit) {
                                break;
                            } else {
                                productArr.push(productdata)
                            }


                        }

                    }
                }
                if (productArr && productArr.length > 0) {
                    for (let g = 0; g < productArr.length; g++) {
                        let objectFilterProductDetail = {
                            where: { productId: productArr[g].id }, raw: true
                        }

                        productArr[g].productDetail = await db.ProductDetail.findAll(objectFilterProductDetail)

                        for (let j = 0; j < productArr[g].productDetail.length; j++) {
                            productArr[g].productDetail[j].productDetailSize = await db.ProductDetailSize.findAll({ where: { productdetailId: productArr[g].productDetail[j].id }, raw: true })

                            productArr[g].price = productArr[g].productDetail[0].discountPrice
                            productArr[g].productDetail[j].productImage = await db.ProductImage.findAll({ where: { productdetailId: productArr[g].productDetail[j].id }, raw: true })
                            for (let k = 0; k < productArr[g].productDetail[j].productImage.length > 0; k++) {
                                productArr[g].productDetail[j].productImage[k].image = new Buffer(productArr[g].productDetail[j].productImage[k].image, 'base64').toString('binary')
                            }
                        }
                    }
                }

                resolve({
                    errCode: 0,
                    data: productArr
                })

            }





        } catch (error) {
            reject(error)
        }
    })
}
let getAllProducts = () => {
    return new Promise(async (resolve, reject) => {
        try {
            let res = await db.Product.findAll({
                where: { statusId: 'S1' },
                include: [
                    { model: db.Allcode, as: 'statusData', attributes: ['value', 'code'], required: false },
                ],
                // limit: 5,
                // order: [['createdAt', 'DESC']],
                raw: true,
                nest: true
            })
            for (let i = 0; i < res.length; i++) {
                let objectFilterProductDetail = {
                    where: { productId: res[i].id }, raw: true
                }

                res[i].productDetail = await db.ProductDetail.findAll(objectFilterProductDetail)

                for (let j = 0; j < res[i].productDetail.length; j++) {
                    res[i].productDetail[j].productDetailSize = await db.ProductDetailSize.findAll({ where: { productdetailId: res[i].productDetail[j].id }, raw: true })

                    res[i].price = res[i].productDetail[0].discountPrice
                    res[i].productDetail[j].productImage = await db.ProductImage.findAll({ where: { productdetailId: res[i].productDetail[j].id }, raw: true })
                    for (let k = 0; k < res[i].productDetail[j].productImage.length > 0; k++) {
                        res[i].productDetail[j].productImage[k].image = new Buffer(res[i].productDetail[j].productImage[k].image, 'base64').toString('binary')
                    }
                }
            }


            resolve({
                data: res
            })


        } catch (error) {
            reject(error)
        }
    })
}
module.exports = {
    createNewProduct: createNewProduct,
    getAllProductAdmin: getAllProductAdmin,
    getAllProductUser: getAllProductUser,
    UnactiveProduct: UnactiveProduct,
    ActiveProduct: ActiveProduct,
    getDetailProductById: getDetailProductById,
    updateProduct: updateProduct,
    deleteProduct: deleteProduct,
    getAllProductDetailById: getAllProductDetailById,
    getAllProductDetailImageById: getAllProductDetailImageById,
    createNewProductDetail: createNewProductDetail,
    updateProductDetail: updateProductDetail,
    getDetailProductDetailById: getDetailProductDetailById,
    createNewProductDetailImage: createNewProductDetailImage,
    getDetailProductImageById: getDetailProductImageById,
    updateProductDetailImage: updateProductDetailImage,
    deleteProductDetailImage: deleteProductDetailImage,
    deleteProductDetail: deleteProductDetail,
    getAllProductDetailSizeById: getAllProductDetailSizeById,
    createNewProductDetailSize: createNewProductDetailSize,
    getDetailProductDetailSizeById: getDetailProductDetailSizeById,
    updateProductDetailSize: updateProductDetailSize,
    deleteProductDetailSize: deleteProductDetailSize,
    getProductFeature: getProductFeature,
    getProductNew: getProductNew,
    getProductShopCart: getProductShopCart,
    getProductRecommend: getProductRecommend,
    getAllProducts: getAllProducts
}