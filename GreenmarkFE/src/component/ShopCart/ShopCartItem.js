import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { getItemCartStart } from '../../action/ShopCartAction';
import { addShopCartService, deleteItemShopCartService } from '../../services/userService';
import DeleteShopCartModal from '../../container/ShopCart/DeleteShopCartModal';
import CommonUtils from '../../utils/CommonUtils';
import { FaEdit, FaTrash } from 'react-icons/fa';

function ShopCartItem(props) {
    const [quantity, setquantity] = useState('')
    const [isOpenModal, setisOpenModal] = useState(false)
    const dispatch = useDispatch()
    
    const handleIncreaseQuantity = () => {
        const newQuantity = parseInt(quantity) + 1
        handleQuantityChange(newQuantity)
    }
    
    const handleDecreaseQuantity = () => {
        if (quantity > 1) {
            const newQuantity = parseInt(quantity) - 1
            handleQuantityChange(newQuantity)
        }
    }
    
    const handleQuantityChange = async (newQuantity) => {
        if (newQuantity <= 0) {
            setisOpenModal(true)
            return
        }
        
        setquantity(newQuantity)
        let res = await addShopCartService({
            type: 'UPDATE_QUANTITY',
            userId: props.userId,
            productId: props.productId,
            quantity: newQuantity,
        })
        if (res && res.errCode === 0) {
            dispatch(getItemCartStart(props.userId))
        } else {
            toast.error(res.errMessage)
            setquantity(props.quantity)
        }
    }
    
    let handleOnChange = async (event) => {
        const newQuantity = parseInt(event.target.value) || 0
        handleQuantityChange(newQuantity)
    }
    
    useEffect(() => {
        setquantity(props.quantity)
    }, [props.quantity])
    
    let closeModal = () => {
        setisOpenModal(false)
        setquantity(1)
    }
    
    let handleDeleteShopCart = async () => {
        let res = await deleteItemShopCartService({
            data: {
                id: props.id
            }
        })
        if (res && res.errCode === 0) {
            dispatch(getItemCartStart(props.userId))
            setisOpenModal(false)
        } else {
            toast.error(res.errMessage)
        }
    }
    
    return (
        <>
            <tr className="cart-item-row">
                <td>
                    <input 
                        type="checkbox" 
                        checked={props.isSelected || false}
                        onChange={props.onSelect || (() => {})}
                        className="cart-checkbox"
                    />
                </td>
                <td>
                    <div className="cart-product-info">
                        <img className="cart-product-image" src={props.image} alt={props.name} />
                        <span className="cart-product-name">{props.name}</span>
                    </div>
                </td>
                <td>
                    <span className="cart-product-price">{CommonUtils.formatter.format(props.price)}</span>
                </td>
                <td style={{ textAlign: 'center' }}>
                    {props.isOrder === true ? (
                        <span>{quantity}</span>
                    ) : (
                        <div className="quantity-controls">
                            <button 
                                className="quantity-btn minus-btn"
                                onClick={handleDecreaseQuantity}
                                disabled={quantity <= 1}
                            >
                                -
                            </button>
                            <input 
                                type="number" 
                                className="quantity-input"
                                value={quantity}
                                min="1"
                                onChange={handleOnChange}
                            />
                            <button 
                                className="quantity-btn plus-btn"
                                onClick={handleIncreaseQuantity}
                            >
                                +
                            </button>
                        </div>
                    )}
                </td>
                <td>
                    <span className="cart-total-price">{CommonUtils.formatter.format(quantity * props.price)}</span>
                </td>
                <td style={{ textAlign: 'center' }}>
                    {props.isOrder === false && (
                        <div className="cart-actions">
                            <button className="action-btn edit-btn" title="Chỉnh sửa">
                                <FaEdit />
                            </button>
                            <button 
                                className="action-btn delete-btn" 
                                onClick={() => setisOpenModal(true)}
                                title="Xóa"
                            >
                                <FaTrash />
                            </button>
                        </div>
                    )}
                </td>
            </tr>
            {props.isOrder === false && (
                <DeleteShopCartModal 
                    handleDeleteShopCart={handleDeleteShopCart} 
                    name={props.name} 
                    isOpenModal={isOpenModal}
                    closeModal={closeModal} 
                />
            )}
        </>
    );
}

export default ShopCartItem;
