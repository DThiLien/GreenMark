import db from "../models/index";


let addShopCart = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            // Only accept productId now
            if (!data.userId || !data.productId || !data.quantity) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
                return
            }
            
            const productId = parseInt(data.productId);
            if (isNaN(productId)) {
                resolve({
                    errCode: 1,
                    errMessage: 'Invalid productId !'
                })
                return
            }
            
            // Only search by productId
            const whereCondition = { userId: data.userId, productId: productId, statusId: 0 };
            
            let cart = await db.ShopCart.findOne({ where: whereCondition, raw: false })
            
            if (cart) {
                // Update quantity for existing cart item
                if (data.type === "UPDATE_QUANTITY") {
                    cart.quantity = +data.quantity
                    await cart.save()
                } else {
                    cart.quantity = +cart.quantity + (+data.quantity)
                    await cart.save()
                }
            }
            else {
                // Verify product exists
                let product = await db.Product.findOne({ where: { id: productId } })
                if (!product) {
                    resolve({
                        errCode: 3,
                        errMessage: 'Không tìm thấy sản phẩm'
                    })
                    return
                }
                
                try {
                    await db.ShopCart.create({
                        userId: data.userId,
                        productId: productId,
                        quantity: data.quantity,
                        statusId: 0
                    })
                } catch (createError) {
                    // Check if it's a database column error
                    if (createError.message && createError.message.includes('Unknown column')) {
                        resolve({
                            errCode: 4,
                            errMessage: 'Database column not found. Please run migration to add productId column to Shopcarts table.'
                        })
                        return
                    }
                    
                    throw createError
                }
            }
            
            resolve({
                errCode: 0,
                errMessage: 'ok'
            })
        } catch (error) {
            reject(error)
        }
    })
}
let getAllShopCartByUserId = (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
                return
            }
            
            // Convert id to integer if it's a string
            const userId = parseInt(id);
            if (isNaN(userId)) {
                resolve({
                    errCode: 1,
                    errMessage: 'Invalid user ID !'
                })
                return
            }
            
            let res;
            try {
                res = await db.ShopCart.findAll({
                    where: { userId: userId, statusId: '0' },
                    raw: true
                })
            } catch (queryError) {
                // Check if it's a column not found error
                if (queryError.message && queryError.message.includes('Unknown column')) {
                    throw new Error('Database column missing. Please run migration: npx sequelize-cli db:migrate');
                }
                throw queryError;
            }
            
            // Process each cart item
            for (let i = 0; i < res.length; i++) {
                try {
                    let product = null;
                    let productId = null;
                    
                    // Priority 1: Use productId if available
                    if (res[i].productId && !isNaN(parseInt(res[i].productId))) {
                        productId = parseInt(res[i].productId);
                        
                        try {
                            product = await db.Product.findOne({ 
                                where: { id: productId },
                                raw: false // Get Sequelize instance, not raw object
                            })
                            
                            if (!product) {
                                // Double check with raw query
                                const [products] = await db.sequelize.query(
                                    `SELECT id, name FROM Products WHERE id = ${productId}`,
                                    { type: db.sequelize.QueryTypes.SELECT }
                                );
                                // If product exists but Sequelize query failed, continue without product
                            }
                        } catch (productQueryError) {
                            product = null;
                        }
                    } 
                    // Priority 2: Try to get productId from productdetailsizeId (for old cart items)
                    else if (res[i].productdetailsizeId && !isNaN(parseInt(res[i].productdetailsizeId))) {
                        try {
                            const productDetailSize = await db.ProductDetailSize.findOne({
                                where: { id: res[i].productdetailsizeId },
                                raw: true
                            });
                            
                            if (productDetailSize && productDetailSize.productdetailId) {
                                const productDetail = await db.ProductDetail.findOne({
                                    where: { id: productDetailSize.productdetailId },
                                    raw: true
                                });
                                
                                if (productDetail && productDetail.productId) {
                                    productId = productDetail.productId;
                                    
                                    // Update cart item with productId for future use
                                    await db.ShopCart.update(
                                        { productId: productId },
                                        { where: { id: res[i].id } }
                                    );
                                    
                                    product = await db.Product.findOne({ 
                                        where: { id: productId }
                                    });
                                }
                            }
                        } catch (migrationError) {
                            // Continue without product
                        }
                    }
                    
                    // Set product data if found
                    if (product) {
                        res[i].productData = product.get({ plain: true })
                        
                        // Convert image buffer to base64 string if exists
                        if (res[i].productData && res[i].productData.image) {
                            if (Buffer.isBuffer(res[i].productData.image)) {
                                res[i].productData.image = res[i].productData.image.toString('base64')
                            }
                        }
                        
                        // Set productImage array for compatibility
                        res[i].productDetailImage = res[i].productData && res[i].productData.image 
                            ? [{ image: `data:image/jpeg;base64,${res[i].productData.image}` }] 
                            : []
                        
                        // Set productDetail for compatibility (using product data)
                        res[i].productDetail = {
                            discountPrice: res[i].productData.discountPrice || 0,
                            originalPrice: res[i].productData.originalPrice || 0,
                            nameDetail: res[i].productData.name || ''
                        }
                        
                        // Ensure productId is set
                        if (!res[i].productId && productId) {
                            res[i].productId = productId;
                        }
                    } else {
                        res[i].productData = null;
                        res[i].productDetailImage = [];
                        res[i].productDetail = {
                            discountPrice: 0,
                            originalPrice: 0,
                            nameDetail: 'Sản phẩm không tồn tại hoặc đã bị xóa'
                        }
                    }
                } catch (itemError) {
                    // Continue processing other items even if one fails
                    res[i].productData = null;
                    res[i].productDetailImage = [];
                    res[i].productDetail = {
                        discountPrice: 0,
                        originalPrice: 0,
                        nameDetail: 'Lỗi khi tải thông tin sản phẩm'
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
let deleteItemShopCart = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameter !'
                })
            } else {
                let res = await db.ShopCart.findOne({ where: { id: data.id, statusId: 0 } })
                if (res) {
                    await db.ShopCart.destroy({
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
    addShopCart: addShopCart,
    getAllShopCartByUserId: getAllShopCartByUserId,
    deleteItemShopCart: deleteItemShopCart
}