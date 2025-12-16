import React from 'react';
import { useEffect, useState } from 'react';
import { DeleteCategoryService, getListCategoryService } from '../../../services/userService';
import { toast } from 'react-toastify';
import { PAGINATION } from '../../../utils/constant';
import { Link } from "react-router-dom";
import AddCategoryModal from './AddCategoryModal';
import './ManageCategory.scss';

const ManageCategory = () => {
    const [dataCategory, setdataCategory] = useState([])
    const [count, setCount] = useState('')
    const [numberPage, setnumberPage] = useState(0)
    const [keyword, setkeyword] = useState('')
    const [expandedCategories, setExpandedCategories] = useState({})
    const [isAddModalOpen, setIsAddModalOpen] = useState(false)
    const [editCategoryId, setEditCategoryId] = useState(null)

    useEffect(() => {
        fetchData(keyword);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [keyword])

    useEffect(() => {
        fetchData(keyword);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [numberPage, keyword])

    let fetchData = async (searchKeyword = keyword) => {
        try {
            console.log('Fetching categories with params:', {
                limit: PAGINATION.pagerow,
                offset: numberPage * PAGINATION.pagerow,
                keyword: searchKeyword
            })
            let arrData = await getListCategoryService({
                limit: PAGINATION.pagerow,
                offset: numberPage * PAGINATION.pagerow,
                keyword: searchKeyword
            })
            console.log('Categories API response:', arrData)

            if (arrData && arrData.errCode === 0) {
                console.log('Categories data:', arrData.data)
                console.log('Categories count:', arrData.count)
                setdataCategory(arrData.data || [])
                setCount(Math.ceil((arrData.count || 0) / PAGINATION.pagerow))

                // Get classifications directly from category data
                arrData.data.forEach((category) => {
                    // Get classifications from category.classifications (stored in Categories table)
                    let classifications = []
                    if (category.classifications) {
                        // Check if it's already an array
                        if (Array.isArray(category.classifications)) {
                            classifications = category.classifications.map(c => ({
                                code: c.code || '',
                                value: c.name || c.value || '',
                                name: c.name || c.value || ''
                            }))
                        }
                        // If it's a string, try to parse as JSON
                        else if (typeof category.classifications === 'string') {
                            try {
                                const parsed = JSON.parse(category.classifications)
                                if (Array.isArray(parsed)) {
                                    classifications = parsed.map(c => ({
                                        code: c.code || '',
                                        value: c.name || c.value || '',
                                        name: c.name || c.value || ''
                                    }))
                                }
                            } catch (e) {
                                console.log('Error parsing classifications JSON for category:', category.name, e)
                            }
                        }
                    }
                })
            } else {
                console.error('Error fetching categories:', arrData)
                if (arrData && arrData.errMessage) {
                    toast.error('Lỗi khi tải danh sách danh mục: ' + arrData.errMessage)
                }
                setdataCategory([])
                setCount(0)
            }
        } catch (error) {
            console.error('Error in fetchData:', error)
            toast.error('Lỗi khi tải danh sách danh mục')
            setdataCategory([])
            setCount(0)
        }
    }

    let handleDeleteCategory = async (event, id) => {
        event.preventDefault();
        if (window.confirm('Bạn có chắc chắn muốn xóa danh mục này?')) {
            let res = await DeleteCategoryService(id)
            if (res && res.errCode === 0) {
                toast.success("Xóa danh mục thành công")
                setnumberPage(0)
                await fetchData()
            } else {
                toast.error("Xóa danh mục thất bại")
            }
        }
    }

    let handleToggleExpand = (categoryId) => {
        setExpandedCategories(prev => ({
            ...prev,
            [categoryId]: !prev[categoryId]
        }))
    }

    let handleSearch = () => {
        setnumberPage(0)
        fetchData(keyword)
    }

    // Get category image or icon
    const getCategoryImage = (category) => {
        if (category && category.image) {
            try {
                // Check if image is already a data URL or needs base64 prefix
                if (typeof category.image === 'string') {
                    let base64String = category.image.trim()

                    // If already a proper data URL, return as is
                    if (base64String.startsWith('data:image/')) {
                        return base64String
                    }

                    // If it has malformed prefix like "dataimage/pngbase64", extract the base64 part
                    if (base64String.includes('base64')) {
                        const base64Match = base64String.match(/base64[,]?(.+)$/i)
                        if (base64Match && base64Match[1]) {
                            base64String = base64Match[1].trim()
                        }
                    }

                    // Remove any non-base64 characters (keep only A-Z, a-z, 0-9, +, /, =)
                    base64String = base64String.replace(/[^A-Za-z0-9+/=]/g, '')

                    // Base64 strings need to be padded to be a multiple of 4
                    // Add padding if needed
                    while (base64String.length % 4 !== 0) {
                        base64String += '='
                    }

                    // Check if base64 string is valid and not empty
                    if (base64String.length > 0) {
                        // Try to detect image type from base64 header
                        let imageType = 'image/jpeg' // default
                        try {
                            // Try to decode a small portion to validate
                            atob(base64String.substring(0, Math.min(100, base64String.length)))

                            // Detect image type from base64 signature
                            if (base64String.startsWith('iVBORw0KGgo')) {
                                imageType = 'image/png'
                            } else if (base64String.startsWith('/9j/') || base64String.startsWith('/9j/4AAQ')) {
                                imageType = 'image/jpeg'
                            } else {
                                // Try to decode first bytes to detect
                                try {
                                    const decoded = atob(base64String.substring(0, 20))
                                    if (decoded.charCodeAt(0) === 137 && decoded.charCodeAt(1) === 80) {
                                        imageType = 'image/png'
                                    } else if (decoded.charCodeAt(0) === 255 && decoded.charCodeAt(1) === 216) {
                                        imageType = 'image/jpeg'
                                    }
                                } catch (e) {
                                    // Default to jpeg if can't detect
                                }
                            }
                        } catch (e) {
                            // If can't decode, try png if starts with iVBORw0KGgo
                            if (base64String.startsWith('iVBORw0KGgo')) {
                                imageType = 'image/png'
                            }
                            // Otherwise keep default jpeg
                        }

                        const dataUrl = `data:${imageType};base64,${base64String}`
                        return dataUrl
                    }
                }
            } catch (e) {
                console.error('Error processing category image:', e, 'Category:', category.name)
            }
        }
        return null
    }

    // Get category initials for placeholder
    const getCategoryInitials = (categoryName) => {
        if (!categoryName) return ''
        const words = categoryName.trim().split(/\s+/)
        if (words.length >= 2) {
            return (words[0][0] + words[1][0]).toUpperCase()
        }
        return categoryName.substring(0, 2).toUpperCase()
    }



    return (
        <div className="category-management-page">
            {/* Tabs */}
            <div className="category-tabs">
                <Link to="/admin/list-product" className="tab">
                    Quản lí sản phẩm
                </Link>
                <div className="tab active">Quản lí danh mục</div>
            </div>

            {/* Filter Bar */}
            <div className="filter-bar">
                <div className="search-box">
                    <i className="fas fa-search search-icon"></i>
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Tìm kiếm tên danh mục"
                        value={keyword}
                        onChange={(e) => setkeyword(e.target.value)}
                        onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                                handleSearch()
                            }
                        }}
                    />
                </div>

                <div className="action-buttons">
                    <button className="btn-import" onClick={() => toast.info('Chức năng Import đang được phát triển')}>
                        <i className="fas fa-file-excel"></i>
                        Import
                    </button>
                    <button
                        className="btn-add-category"
                        onClick={() => {
                            setEditCategoryId(null);
                            setIsAddModalOpen(true);
                        }}
                    >
                        <i className="fas fa-plus"></i>
                        Thêm danh mục
                    </button>
                </div>
            </div>

            {/* Category List */}
            <div className="category-list">
                {dataCategory && dataCategory.length > 0 ? (
                    dataCategory.map((item, index) => {
                        const isExpanded = expandedCategories[item.id]
                        
                        // Get classifications from item
                        let classifications = []
                        if (item.classifications) {
                            if (Array.isArray(item.classifications)) {
                                classifications = item.classifications.map(c => ({
                                    code: c.code || '',
                                    value: c.name || c.value || '',
                                    name: c.name || c.value || ''
                                }))
                            } else if (typeof item.classifications === 'string') {
                                try {
                                    const parsed = JSON.parse(item.classifications)
                                    if (Array.isArray(parsed)) {
                                        classifications = parsed.map(c => ({
                                            code: c.code || '',
                                            value: c.name || c.value || '',
                                            name: c.name || c.value || ''
                                        }))
                                    }
                                } catch (e) {
                                    console.log('Error parsing classifications JSON:', e)
                                }
                            }
                        }
                        
                        const classificationCount = classifications.length

                        return (
                            <div key={index} className="category-item">
                                <div className="category-header">
                                    <div className="category-left">
                                        <button
                                            className="expand-btn"
                                            onClick={() => handleToggleExpand(item.id)}
                                        >
                                            <i className={`fas fa-chevron-${isExpanded ? 'down' : 'right'}`}></i>
                                        </button>
                                        <div className="category-icon">
                                            {(() => {
                                                const imageUrl = getCategoryImage(item);
                                                return imageUrl ? (
                                                    <img
                                                        src={imageUrl}
                                                        alt={item.name}
                                                        onError={(e) => {
                                                            // Hide image and show placeholder on error
                                                            e.target.style.display = 'none';
                                                            const placeholder = e.target.parentElement.querySelector('.category-icon-placeholder');
                                                            if (placeholder) {
                                                                placeholder.style.display = 'flex';
                                                            }
                                                        }}
                                                    />
                                                ) : null;
                                            })()}
                                            <div
                                                className="category-icon-placeholder"
                                                style={{ display: getCategoryImage(item) ? 'none' : 'flex' }}
                                            >
                                                {getCategoryInitials(item.name)}
                                            </div>
                                        </div>
                                        <div className="category-info">
                                            <div className="category-name">{item.name}</div>
                                            <div className="classifications-preview">
                                                {classificationCount > 0 ? (
                                                    <div className="classifications-list-inline">
                                                        {classifications.slice(0, 3).map((brand, brandIndex) => (
                                                            <span key={brandIndex} className="classification-badge">
                                                                {brand.value || brand.name}
                                                            </span>
                                                        ))}
                                                        {classificationCount > 3 && (
                                                            <span className="classification-more">
                                                                +{classificationCount - 3} khác
                                                            </span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="no-classifications-text">Chưa có phân loại</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="category-actions">
                                        <button
                                            className="btn-edit"
                                            onClick={() => {
                                                setEditCategoryId(item.id);
                                                setIsAddModalOpen(true);
                                            }}
                                        >
                                            <i className="fas fa-pencil-alt"></i>
                                            Chỉnh sửa
                                        </button>
                                        <button
                                            className="btn-delete"
                                            onClick={(e) => handleDeleteCategory(e, item.id)}
                                        >
                                            <i className="fas fa-trash"></i>
                                        </button>
                                    </div>
                                </div>

                                {isExpanded && classificationCount > 0 && (
                                    <div className="classifications-section">
                                        <div className="classifications-label">TẤT CẢ PHÂN LOẠI</div>
                                        <div className="classifications-list">
                                            {classifications.map((brand, brandIndex) => (
                                                <div key={brandIndex} className="classification-item">
                                                    {brand.value || brand.name}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    })
                ) : (
                    <div className="no-categories">Không có danh mục nào</div>
                )}
            </div>

            {/* Pagination */}
            {count > 1 && (
                <div className="pagination">
                    <button
                        className="page-btn"
                        disabled={numberPage === 0}
                        onClick={() => {
                            setnumberPage(prev => Math.max(0, prev - 1))
                        }}
                    >
                        <i className="fas fa-chevron-left"></i>
                        Quay lại
                    </button>
                    <span className="page-info">
                        Trang {numberPage + 1} / {count}
                    </span>
                    <button
                        className="page-btn"
                        disabled={numberPage >= count - 1}
                        onClick={() => {
                            setnumberPage(prev => Math.min(count - 1, prev + 1))
                        }}
                    >
                        Tiếp
                        <i className="fas fa-chevron-right"></i>
                    </button>
                </div>
            )}

            {/* Add/Edit Category Modal */}
            <AddCategoryModal
                isOpen={isAddModalOpen}
                onClose={() => {
                    setIsAddModalOpen(false);
                    setEditCategoryId(null);
                }}
                onSuccess={() => {
                    // Reset to page 0 and refresh data
                    setnumberPage(0);
                    fetchData(keyword);
                }}
                editId={editCategoryId}
            />
        </div>
    )
}

export default ManageCategory;
