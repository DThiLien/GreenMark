import db from "../models/index";
const { Op } = require("sequelize");

let handleCreateClassifications = (categoryId, classifications) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!categoryId || !classifications || !Array.isArray(classifications)) {
                console.log('handleCreateClassifications: Missing parameters', { categoryId, classifications })
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameters !'
                })
                return
            }

            // Filter valid classifications
            const validClassifications = classifications.filter(c => c.name && c.name.trim())
            
            if (validClassifications.length === 0) {
                console.log('handleCreateClassifications: No valid classifications to create')
                resolve({
                    errCode: 0,
                    errMessage: 'ok'
                })
                return
            }

            console.log('handleCreateClassifications: Deleting existing classifications for category:', categoryId)
            // Delete existing classifications for this category
            await db.Classification.destroy({
                where: { categoryId: categoryId }
            })

            console.log('handleCreateClassifications: Creating', validClassifications.length, 'classifications')
            // Create new classifications one by one to handle errors better
            const createdClassifications = []
            const seenCodes = new Set() // Track codes to avoid duplicates
            
            for (let i = 0; i < validClassifications.length; i++) {
                const c = validClassifications[i]
                try {
                    let classificationCode = c.code || c.name.toLowerCase().replace(/\s+/g, '-')
                    // Ensure code is unique within this batch
                    let originalCode = classificationCode
                    let counter = 1
                    while (seenCodes.has(classificationCode)) {
                        classificationCode = `${originalCode}-${counter}`
                        counter++
                    }
                    seenCodes.add(classificationCode)
                    
                    const classificationData = {
                        categoryId: categoryId,
                        name: c.name.trim(),
                        code: classificationCode
                    }
                    console.log('Creating classification:', JSON.stringify(classificationData))
                    const created = await db.Classification.create(classificationData)
                    createdClassifications.push(created)
                    console.log('Successfully created classification:', created.id, created.name, created.code)
                } catch (error) {
                    console.error('Error creating classification:', JSON.stringify(c), 'Error:', error.message)
                    console.error('Error name:', error.name)
                    if (error.name === 'SequelizeUniqueConstraintError') {
                        console.error('Duplicate code detected, skipping this classification')
                    } else {
                        console.error('Error details:', error)
                    }
                    // Continue with other classifications even if one fails
                }
            }
            
            console.log('handleCreateClassifications: Successfully created', createdClassifications.length, 'out of', validClassifications.length, 'classifications')

            if (createdClassifications.length === 0 && validClassifications.length > 0) {
                resolve({
                    errCode: 1,
                    errMessage: 'Failed to create any classifications',
                    data: []
                })
            } else {
                resolve({
                    errCode: 0,
                    errMessage: 'ok',
                    data: createdClassifications
                })
            }
        } catch (error) {
            console.error('handleCreateClassifications: Error:', error)
            reject(error)
        }
    })
}

let getClassificationsByCategoryId = (categoryId) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!categoryId) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameters !'
                })
                return
            }

            let classifications = await db.Classification.findAll({
                where: { categoryId: categoryId },
                order: [['createdAt', 'ASC']]
            })

            resolve({
                errCode: 0,
                data: classifications
            })
        } catch (error) {
            reject(error)
        }
    })
}

let getAllClassificationsByCategoryIds = (categoryIds) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!categoryIds || !Array.isArray(categoryIds) || categoryIds.length === 0) {
                resolve({
                    errCode: 0,
                    data: []
                })
                return
            }

            let classifications = await db.Classification.findAll({
                where: { 
                    categoryId: { [Op.in]: categoryIds }
                },
                order: [['categoryId', 'ASC'], ['createdAt', 'ASC']]
            })

            // Group by categoryId
            let classificationsByCategory = {}
            classifications.forEach(c => {
                if (!classificationsByCategory[c.categoryId]) {
                    classificationsByCategory[c.categoryId] = []
                }
                classificationsByCategory[c.categoryId].push({
                    id: c.id,
                    name: c.name,
                    code: c.code,
                    value: c.name
                })
            })

            resolve({
                errCode: 0,
                data: classificationsByCategory
            })
        } catch (error) {
            reject(error)
        }
    })
}

let handleDeleteClassification = (classificationId) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!classificationId) {
                resolve({
                    errCode: 1,
                    errMessage: 'Missing required parameters !'
                })
                return
            }

            await db.Classification.destroy({
                where: { id: classificationId }
            })

            resolve({
                errCode: 0,
                errMessage: 'ok'
            })
        } catch (error) {
            reject(error)
        }
    })
}

module.exports = {
    handleCreateClassifications: handleCreateClassifications,
    getClassificationsByCategoryId: getClassificationsByCategoryId,
    getAllClassificationsByCategoryIds: getAllClassificationsByCategoryIds,
    handleDeleteClassification: handleDeleteClassification
}

