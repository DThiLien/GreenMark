import React from 'react';
import { useEffect, useState, useRef } from 'react';
import { CreateNewProduct, getAllCategoryService, UpdateProductService, getDetailProductByIdService } from '../../../services/userService';
import { toast } from 'react-toastify';
import CommonUtils from '../../../utils/CommonUtils';
import './AddProductModal.scss';

const AddProductModal = ({ isOpen, onClose, onSuccess, product = null }) => {
    const isEditMode = !!product;
    const fileInputRef = useRef(null);
    
    // Form state
    const [productCode, setProductCode] = useState('');
    const [productName, setProductName] = useState('');
    const [brand, setBrand] = useState('');
    const [origin, setOrigin] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [classificationId, setClassificationId] = useState('');
    const [status, setStatus] = useState('S1');
    const [originalPrice, setOriginalPrice] = useState('');
    const [sellingPrice, setSellingPrice] = useState('');
    const [minWeight, setMinWeight] = useState('');
    const [weightUnit, setWeightUnit] = useState('kg');
    const [description, setDescription] = useState('');
    const [image, setImage] = useState('');
    const [imageReview, setImageReview] = useState('');
    
    // Data
    const [categories, setCategories] = useState([]);
    const [classifications, setClassifications] = useState([]);
    
    // Status options
    const statusOptions = [
        { code: 'S1', value: 'Hiển thị' },
        { code: 'S2', value: 'Ẩn hiển thị' }
    ];

    useEffect(() => {
        if (isOpen) {
            document.body.classList.add('modal-open');
            loadCategories();
            if (!isEditMode || !product) {
                // Reset form for add mode
                resetForm();
            }
        } else {
            document.body.classList.remove('modal-open');
        }
        
        return () => {
            document.body.classList.remove('modal-open');
        };
    }, [isOpen]);

    // Load product data when categories are loaded and in edit mode
    useEffect(() => {
        if (isOpen && isEditMode && product && categories.length > 0) {
            loadProductData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, isEditMode, product, categories]);

    const loadCategories = async () => {
        try {
            let res = await getAllCategoryService();
            if (res && res.errCode === 0) {
                setCategories(res.data || []);
            }
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    };

    const loadProductData = async () => {
        try {
            if (!product || !product.id) return;
            
            let res = await getDetailProductByIdService(product.id);
            if (res && res.errCode === 0 && res.data) {
                const productData = res.data;
                
                // Set product code (SKU)
                setProductCode(`SKU${productData.id}`);
                
                // Set product name
                setProductName(productData.name || '');
                
                // Set brand
                setBrand(productData.brand || '');
                
                // Set origin
                setOrigin(productData.origin || '');
                
                // Set category
                if (productData.categoryId) {
                    setCategoryId(productData.categoryId);
                }
                
                // Set classification
                if (productData.classificationId) {
                    setClassificationId(productData.classificationId);
                }
                
                // Set status
                if (productData.statusData?.code) {
                    setStatus(productData.statusData.code);
                }
                
                // Set prices
                setOriginalPrice(productData.originalPrice?.toString() || '');
                setSellingPrice(productData.discountPrice?.toString() || '');
                
                // Set weight
                if (productData.weight) {
                    const weightParts = productData.weight.split(' ');
                    if (weightParts.length >= 2) {
                        setMinWeight(weightParts[0]);
                        setWeightUnit(weightParts.slice(1).join(' '));
                    } else {
                        setMinWeight(productData.weight);
                    }
                }
                
                // Set description
                setDescription(productData.description || '');
                
                // Set image
                if (productData.image) {
                    // Image is base64, convert to data URL for preview
                    let imageDataUrl = '';
                    if (typeof productData.image === 'string') {
                        if (productData.image.startsWith('data:')) {
                            imageDataUrl = productData.image;
                        } else {
                            imageDataUrl = `data:image/jpeg;base64,${productData.image}`;
                        }
                    } else if (Buffer.isBuffer(productData.image)) {
                        // If it's a buffer, convert to base64 string
                        imageDataUrl = `data:image/jpeg;base64,${productData.image.toString('base64')}`;
                    }
                    
                    if (imageDataUrl) {
                        setImageReview(imageDataUrl);
                        // Extract base64 part for saving
                        if (imageDataUrl.includes(',')) {
                            setImage(imageDataUrl.split(',')[1]);
                        } else {
                            setImage(imageDataUrl);
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Error loading product data:', error);
            toast.error('Không thể tải thông tin sản phẩm');
        }
    };

    const loadClassifications = async (catId) => {
        try {
            // Find category to get classifications
            const category = categories.find(c => c.id === parseInt(catId) || c.code === catId);
            if (category && category.classifications) {
                setClassifications(category.classifications || []);
            } else {
                setClassifications([]);
            }
        } catch (error) {
            console.error('Error loading classifications:', error);
            setClassifications([]);
        }
    };

    useEffect(() => {
        // Load classifications when category changes
        if (categoryId && categories.length > 0) {
            loadClassifications(categoryId);
        } else {
            setClassifications([]);
            setClassificationId('');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [categoryId, categories]);

    const resetForm = () => {
        setProductCode('');
        setProductName('');
        setBrand('');
        setOrigin('');
        setCategoryId('');
        setClassificationId('');
        setStatus('S1');
        setOriginalPrice('');
        setSellingPrice('');
        setMinWeight('');
        setWeightUnit('kg');
        setDescription('');
        setImage('');
        setImageReview('');
    };

    const handleOnChangeImage = async (event) => {
        let data = event.target.files;
        let file = data[0];
        
        if (!file) return;
        
        // Validate file type
        const validTypes = ['image/png', 'image/jpg', 'image/jpeg'];
        if (!validTypes.includes(file.type)) {
            toast.error('Chỉ chấp nhận file ảnh định dạng *.png, *.jpg, *.jpeg');
            return;
        }
        
        // Validate file size (5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Kích thước file không được quá 5MB');
            return;
        }
        
        let dataUrl = await CommonUtils.getBase64(file);
        // Extract base64 part from data URL
        let base64String = dataUrl;
        if (dataUrl.includes(',')) {
            base64String = dataUrl.split(',')[1];
        }
        let objectUrl = URL.createObjectURL(file);
        setImage(base64String);
        setImageReview(objectUrl);
    };

    const handleDeleteImage = () => {
        setImage('');
        setImageReview('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSaveProduct = async () => {
        // Validation
        if (!productCode.trim() && !isEditMode) {
            toast.error('Vui lòng nhập mã sản phẩm');
            return;
        }
        if (!productName.trim()) {
            toast.error('Vui lòng nhập tên sản phẩm');
            return;
        }
        if (!brand.trim()) {
            toast.error('Vui lòng nhập thương hiệu');
            return;
        }
        if (!categoryId) {
            toast.error('Vui lòng chọn danh mục');
            return;
        }
        // classificationId is optional, no validation needed
        if (!originalPrice || parseFloat(originalPrice) <= 0) {
            toast.error('Vui lòng nhập giá gốc hợp lệ');
            return;
        }
        if (!sellingPrice || parseFloat(sellingPrice) <= 0) {
            toast.error('Vui lòng nhập giá bán hợp lệ');
            return;
        }
        if (!minWeight || parseFloat(minWeight) <= 0) {
            toast.error('Vui lòng nhập trọng lượng tối thiểu hợp lệ');
            return;
        }

        try {
            // Find category to get categoryId for API
            const selectedCategory = categories.find(c => c.id === parseInt(categoryId) || c.code === categoryId);
            const categoryIdForAPI = selectedCategory ? selectedCategory.id : categoryId;

            if (isEditMode && product) {
                // Update existing product
                let res = await UpdateProductService({
                    id: product.id,
                    name: productName,
                    description: description || '',
                    categoryId: categoryIdForAPI,
                    classificationId: classificationId || null,
                    brand: brand,
                    origin: origin,
                    originalPrice: parseFloat(originalPrice),
                    discountPrice: parseFloat(sellingPrice),
                    image: image,
                    weight: minWeight ? `${minWeight} ${weightUnit}` : '',
                    statusId: status
                });

                if (res && res.errCode === 0) {
                    toast.success("Cập nhật sản phẩm thành công");
                    handleClose();
                    if (onSuccess) {
                        onSuccess();
                    }
                } else {
                    toast.error(res?.errMessage || "Cập nhật sản phẩm thất bại");
                }
            } else {
                // Create new product
                let res = await CreateNewProduct({
                    name: productName,
                    description: description || '',
                    categoryId: categoryIdForAPI,
                    classificationId: classificationId || null,
                    brand: brand,
                    origin: origin,
                    originalPrice: parseFloat(originalPrice),
                    discountPrice: parseFloat(sellingPrice),
                    image: image,
                    weight: minWeight ? `${minWeight} ${weightUnit}` : '',
                    statusId: status
                });

                if (res && res.errCode === 0) {
                    toast.success("Thêm sản phẩm thành công");
                    resetForm();
                    handleClose();
                    if (onSuccess) {
                        onSuccess();
                    }
                } else {
                    toast.error(res?.errMessage || "Thêm sản phẩm thất bại");
                }
            }
        } catch (error) {
            console.error(`Error ${isEditMode ? 'updating' : 'creating'} product:`, error);
            toast.error(`${isEditMode ? 'Cập nhật' : 'Thêm'} sản phẩm thất bại`);
        }
    };

    const handleClose = () => {
        document.body.classList.remove('modal-open');
        if (onClose) {
            onClose();
        }
    };


    if (!isOpen) return null;

    return (
        <>
            {/* Modal Overlay */}
            <div className="add-product-modal-overlay" onClick={handleClose}></div>
            
            {/* Modal */}
            <div className="add-product-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{isEditMode ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm'}</h2>
                    <button className="close-btn" onClick={handleClose}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                <div className="modal-body">
                    {/* Image Upload Section */}
                    <div className="image-upload-section">
                        <div className="image-preview">
                            {imageReview ? (
                                <img src={imageReview} alt="Product preview" />
                            ) : (
                                <div className="image-placeholder">
                                    <i className="fas fa-image"></i>
                                </div>
                            )}
                        </div>
                        <div className="image-right-section">
                            <div className="image-actions">
                                <button 
                                    className="btn-upload"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <i className="fas fa-upload"></i>
                                    Tải ảnh mới
                                </button>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/png,image/jpg,image/jpeg"
                                    onChange={handleOnChangeImage}
                                    style={{ display: 'none' }}
                                />
                                {imageReview && (
                                    <button className="btn-delete-image" onClick={handleDeleteImage}>
                                        <i className="fas fa-trash"></i>
                                    </button>
                                )}
                            </div>
                            <div className="image-info">
                                Tải lên hình ảnh với định dạng *.png, *.jpg, *.jpeg. Kích thước không quá 5Mb (600x600px)
                            </div>
                        </div>
                    </div>

                    {/* Thông tin sản phẩm */}
                    <div className="form-section">
                        <h3 className="section-title">Thông tin sản phẩm</h3>
                        <div className="form-row">
                            <div className="form-group">
                                <label>
                                    Mã sản phẩm <span className="required">*</span>
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Vui lòng nhập"
                                    value={productCode}
                                    onChange={(e) => setProductCode(e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label>
                                    Tên sản phẩm <span className="required">*</span>
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Vui lòng nhập"
                                    value={productName}
                                    onChange={(e) => setProductName(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>
                                    Thương hiệu <span className="required">*</span>
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Vui lòng nhập"
                                    value={brand}
                                    onChange={(e) => setBrand(e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label>
                                    Xuất xứ
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Vui lòng nhập"
                                    value={origin}
                                    onChange={(e) => setOrigin(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>
                                    Danh mục <span className="required">*</span>
                                </label>
                                <select
                                    className="form-control"
                                    value={categoryId}
                                    onChange={(e) => setCategoryId(e.target.value)}
                                >
                                    <option value="">Vui lòng chọn</option>
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>
                                    Phân loại
                                </label>
                                <select
                                    className="form-control"
                                    value={classificationId}
                                    onChange={(e) => setClassificationId(e.target.value)}
                                    disabled={!categoryId || classifications.length === 0}
                                >
                                    <option value="">Vui lòng chọn</option>
                                    {classifications.map((classification) => (
                                        <option key={classification.id} value={classification.id}>
                                            {classification.name}
                                        </option>
                                    ))}
                                </select>
                                {!categoryId && (
                                    <small className="form-text text-muted">Vui lòng chọn danh mục trước</small>
                                )}
                                {categoryId && classifications.length === 0 && (
                                    <small className="form-text text-muted">Danh mục này chưa có phân loại</small>
                                )}
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>
                                    Trạng thái <span className="required">*</span>
                                </label>
                                <select
                                    className="form-control"
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                >
                                    {statusOptions.map((option) => (
                                        <option key={option.code} value={option.code}>
                                            {option.value}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Giá và trọng lượng */}
                    <div className="form-section">
                        <h3 className="section-title">Giá và trọng lượng</h3>
                        <div className="form-row">
                            <div className="form-group">
                                <label>
                                    Giá gốc <span className="required">*</span>
                                </label>
                                <input
                                    type="number"
                                    className="form-control"
                                    placeholder="Vui lòng nhập"
                                    value={originalPrice}
                                    onChange={(e) => setOriginalPrice(e.target.value)}
                                    min="0"
                                    step="1000"
                                />
                            </div>
                            <div className="form-group">
                                <label>
                                    Giá bán <span className="required">*</span>
                                </label>
                                <input
                                    type="number"
                                    className="form-control"
                                    placeholder="Vui lòng nhập"
                                    value={sellingPrice}
                                    onChange={(e) => setSellingPrice(e.target.value)}
                                    min="0"
                                    step="1000"
                                />
                            </div>
                            <div className="form-group">
                                <label>
                                    Trọng lượng tối thiểu <span className="required">*</span>
                                </label>
                                <div className="input-with-unit">
                                    <input
                                        type="number"
                                        className="form-control"
                                        placeholder="Vui lòng nhập"
                                        value={minWeight}
                                        onChange={(e) => setMinWeight(e.target.value)}
                                        min="0"
                                        step="0.1"
                                    />
                                    <select 
                                        className="unit-select"
                                        value={weightUnit}
                                        onChange={(e) => setWeightUnit(e.target.value)}
                                    >
                                        <option value="g">g</option>
                                        <option value="kg">kg</option>
                                        <option value="gói">gói</option>
                                        <option value="chai">chai</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Mô tả sản phẩm */}
                    <div className="form-section">
                        <h3 className="section-title">Mô tả sản phẩm</h3>
                        <div className="form-group">
                            <textarea
                                className="form-control"
                                rows="4"
                                placeholder="Nhập mô tả sản phẩm"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="btn-confirm" onClick={handleSaveProduct}>
                        <i className="fas fa-check"></i>
                        {isEditMode ? 'Xác nhận cập nhật' : 'Xác nhận thêm'}
                    </button>
                </div>
            </div>
        </>
    );
};

export default AddProductModal;

