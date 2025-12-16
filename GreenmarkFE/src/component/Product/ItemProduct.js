import React, { useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import CommonUtils from '../../utils/CommonUtils';
import { AiOutlineShoppingCart } from 'react-icons/ai';
import { FaStar } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { addShopCartService } from '../../services/userService';
import './ItemProduct.scss';

function ItemProduct(props) {
    const history = useHistory();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const purchaseCount = props.purchaseCount || 0;
    const rating = props.rating || 0;
    const reviewCount = props.reviewCount || 0;

    const ensureLoggedIn = () => {
        const userData = JSON.parse(localStorage.getItem('userData'));
        if (!userData || !userData.id) {
            toast.info('Vui lòng đăng nhập để tiếp tục');
            history.push('/login');
            return null;
        }
        return userData;
    };

    const addToCart = async (quantity = 1) => {
        const userData = ensureLoggedIn();
        if (!userData) return false;
        try {
            setIsSubmitting(true);
            const res = await addShopCartService({
                userId: userData.id,
                productId: props.id,
                quantity,
            });
            if (res && res.errCode === 0) {
                toast.success('Đã thêm vào giỏ hàng');
                // lưu productId để trang thanh toán ưu tiên chọn sản phẩm vừa thêm
                localStorage.setItem('selectedProductId', String(props.id));
                return true;
            }
            toast.error(res?.errMessage || 'Thêm giỏ hàng thất bại');
        } catch (error) {
            toast.error('Không thể thêm giỏ hàng');
        } finally {
            setIsSubmitting(false);
        }
        return false;
    };

    const handleBuyNow = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const userData = ensureLoggedIn();
        if (!userData) return;

        // Payload cho trang thanh toán (không thêm vào giỏ)
        const buyNowPayload = {
            productId: props.id,
            quantity: 1,
            price: props.discountPrice,
            name: props.name,
            nameDetail: props.name,
            image: props.img,
        };

        // Điều hướng tới trang order kèm payload (không đụng tới giỏ hiện có)
        history.push({
            pathname: `/order/${userData.id}`,
            state: { buyNow: buyNowPayload },
        });
    }

    const handleAddToCart = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await addToCart(1);
    }

    return (
        <div className={props.type}>
            <div className="single-product">
                <Link to={`/detail-product/${props.id}`} className="product-link">
                    <div style={{ width: props.width, height: props.height }} className="product-img">
                        <img src={props.img} alt={props.name} />
                    </div>
                    <div className="product-btm">
                        <h4 className="product-name">
                            {props.name ? props.name.charAt(0).toUpperCase() + props.name.slice(1).toLowerCase() : ''}
                        </h4>
                        <div className="product-meta">
                            <span className="purchase-count">{purchaseCount} lượt mua</span>
                            <div className="product-rating">
                                <FaStar className="star-icon" />
                                <span>{rating} ({reviewCount})</span>
                            </div>
                        </div>
                        <div className="product-price">
                            <span className="current-price">{CommonUtils.formatter.format(props.discountPrice)}</span>
                            <del className="original-price">{CommonUtils.formatter.format(props.price)}</del>
                        </div>
                        <div className="product-actions">
                            <button className="btn-buy-now" onClick={handleBuyNow} disabled={isSubmitting}>
                                Mua ngay
                            </button>
                            <button className="btn-add-cart" onClick={handleAddToCart} disabled={isSubmitting}>
                                <AiOutlineShoppingCart />
                            </button>
                        </div>
                    </div>
                </Link>
            </div>
        </div>
    );
}

export default ItemProduct;