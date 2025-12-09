import categoryService from '../services/categoryService';

let handleCreateNewCategory = async (req, res) => {
    try {
        console.log('=== CONTROLLER: Received category creation request ===')
        console.log('req.body keys:', Object.keys(req.body))
        console.log('req.body.classifications:', req.body.classifications)
        console.log('req.body.classifications type:', typeof req.body.classifications)
        console.log('req.body.classifications isArray:', Array.isArray(req.body.classifications))
        console.log('Full req.body:', JSON.stringify({
            name: req.body.name,
            code: req.body.code,
            hasImage: !!req.body.image,
            imageLength: req.body.image ? req.body.image.length : 0,
            classifications: req.body.classifications,
            classificationsType: typeof req.body.classifications,
            classificationsIsArray: Array.isArray(req.body.classifications),
            classificationsCount: req.body.classifications ? req.body.classifications.length : 0
        }, null, 2));
        let data = await categoryService.handleCreateNewCategory(req.body);
        console.log('=== CONTROLLER: Response sent ===')
        return res.status(200).json(data);
    } catch (error) {
        console.error('❌ ERROR in handleCreateNewCategory:')
        console.error('Error name:', error.name)
        console.error('Error message:', error.message)
        console.error('Error stack:', error.stack)
        console.error('Full error object:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2))
        
        // Trả về thông báo lỗi chi tiết hơn
        let errorMessage = 'Error from server';
        if (error.message) {
            errorMessage = error.message;
        }
        if (error.name === 'SequelizeDatabaseError') {
            errorMessage = 'Database error: ' + error.message;
        } else if (error.name === 'SequelizeValidationError') {
            errorMessage = 'Validation error: ' + error.errors?.map(e => e.message).join(', ') || error.message;
        } else if (error.name === 'SequelizeUniqueConstraintError') {
            errorMessage = 'Duplicate entry: ' + error.message;
        }
        
        return res.status(200).json({
            errCode: -1,
            errMessage: errorMessage,
            errorDetails: process.env.NODE_ENV === 'development' ? {
                name: error.name,
                message: error.message,
                stack: error.stack
            } : undefined
        })
    }
}

let getListCategoryService = async (req, res) => {
    try {
        console.log('getListCategoryService: Request query:', req.query)
        let data = await categoryService.getListCategoryService(req.query);
        console.log('getListCategoryService: Response:', {
            errCode: data.errCode,
            dataLength: data.data?.length || 0,
            count: data.count
        })
        return res.status(200).json(data);
    } catch (error) {
        console.error('Error in getListCategoryService:', error)
        console.error('Error stack:', error.stack)
        return res.status(200).json({
            errCode: -1,
            errMessage: 'Error from server: ' + error.message
        })
    }
}

let getAllCategoryService = async (req, res) => {
    try {
        let data = await categoryService.getAllCategoryService();
        return res.status(200).json(data);
    } catch (error) {
        console.log(error)
        return res.status(200).json({
            errCode: -1,
            errMessage: 'Error from server'
        })
    }
}

let getDetailCategoryById = async (req, res) => {
    try {
        let data = await categoryService.getDetailCategoryById(req.query.id);
        return res.status(200).json(data);
    } catch (error) {
        console.log(error)
        return res.status(200).json({
            errCode: -1,
            errMessage: 'Error from server'
        })
    }
}

let handleUpdateCategory = async (req, res) => {
    try {
        console.log('Received category update request. Body:', JSON.stringify({
            id: req.body.id,
            name: req.body.name,
            code: req.body.code,
            hasImage: !!req.body.image,
            imageLength: req.body.image ? req.body.image.length : 0,
            classifications: req.body.classifications,
            classificationsCount: req.body.classifications ? req.body.classifications.length : 0
        }));
        let data = await categoryService.handleUpdateCategory(req.body);
        return res.status(200).json(data);
    } catch (error) {
        console.log('Error in handleUpdateCategory:', error)
        console.log('Error stack:', error.stack)
        return res.status(200).json({
            errCode: -1,
            errMessage: 'Error from server'
        })
    }
}

let handleDeleteCategory = async (req, res) => {
    try {
        let data = await categoryService.handleDeleteCategory(req.body.id);
        return res.status(200).json(data);
    } catch (error) {
        console.log(error)
        return res.status(200).json({
            errCode: -1,
            errMessage: 'Error from server'
        })
    }
}

module.exports = {
    handleCreateNewCategory: handleCreateNewCategory,
    getListCategoryService: getListCategoryService,
    getAllCategoryService: getAllCategoryService,
    getDetailCategoryById: getDetailCategoryById,
    handleUpdateCategory: handleUpdateCategory,
    handleDeleteCategory: handleDeleteCategory
}

