import React from 'react';
import { Link, useHistory } from 'react-router-dom';
import CommonUtils from '../../utils/CommonUtils';
import { AiOutlineShoppingCart } from 'react-icons/ai';
import { FaStar } from 'react-icons/fa';
import './ItemProduct.scss';

function ItemProduct(props) {
    const history = useHistory();
    const purchaseCount = props.purchaseCount || 0;
    const rating = props.rating || 0;
    const reviewCount = props.reviewCount || 0;

    const handleBuyNow = (e) => {
        e.preventDefault();
        e.stopPropagation();
        // Redirect to product detail page
        history.push(`/detail-product/${props.id}`);
    }

    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const userData = JSON.parse(localStorage.getItem('userData'));
        if (userData && userData.id) {
            // Add to cart logic - cần productDetailSizeId
            // dispatch(addItemCartStart({...}))
        } else {
            // Show login modal or redirect to login
        }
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
                            <button className="btn-buy-now" onClick={handleBuyNow}>
                                Mua ngay
                            </button>
                            <button className="btn-add-cart" onClick={handleAddToCart}>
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