import shopCartService from '../services/shopCartService';

let addShopCart = async (req, res) => {
    try {
        let data = await shopCartService.addShopCart(req.body);
        return res.status(200).json(data);
    } catch (error) {
        return res.status(200).json({
            errCode: -1,
            errMessage: error.message || 'Error from server',
            errorDetails: process.env.NODE_ENV === 'development' ? {
                name: error.name,
                message: error.message
            } : undefined
        })
    }
}
let getAllShopCartByUserId = async (req, res) => {
    try {
        let data = await shopCartService.getAllShopCartByUserId(req.query.id);
        return res.status(200).json(data);
    } catch (error) {
        return res.status(200).json({
            errCode: -1,
            errMessage: error.message || 'Error from server',
            errorDetails: process.env.NODE_ENV === 'development' ? {
                name: error.name,
                message: error.message,
                stack: error.stack
            } : undefined
        })
    }
}
let deleteItemShopCart = async (req, res) => {
    try {
        let data = await shopCartService.deleteItemShopCart(req.body);
        return res.status(200).json(data);
    } catch (error) {
        return res.status(200).json({
            errCode: -1,
            errMessage: 'Error from server'
        })
    }
}
module.exports = {
    addShopCart: addShopCart,
    getAllShopCartByUserId: getAllShopCartByUserId,
    deleteItemShopCart: deleteItemShopCart
}