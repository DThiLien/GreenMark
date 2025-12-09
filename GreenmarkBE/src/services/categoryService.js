import db from "../models/index";
import classificationService from "./classificationService";
const { Op } = require("sequelize");

let handleCreateNewCategory = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            // Log toàn bộ dữ liệu nhận được
            console.log('=== handleCreateNewCategory START ===')
            console.log('Full data received:', JSON.stringify({
                name: data.name,
                code: data.code,
                hasImage: !!data.image,
                imageLength: data.image ? data.image.length : 0,
                classifications: data.classifications,
                classificationsType: typeof data.classifications,
                classificationsIsArray: Array.isArray(data.classifications),
                classificationsLength: data.classifications ? data.classifications.length : 0
            }))
            
            if (!data.name || !data.code) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameters !'
                })
            } else {
                let res = await db.Category.findOne({
                    where: { code: data.code }
                })

                if (res) {
                    resolve({
                        errCode: 2,
                        errMessage: 'Mã code đã tồn tại !'
                    })
                } else {
                    // Extract base64 string if it contains data URL prefix
                    let base64Image = data.image;
                    let imageBuffer = null;
                    
                    try {
                        if (base64Image && typeof base64Image === 'string') {
                            // Remove data URL prefix if present
                            if (base64Image.includes(',')) {
                                base64Image = base64Image.split(',')[1];
                            }
                            // Remove any whitespace
                            base64Image = base64Image.trim();
                            
                            // Convert to buffer
                            if (base64Image) {
                                try {
                                    imageBuffer = Buffer.from(base64Image, 'base64');
                                    console.log('Image buffer created, size:', imageBuffer.length, 'bytes')
                                } catch (bufferError) {
                                    console.error('Error converting base64 to buffer:', bufferError.message)
                                    throw new Error('Invalid image format: ' + bufferError.message)
                                }
                            }
                        }
                    } catch (imageError) {
                        console.error('Error processing image:', imageError)
                        throw new Error('Image processing error: ' + imageError.message)
                    }
                    
                    console.log('Creating category with:', {
                        name: data.name,
                        code: data.code,
                        hasImage: !!imageBuffer,
                        imageSize: imageBuffer ? imageBuffer.length : 0
                    })
                    
                    let newCategory = await db.Category.create({
                        name: data.name,
                        code: data.code,
                        image: imageBuffer
                    })
                    
                    console.log('✅ Category created successfully:', newCategory.id)
                    
                    // Create classifications if provided
                    if (newCategory && newCategory.id) {
                        console.log('=== CLASSIFICATIONS PROCESSING START ===')
                        console.log('Category created with ID:', newCategory.id)
                        console.log('Data.classifications:', data.classifications)
                        console.log('Data.classifications type:', typeof data.classifications)
                        console.log('Data.classifications isArray:', Array.isArray(data.classifications))
                        console.log('Data.classifications length:', data.classifications ? data.classifications.length : 'null/undefined')
                        console.log('Full classifications data:', JSON.stringify(data.classifications, null, 2))
                        
                        if (data.classifications && Array.isArray(data.classifications) && data.classifications.length > 0) {
                            console.log('✅ Classifications array is valid, proceeding to create...')
                            try {
                                console.log('Creating classifications for category:', newCategory.id, 'Classifications:', JSON.stringify(data.classifications))
                                let classificationResult = await classificationService.handleCreateClassifications(newCategory.id, data.classifications)
                                console.log('Classification result:', JSON.stringify({
                                    errCode: classificationResult?.errCode,
                                    errMessage: classificationResult?.errMessage,
                                    createdCount: classificationResult?.data?.length || 0
                                }))
                                if (classificationResult && classificationResult.errCode !== 0) {
                                    console.error('Error creating classifications:', classificationResult.errMessage)
                                    // Log but don't fail - category is already created
                                } else {
                                    console.log('Classifications created successfully for category:', newCategory.id, 'Count:', classificationResult?.data?.length || 0)
                                }
                            } catch (error) {
                                console.error('Error in handleCreateClassifications:', error)
                                console.error('Error message:', error.message)
                                console.error('Error stack:', error.stack)
                                // Don't fail the category creation if classifications fail
                            }
                        } else {
                            console.log('❌ No classifications to create')
                            console.log('Reason check:')
                            console.log('  - data.classifications exists?', !!data.classifications)
                            console.log('  - Is array?', Array.isArray(data.classifications))
                            console.log('  - Length > 0?', data.classifications ? data.classifications.length > 0 : false)
                            console.log('  - Value:', data.classifications)
                        }
                        console.log('=== CLASSIFICATIONS PROCESSING END ===')
                    } else {
                        console.error('Category was not created properly. newCategory:', newCategory)
                    }
                    
                    console.log('=== handleCreateNewCategory END ===')
                    resolve({
                        errCode: 0,
                        errMessage: 'ok',
                        data: newCategory
                    })
                }
            }
        } catch (error) {
            console.error('❌ ERROR in handleCreateNewCategory service:')
            console.error('Error name:', error.name)
            console.error('Error message:', error.message)
            console.error('Error stack:', error.stack)
            reject(error)
        }
    })
}

let getListCategoryService = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let objectFilter = {
                where: {},
                raw: false  // Keep as Sequelize instance to access Buffer
            }
            if (data.limit && data.offset !== undefined) {
                objectFilter.limit = +data.limit
                objectFilter.offset = +data.offset
            }
            if(data.keyword && data.keyword !== '') {
                objectFilter.where = { name: {[Op.substring]: data.keyword} }
            }
            let categories = await db.Category.findAndCountAll(objectFilter)
            
            // Get all category IDs to fetch classifications
            let categoryIds = categories.rows.map(c => c.id)
            let classificationsMap = {}
            if (categoryIds.length > 0) {
                let classificationsRes = await classificationService.getAllClassificationsByCategoryIds(categoryIds)
                if (classificationsRes && classificationsRes.errCode === 0) {
                    classificationsMap = classificationsRes.data
                }
            }
            
            // Convert image to base64 for each category
            for (let i = 0; i < categories.rows.length; i++) {
                if (categories.rows[i].image) {
                    try {
                        // Check if image is already a Buffer, if not, it might be a string
                        if (Buffer.isBuffer(categories.rows[i].image)) {
                            categories.rows[i].image = categories.rows[i].image.toString('base64')
                        } else if (typeof categories.rows[i].image === 'string') {
                            // If it's a string, check if it's already a data URL and extract base64
                            if (categories.rows[i].image.startsWith('data:image/')) {
                                const match = categories.rows[i].image.match(/base64,(.+)$/)
                                categories.rows[i].image = match ? match[1] : categories.rows[i].image
                            }
                            // If it has malformed prefix like "dataimage/pngbase64", extract base64
                            else if (categories.rows[i].image.includes('base64')) {
                                const base64Match = categories.rows[i].image.match(/base64(.+)$/i)
                                if (base64Match && base64Match[1]) {
                                    categories.rows[i].image = base64Match[1]
                                }
                            }
                            // Otherwise keep as is (should be pure base64)
                        } else {
                            // Try to convert to Buffer first
                            try {
                                let buffer = Buffer.from(categories.rows[i].image)
                                categories.rows[i].image = buffer.toString('base64')
                            } catch (e) {
                                console.log('Error converting image to base64:', e, 'Category:', categories.rows[i].name)
                                categories.rows[i].image = null
                            }
                        }
                    } catch (e) {
                        console.log('Error processing image:', e, 'Category:', categories.rows[i].name)
                        categories.rows[i].image = null
                    }
                }
            }
            // Convert to plain objects for JSON serialization
            let plainCategories = categories.rows.map(cat => {
                let plain = cat.toJSON ? cat.toJSON() : cat
                // Get classifications from Classifications table
                plain.classifications = classificationsMap[plain.id] || []
                return plain
            })
            
            console.log('getListCategoryService: Returning', plainCategories.length, 'categories')
            console.log('Total count:', categories.count)
            
            resolve({
                errCode: 0,
                data: plainCategories,
                count: categories.count
            })
        } catch (error) {
            reject(error)
        }
    })
}

let getAllCategoryService = () => {
    return new Promise(async (resolve, reject) => {
        try {
            let categories = await db.Category.findAll()
            
            // Get all category IDs to fetch classifications
            let categoryIds = categories.map(c => c.id)
            let classificationsMap = {}
            if (categoryIds.length > 0) {
                let classificationsRes = await classificationService.getAllClassificationsByCategoryIds(categoryIds)
                if (classificationsRes && classificationsRes.errCode === 0) {
                    classificationsMap = classificationsRes.data
                }
            }
            
            // Convert image to base64 and parse classifications for each category
            for (let i = 0; i < categories.length; i++) {
                if (categories[i].image) {
                    // Check if image is already a Buffer
                    if (Buffer.isBuffer(categories[i].image)) {
                        categories[i].image = categories[i].image.toString('base64')
                    } else if (typeof categories[i].image === 'string') {
                        // Already a string, keep it as is
                        categories[i].image = categories[i].image
                    } else {
                        // Try to convert to Buffer first
                        try {
                            categories[i].image = Buffer.from(categories[i].image).toString('base64')
                        } catch (e) {
                            console.log('Error converting image to base64:', e)
                            categories[i].image = null
                        }
                    }
                }
                // Get classifications from Classifications table
                categories[i].classifications = classificationsMap[categories[i].id] || []
            }
            resolve({
                errCode: 0,
                data: categories
            })
        } catch (error) {
            reject(error)
        }
    })
}

let getDetailCategoryById = (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameters !'
                })
            } else {
                let data = await db.Category.findOne({
                    where: { id: id }
                })
                if (data) {
                    if (data.image) {
                        // Check if image is already a Buffer
                        if (Buffer.isBuffer(data.image)) {
                            data.image = data.image.toString('base64')
                        } else if (typeof data.image === 'string') {
                            // Already a string, keep it as is
                            data.image = data.image
                        } else {
                            // Try to convert to Buffer first
                            try {
                                data.image = Buffer.from(data.image).toString('base64')
                            } catch (e) {
                                console.log('Error converting image to base64:', e)
                                data.image = null
                            }
                        }
                    }
                    // Get classifications from Classifications table
                    let classificationsRes = await classificationService.getClassificationsByCategoryId(id)
                    if (classificationsRes && classificationsRes.errCode === 0) {
                        data.classifications = classificationsRes.data.map(c => ({
                            id: c.id,
                            name: c.name,
                            code: c.code,
                            value: c.name
                        }))
                    } else {
                        data.classifications = []
                    }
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

let handleUpdateCategory = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.name || !data.code || !data.id) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameters !'
                })
            } else {
                let res = await db.Category.findOne({
                    where: {
                        id: data.id
                    },
                    raw: false
                })
                if (res) {
                    res.name = data.name
                    res.code = data.code
                    if (data.image !== undefined) {
                        // Extract base64 string if it contains data URL prefix
                        let base64Image = data.image;
                        if (base64Image && typeof base64Image === 'string') {
                            // Remove data URL prefix if present
                            if (base64Image.includes(',')) {
                                base64Image = base64Image.split(',')[1];
                            }
                            // Remove any whitespace
                            base64Image = base64Image.trim();
                        }
                        res.image = base64Image ? Buffer.from(base64Image, 'base64') : null
                    }
                    await res.save();
                    
                    // Update classifications if provided
                    if (data.classifications !== undefined && Array.isArray(data.classifications)) {
                        try {
                            console.log('Updating classifications for category:', data.id, 'Classifications:', JSON.stringify(data.classifications))
                            let classificationResult = await classificationService.handleCreateClassifications(data.id, data.classifications)
                            console.log('Classification update result:', JSON.stringify({
                                errCode: classificationResult?.errCode,
                                errMessage: classificationResult?.errMessage,
                                createdCount: classificationResult?.data?.length || 0
                            }))
                            if (classificationResult && classificationResult.errCode !== 0) {
                                console.error('Error updating classifications:', classificationResult.errMessage)
                            } else {
                                console.log('Classifications updated successfully for category:', data.id, 'Count:', classificationResult?.data?.length || 0)
                            }
                        } catch (error) {
                            console.error('Error updating classifications:', error)
                            console.error('Error message:', error.message)
                            console.error('Error stack:', error.stack)
                            // Don't fail the category update if classifications fail
                        }
                    }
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

let handleDeleteCategory = (categoryId) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!categoryId) {
                resolve({
                    errCode: 1,
                    errMessage: `Missing required parameters !`
                })
            } else {
                let foundCategory = await db.Category.findOne({
                    where: { id: categoryId }
                })
                if (!foundCategory) {
                    resolve({
                        errCode: 2,
                        errMessage: `The category isn't exist`
                    })
                }
                await db.Category.destroy({
                    where: { id: categoryId }
                })
                resolve({
                    errCode: 0,
                    message: `The category is deleted`
                })
            }
        } catch (error) {
            reject(error)
        }
    })
}

module.exports = {
    handleCreateNewCategory: handleCreateNewCategory,
    getListCategoryService: getListCategoryService,
    getAllCategoryService: getAllCategoryService,
    getDetailCategoryById: getDetailCategoryById,
    handleUpdateCategory: handleUpdateCategory,
    handleDeleteCategory: handleDeleteCategory
}

