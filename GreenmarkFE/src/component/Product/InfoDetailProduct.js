import React, { useEffect, useState } from 'react';
import Lightbox from 'react-image-lightbox';
import 'react-image-lightbox/style.css';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { useHistory } from 'react-router-dom';
import { addItemCartStart } from '../../action/ShopCartAction';
import { FaStar } from 'react-icons/fa';
import { AiOutlineShoppingCart } from 'react-icons/ai';
import './InfoDetailProduct.scss';
import CommonUtils from '../../utils/CommonUtils';
function InfoDetailProduct(props) {
    let { dataProduct } = props
    let [arrDetail, setarrDetail] = useState([])
    const [isOpen, setisOpen] = useState(false)
    const [imgPreview, setimgPreview] = useState('')
    const [quantityProduct, setquantityProduct] = useState(1)
    const [unit] = useState('kg')
    const history = useHistory()
    useEffect(() => {
        // Since there's no productDetail table, use product data directly
        if (dataProduct && dataProduct.id) {
            // Set arrDetail to product data for compatibility
            setarrDetail(dataProduct)
        }
    }, [dataProduct])

    let openPreviewImage = (url) => {
        setimgPreview(url);
        setisOpen(true);
    }
    const dispatch = useDispatch()
    let handleAddShopCart = () => {
        if (props.userId) {
            if (!dataProduct || !dataProduct.id) {
                console.error('❌ Cannot add to cart: dataProduct or dataProduct.id is missing');
                console.log('dataProduct:', dataProduct);
                toast.error("Không thể thêm sản phẩm vào giỏ hàng. Vui lòng thử lại sau.")
                return
            }
            
            const productId = parseInt(dataProduct.id);
            if (isNaN(productId)) {
                console.error('❌ Invalid productId:', dataProduct.id);
                toast.error("Lỗi: ID sản phẩm không hợp lệ")
                return
            }
            
            console.log('Adding to cart:', {
                userId: props.userId,
                productId: productId,
                quantity: quantityProduct
            });
            
            dispatch(addItemCartStart({
                userId: props.userId,
                productId: productId,
                quantity: quantityProduct,
            }))
        } else {
            toast.error("Đăng nhập để thêm vào giỏ hàng")
        }
    }

    let handleBuyNow = () => {
        if (props.userId) {
            if (!dataProduct || !dataProduct.id) {
                console.error('❌ Cannot buy now: dataProduct or dataProduct.id is missing');
                toast.error("Không thể mua sản phẩm. Vui lòng thử lại sau.")
                return
            }
            
            const productId = parseInt(dataProduct.id);
            if (isNaN(productId)) {
                console.error('❌ Invalid productId:', dataProduct.id);
                toast.error("Lỗi: ID sản phẩm không hợp lệ")
                return
            }
            
            // Add to cart and redirect to checkout
            dispatch(addItemCartStart({
                userId: props.userId,
                productId: productId,
                quantity: quantityProduct,
            }))
            history.push('/shopcart')
        } else {
            toast.error("Đăng nhập để mua hàng")
        }
    }

    let handleIncreaseQuantity = () => {
        setquantityProduct(prev => parseInt(prev) + 1)
    }

    let handleDecreaseQuantity = () => {
        if (quantityProduct > 1) {
            setquantityProduct(prev => parseInt(prev) - 1)
        }
    }

    // Calculate total price - get from dataProduct directly since no productDetail table
    const pricePerUnit = dataProduct && dataProduct.discountPrice ? dataProduct.discountPrice : 0
    const originalPricePerUnit = dataProduct && dataProduct.originalPrice ? dataProduct.originalPrice : 0
    
    // Get product images - since there's no productDetail table, get from product.image or product.productImage
    // Try multiple possible image property names
    let productImages = []
    
    // First try: dataProduct.productImage (array of images from product)
    if (dataProduct && dataProduct.productImage && Array.isArray(dataProduct.productImage) && dataProduct.productImage.length > 0) {
        productImages = dataProduct.productImage
    }
    // Second try: dataProduct.image (single image from product, convert to array)
    else if (dataProduct && dataProduct.image) {
        productImages = [{
            image: dataProduct.image,
            id: dataProduct.id || 0
        }]
    }
    // Third try: arrDetail.productImage (if arrDetail exists)
    else if (arrDetail && arrDetail.productImage && Array.isArray(arrDetail.productImage) && arrDetail.productImage.length > 0) {
        productImages = arrDetail.productImage
    }
    // Fourth try: arrDetail.image (single image from arrDetail)
    else if (arrDetail && arrDetail.image) {
        productImages = [{
            image: arrDetail.image,
            id: arrDetail.id || 0
        }]
    }
    
    return (


        <div className="row s_product_inner">
            <div className="col-lg-6">
                <div className="s_product_img">
                    {productImages && productImages.length > 0 ? (
                        <div className="product-image-container">
                            {productImages.map((item, index) => {
                                if (index === 0) {
                                    return (
                                        <div key={index} onClick={() => openPreviewImage(item.image)} style={{ cursor: 'pointer' }} className="product-main-image">
                                            <img 
                                                src={item.image} 
                                                alt="Ảnh sản phẩm"
                                                className="product-image"
                                            />
                                        </div>
                                    )
                                } else {
                                    return null
                                }
                            })}
                        </div>
                    ) : (
                        <div style={{ 
                            width: '100%', 
                            height: '400px', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            background: '#f5f5f5',
                            borderRadius: '8px'
                        }}>
                            <span style={{ color: '#999' }}>Chưa có ảnh sản phẩm</span>
                        </div>
                    )}
                </div>
            </div>
            <div className="col-lg-6">
                <div className="s_product_text">
                    <h3>{dataProduct.name}</h3>
                    
                    {/* Thương hiệu và Xuất xứ */}
                    <div className="product-brand-origin">
                        <span>
                            <strong>Thương hiệu:</strong> {dataProduct.brand || 'Việt Nam'}
                        </span>
                        <span>
                            <strong>Xuất xứ:</strong> {dataProduct.brand || 'Việt Nam'}
                        </span>
                    </div>

                    {/* Lượt mua và Đánh giá */}
                    <div className="product-meta-info">
                        <span>{dataProduct.purchaseCount || 1} lượt mua</span>
                        <div className="product-rating">
                            <FaStar className="star-icon" />
                            <span>5.0 (0 đánh giá)</span>
                        </div>
                    </div>

                    {/* Giá */}
                    <div className="product-price-section">
                        <div className="price-wrapper">
                            <span className="new-price">
                                {pricePerUnit > 0 ? CommonUtils.formatter.format(pricePerUnit) : '0'}/{unit}
                            </span>
                            {(originalPricePerUnit > 0 && originalPricePerUnit !== pricePerUnit) || (dataProduct?.originalPrice && dataProduct.originalPrice > 0 && dataProduct.originalPrice !== pricePerUnit) ? (
                                <del className="old-price">
                                    {CommonUtils.formatter.format(originalPricePerUnit || dataProduct.originalPrice)}/{unit}
                                </del>
                            ) : null}
                        </div>
                    </div>

                    {/* Khối lượng và đơn vị */}
                    <div className="product-quantity-section">
                        <label htmlFor="qty" style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                            Khối lượng
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <button 
                                onClick={handleDecreaseQuantity}
                                style={{ 
                                    width: '40px', 
                                    height: '40px', 
                                    border: '1px solid #2b7a0b', 
                                    background: '#fff',
                                    color: '#2b7a0b',
                                    cursor: 'pointer',
                                    borderRadius: '4px',
                                    fontSize: '18px',
                                    fontWeight: '600'
                                }}
                            >
                                -
                            </button>
                            <input 
                                type="number" 
                                value={quantityProduct} 
                                onChange={(event) => setquantityProduct(Math.max(1, parseInt(event.target.value) || 1))} 
                                min="1"
                                style={{
                                    width: '80px',
                                    height: '40px',
                                    textAlign: 'center',
                                    border: '1px solid #ddd',
                                    borderRadius: '4px',
                                    fontSize: '16px'
                                }}
                            />
                            <button 
                                onClick={handleIncreaseQuantity}
                                style={{ 
                                    width: '40px', 
                                    height: '40px', 
                                    border: '1px solid #2b7a0b', 
                                    background: '#fff',
                                    color: '#2b7a0b',
                                    cursor: 'pointer',
                                    borderRadius: '4px',
                                    fontSize: '18px',
                                    fontWeight: '600'
                                }}
                            >
                                +
                            </button>
                            <span style={{ marginLeft: '10px', fontSize: '16px' }}>{unit}</span>
                        </div>
                    </div>

                    

                    {/* Buttons */}
                    <div className="card_area" style={{ display: 'flex', gap: '12px' }}>
                        <button 
                            className="main_btn btn-gradient btn-buy-now-detail" 
                            type="button" 
                            onClick={handleBuyNow}
                            style={{
                                flex: 1,
                                padding: '12px 24px',
                                borderRadius: '8px',
                                fontSize: '16px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                height: '50px',
                                textAlign: 'center',
                                textTransform: 'none'
                            }}
                        >
                            Mua ngay
                        </button>
                        <button 
                            className="icon_btn" 
                            type="button"
                            onClick={handleAddShopCart}
                            style={{
                                width: '50px',
                                height: '50px',
                                border: '1.8px solid #2b7a0b',
                                background: '#fff',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer'
                            }}
                        >
                            <AiOutlineShoppingCart style={{ color: '#2b7a0b', fontSize: '20px' }} />
                        </button>
                    </div>
                </div>
            </div>
            {
                isOpen === true &&
                <Lightbox mainSrc={imgPreview}
                    onCloseRequest={() => setisOpen(false)}
                />
            }
        </div>

    );
}

export default InfoDetailProduct;