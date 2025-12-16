import React, { useEffect, useState } from 'react';
import { getDetailProductByIdService, handleBanProductService, handleActiveProductService, DeleteProductService } from '../../../services/userService';
import { toast } from 'react-toastify';
import './ProductDetailModal.scss';

const ProductDetailModal = ({ isOpen, onClose, product, onSuccess, onEdit }) => {
    const [productData, setProductData] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && product) {
            document.body.classList.add('modal-open');
            loadProductDetail();
        } else {
            document.body.classList.remove('modal-open');
        }

        return () => {
            document.body.classList.remove('modal-open');
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, product]);

    const loadProductDetail = async () => {
        try {
            setLoading(true);
            if (!product || !product.id) return;

            let res = await getDetailProductByIdService(product.id);
            if (res && res.errCode === 0 && res.data) {
                setProductData(res.data);
            } else {
                toast.error('Không thể tải thông tin sản phẩm');
            }
        } catch (error) {
            console.error('Error loading product detail:', error);
            toast.error('Không thể tải thông tin sản phẩm');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        document.body.classList.remove('modal-open');
        setProductData(null);
        if (onClose) {
            onClose();
        }
    };

    const handleDelete = async () => {
        if (!product || !product.id) return;

        if (window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này? Hành động này không thể hoàn tác.')) {
            try {
                let res = await DeleteProductService({ id: product.id });
                if (res && res.errCode === 0) {
                    toast.success('Xóa sản phẩm thành công');
                    handleClose();
                    if (onSuccess) {
                        onSuccess();
                    }
                } else {
                    toast.error(res?.errMessage || res?.data?.errMessage || 'Xóa sản phẩm thất bại');
                }
            } catch (error) {
                console.error('Error deleting product:', error);
                const errorMessage = error?.response?.data?.errMessage || error?.message || 'Xóa sản phẩm thất bại';
                toast.error(errorMessage);
            }
        }
    };

    const handleToggleStatus = async () => {
        if (!product || !product.id) return;

        try {
            const isActive = productData?.statusData?.code === 'S1';
            const service = isActive ? handleBanProductService : handleActiveProductService;
            const actionText = isActive ? 'Ẩn' : 'Hiển thị';

            let res = await service({ id: product.id });
            if (res && res.errCode === 0) {
                toast.success(`${actionText} sản phẩm thành công`);
                loadProductDetail(); // Reload to update status
                if (onSuccess) {
                    onSuccess();
                }
            } else {
                toast.error(res?.errMessage || `${actionText} sản phẩm thất bại`);
            }
        } catch (error) {
            console.error('Error toggling product status:', error);
            toast.error('Thay đổi trạng thái sản phẩm thất bại');
        }
    };

    const handleEdit = () => {
        handleClose();
        if (onEdit) {
            onEdit(product);
        }
    };

    const getProductImage = () => {
        if (!productData || !productData.image) return null;

        if (typeof productData.image === 'string') {
            if (productData.image.startsWith('data:')) {
                return productData.image;
            }
            return `data:image/jpeg;base64,${productData.image}`;
        } else if (Buffer.isBuffer(productData.image)) {
            return `data:image/jpeg;base64,${productData.image.toString('base64')}`;
        }
        return null;
    };

    const formatPrice = (value) => {
        if (!value) return '0 ₫';
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(value);
    };

    const parseWeight = (weight) => {
        if (!weight) return { value: '', unit: '' };
        const parts = weight.split(' ');
        if (parts.length >= 2) {
            return {
                value: parts[0],
                unit: parts.slice(1).join(' ')
            };
        }
        return { value: weight, unit: '' };
    };

    if (!isOpen) return null;

    const imageUrl = getProductImage();
    const weightInfo = productData ? parseWeight(productData.weight) : { value: '', unit: '' };
    const isActive = productData?.statusData?.code === 'S1';

    return (
        <>
            {/* Modal Overlay */}
            <div className="product-detail-modal-overlay" onClick={handleClose}></div>

            {/* Modal */}
            <div className="product-detail-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Chi tiết sản phẩm</h2>
                    <button className="close-btn" onClick={handleClose}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                {loading ? (
                    <div className="modal-body loading">
                        <div className="loading-spinner">Đang tải...</div>
                    </div>
                ) : productData ? (
                    <div className="modal-body">
                        {/* Product Image */}
                        <div className="product-image-section">
                            {imageUrl ? (
                                <img src={imageUrl} alt={productData.name} />
                            ) : (
                                <div className="no-image">
                                    <i className="fas fa-image"></i>
                                    <span>Không có ảnh</span>
                                </div>
                            )}
                        </div>

                        {/* Product Information */}
                        <div className="info-section">
                            <h3 className="section-title">Thông tin sản phẩm</h3>
                            <div className="info-grid">
                                <div className="info-item">
                                    <label>Mã sản phẩm</label>
                                    <div className="info-value">SKU{productData.id}</div>
                                </div>
                                <div className="info-item">
                                    <label>Tên sản phẩm</label>
                                    <div className="info-value">{productData.name || 'N/A'}</div>
                                </div>
                                <div className="info-item">
                                    <label>Danh mục</label>
                                    <div className="info-value">{productData.categoryData?.name || 'N/A'}</div>
                                </div>
                                <div className="info-item">
                                    <label>Phân loại</label>
                                    <div className="info-value">{productData.classificationData?.name || 'N/A'}</div>
                                </div>
                                <div className="info-item">
                                    <label>Thương hiệu</label>
                                    <div className="info-value">{productData.brand || 'N/A'}</div>
                                </div>
                                <div className="info-item">
                                    <label>Xuất xứ</label>
                                    <div className="info-value">{productData.origin || 'N/A'}</div>
                                </div>
                                <div className="info-item">
                                    <label>Trạng thái</label>
                                    <div className="info-value">
                                        <span className={`status-badge ${isActive ? 'active' : 'hidden'}`}>
                                            {productData.statusData?.value || 'N/A'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Price and Weight */}
                        <div className="info-section">
                            <h3 className="section-title">Giá và trọng lượng</h3>
                            <div className="info-grid">
                                <div className="info-item">
                                    <label>Giá gốc</label>
                                    <div className="info-value">{formatPrice(productData.originalPrice)}</div>
                                </div>
                                <div className="info-item">
                                    <label>Giá bán</label>
                                    <div className="info-value">
                                        {formatPrice(productData.discountPrice)}
                                        {weightInfo.unit && `/${weightInfo.unit}`}
                                    </div>
                                </div>
                                <div className="info-item">
                                    <label>Trọng lượng tối thiểu</label>
                                    <div className="info-value">
                                        {weightInfo.value || 'N/A'} {weightInfo.unit || ''}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="info-section">
                            <h3 className="section-title">Mô tả sản phẩm</h3>
                            <div className="description-content">
                                {productData.description || 'Không có mô tả'}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="modal-body">
                        <div className="error-message">Không thể tải thông tin sản phẩm</div>
                    </div>
                )}

                {/* Modal Footer */}
                <div className="modal-footer">
                    <button className="btn-delete" onClick={handleDelete}>
                        <i className="fas fa-trash"></i>
                        Xóa
                    </button>
                    <button className="btn-toggle-status" onClick={handleToggleStatus}>
                        <i className="fas fa-eye"></i>
                        {isActive ? 'Ẩn hiển thị' : 'Hiển thị'}
                    </button>
                    <button className="btn-edit" onClick={handleEdit}>
                        <i className="fas fa-pencil-alt"></i>
                        Chỉnh sửa
                    </button>
                </div>
            </div>
        </>
    );
};

export default ProductDetailModal;

