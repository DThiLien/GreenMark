import React from 'react';
import { useEffect, useState, useRef } from 'react';
import { createCategoryService, getDetailCategoryById, UpdateCategoryService } from '../../../services/userService';
import { toast } from 'react-toastify';
import CommonUtils from '../../../utils/CommonUtils';
import './AddCategory.scss';

const AddCategoryModal = ({ isOpen, onClose, onSuccess, editId = null }) => {
    const fileInputRef = useRef(null);
    
    const [isActionADD, setisActionADD] = useState(true);
    const [image, setImage] = useState('');
    const [imageReview, setImageReview] = useState('');
    const [categoryName, setCategoryName] = useState('');
    const [classifications, setClassifications] = useState([{ name: '', code: '' }]);

    useEffect(() => {
        if (isOpen) {
            // Add modal-open class to body when modal opens
            document.body.classList.add('modal-open');
            
            if (editId) {
                setisActionADD(false);
                let fetchDetailCategory = async () => {
                    let category = await getDetailCategoryById(editId);
                    if (category && category.errCode === 0) {
                        setCategoryName(category.data.name);
                        if (category.data.image) {
                            // Store the base64 string (backend returns pure base64)
                            let base64Image = category.data.image;
                            // Remove data URL prefix if present
                            if (base64Image.includes(',')) {
                                base64Image = base64Image.split(',')[1];
                            }
                            setImage(base64Image);
                            // Create data URL for preview
                            setImageReview(`data:image/jpeg;base64,${base64Image}`);
                        }
                        // Load classifications from category data
                        if (category.data.classifications && Array.isArray(category.data.classifications)) {
                            setClassifications(category.data.classifications.map(c => ({
                                name: c.name || c.value || '',
                                code: c.code || ''
                            })));
                        } else {
                            setClassifications([{ name: '', code: '' }]);
                        }
                    }
                };
                fetchDetailCategory();
            } else {
                // Reset form for new category
                setisActionADD(true);
                setCategoryName('');
                setImage('');
                setImageReview('');
                setClassifications([{ name: '', code: '' }]);
            }
        } else {
            // Remove modal-open class when modal closes
            document.body.classList.remove('modal-open');
        }
        
        // Cleanup
        return () => {
            document.body.classList.remove('modal-open');
        };
    }, [isOpen, editId]);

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
        // Extract base64 part from data URL (remove "data:image/xxx;base64," prefix)
        let base64String = dataUrl;
        if (dataUrl.includes(',')) {
            base64String = dataUrl.split(',')[1];
        }
        let objectUrl = URL.createObjectURL(file);
        setImage(base64String); // Store only base64 string without prefix
        setImageReview(objectUrl);
    };

    const handleDeleteImage = () => {
        setImage('');
        setImageReview('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleAddClassification = () => {
        setClassifications([...classifications, { name: '', code: '' }]);
    };

    const handleRemoveClassification = (index) => {
        if (classifications.length > 1) {
            const newClassifications = classifications.filter((_, i) => i !== index);
            setClassifications(newClassifications);
        }
    };

    const handleClassificationChange = (index, field, value) => {
        const newClassifications = [...classifications];
        newClassifications[index][field] = value;
        // Auto-generate code from name if code is empty
        if (field === 'name' && !newClassifications[index].code) {
            newClassifications[index].code = value.toLowerCase().replace(/\s+/g, '-');
        }
        setClassifications(newClassifications);
    };

    const handleSaveCategory = async () => {
        // Validation
        if (!categoryName.trim()) {
            toast.error('Vui lòng nhập tên danh mục');
            return;
        }

        // Image is optional (backend may not support it yet)
        // if (!image) {
        //     toast.error('Vui lòng tải lên hình ảnh danh mục');
        //     return;
        // }

        // Validate classifications
        for (let i = 0; i < classifications.length; i++) {
            if (!classifications[i].name.trim()) {
                toast.error(`Vui lòng nhập tên phân loại ${i + 1}`);
                return;
            }
        }

        if (isActionADD) {
            // Create category
            let categoryCode = categoryName.toLowerCase().replace(/\s+/g, '-');
            // Prepare classifications array (only with name and code)
            let classificationsData = classifications
                .filter(c => c.name.trim())
                .map(c => ({
                    name: c.name.trim(),
                    code: c.code || c.name.toLowerCase().replace(/\s+/g, '-')
                }));
            
            console.log('Sending category data:', {
                name: categoryName,
                code: categoryCode,
                hasImage: !!image,
                classifications: classificationsData,
                classificationsCount: classificationsData.length
            });
            
            let res = await createCategoryService({
                name: categoryName,
                code: categoryCode,
                image: image,
                classifications: classificationsData
            });

            console.log('Category creation response:', res);

            if (res && res.errCode === 0) {
                toast.success("Thêm danh mục thành công");
                // Reset form
                setCategoryName('');
                setImage('');
                setImageReview('');
                setClassifications([{ name: '', code: '' }]);
                handleClose();
                // Call onSuccess to refresh the list
                if (onSuccess) {
                    console.log('Calling onSuccess to refresh category list')
                    onSuccess();
                }
            } else if (res && res.errCode === 2) {
                toast.error(res.errMessage);
            } else {
                const errorMsg = res?.errMessage || 'Thêm danh mục thất bại';
                toast.error(errorMsg);
                console.error('Category creation failed:', res);
            }
        } else {
            // Update category
            let categoryCode = categoryName.toLowerCase().replace(/\s+/g, '-');
            // Prepare classifications array (only with name and code)
            let classificationsData = classifications
                .filter(c => c.name.trim())
                .map(c => ({
                    name: c.name.trim(),
                    code: c.code || c.name.toLowerCase().replace(/\s+/g, '-')
                }));
            
            let res = await UpdateCategoryService({
                name: categoryName,
                code: categoryCode,
                id: editId,
                image: image,
                classifications: classificationsData
            });

            if (res && res.errCode === 0) {
                toast.success("Cập nhật danh mục thành công");
                handleClose();
                if (onSuccess) {
                    onSuccess();
                }
            } else if (res && res.errCode === 2) {
                toast.error(res.errMessage);
            } else {
                toast.error("Cập nhật danh mục thất bại");
            }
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
            <div className="add-category-modal-overlay" onClick={handleClose}></div>
            
            {/* Modal */}
            <div className="add-category-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{isActionADD ? 'Thêm danh mục' : 'Cập nhật danh mục'}</h2>
                    <button className="close-btn" onClick={handleClose}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                <div className="modal-body">
                    {/* Image Upload Section */}
                    <div className="image-upload-section">
                        <div className="image-preview">
                            {imageReview ? (
                                <img src={imageReview} alt="Category preview" />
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

                    {/* Category Name */}
                    <div className="form-group">
                        <label>
                            Tên danh mục <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Vui lòng nhập"
                            value={categoryName}
                            onChange={(e) => setCategoryName(e.target.value)}
                        />
                    </div>

                    {/* Classifications Section */}
                    <div className="classifications-section">
                        <label className="section-label">
                            Phân loại <span className="required">*</span>
                        </label>
                        
                        {classifications.map((classification, index) => (
                            <div key={index} className="classification-item">
                                <div className="form-group">
                                    <label>
                                        Tên phân loại <span className="required">*</span>
                                    </label>
                                    <div className="classification-input-group">
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Vui lòng nhập"
                                            value={classification.name}
                                            onChange={(e) => handleClassificationChange(index, 'name', e.target.value)}
                                        />
                                        {classifications.length > 1 && (
                                            <button
                                                className="btn-remove-classification"
                                                onClick={() => handleRemoveClassification(index)}
                                            >
                                                <i className="fas fa-times"></i>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}

                        <button className="btn-add-classification" onClick={handleAddClassification}>
                            <i className="fas fa-plus"></i>
                            Thêm phân loại
                        </button>
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="btn-confirm" onClick={handleSaveCategory}>
                        <i className="fas fa-check"></i>
                        {isActionADD ? 'Xác nhận thêm' : 'Xác nhận cập nhật'}
                    </button>
                </div>
            </div>
        </>
    );
};

export default AddCategoryModal;

