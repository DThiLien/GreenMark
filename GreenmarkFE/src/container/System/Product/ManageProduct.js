import React from 'react';
import { useEffect, useState } from 'react';
import { getAllProductAdmin, getAllCodeService } from '../../../services/userService';
import moment from 'moment';
import { toast } from 'react-toastify';
import { PAGINATION } from '../../../utils/constant';
import { Link } from "react-router-dom";
import AddProductModal from './AddProductModal';
import ProductDetailModal from './ProductDetailModal';
import './ManageProduct.scss';

const ManageProduct = () => {
    const [dataProduct, setdataProduct] = useState([])
    const [totalCount, setTotalCount] = useState(0)
    const [keyword, setkeyword] = useState('')
    const [categoryId, setCategoryId] = useState('ALL')
    const [classificationId, setClassificationId] = useState('ALL')
    const [statusId, setStatusId] = useState('ALL')
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    
    const [categories, setCategories] = useState([])
    const [classifications, setClassifications] = useState([])
    const [statusOptions] = useState([
        { code: 'ALL', value: 'Tất cả' },
        { code: 'S1', value: 'Đang hoạt động' },
        { code: 'S2', value: 'Ẩn hiển thị' }
    ])
    const [isAddModalOpen, setIsAddModalOpen] = useState(false)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
    const [selectedProduct, setSelectedProduct] = useState(null)

    useEffect(() => {
        let fetchData = async () => {
            await loadCategories()
            await loadProduct()
        }
        fetchData()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        loadProduct(keyword, true)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [categoryId, classificationId, statusId])

    let loadCategories = async () => {
        let res = await getAllCodeService('CATEGORY')
        if (res && res.errCode === 0) {
            setCategories(res.data)
        }
    }


    let loadProduct = async (searchKeyword = keyword, reset = true) => {
        try {
            const currentOffset = reset ? 0 : dataProduct.length;
            
            const params = {
                categoryId: categoryId || 'ALL',
                classificationId: classificationId || 'ALL',
                statusId: statusId || 'ALL',
                keyword: searchKeyword || '',
                limit: PAGINATION.pagerow,
                offset: currentOffset
            }
            console.log('Loading products with params:', JSON.stringify(params, null, 2))
            
            let arrData = await getAllProductAdmin({
                sortName: '',
                sortPrice: '',
                categoryId: params.categoryId,
                classificationId: params.classificationId,
                statusId: params.statusId,
                limit: params.limit,
                offset: params.offset,
                keyword: params.keyword
            })
            
            console.log('Product API response:', arrData)
            
            if (arrData && arrData.errCode === 0) {
                let filteredData = arrData.data || []
                console.log('Filtered data before status filter:', filteredData.length, filteredData)
                
                // Filter by status if not ALL
                if (statusId !== 'ALL') {
                    filteredData = filteredData.filter(item => item.statusData?.code === statusId)
                }
                
                console.log('Filtered data after status filter:', filteredData.length)
                
                // Extract unique classifications from products for filter dropdown
                const uniqueClassifications = {}
                filteredData.forEach(item => {
                    if (item.classificationData && item.classificationData.code) {
                        uniqueClassifications[item.classificationData.code] = {
                            code: item.classificationData.code,
                            value: item.classificationData.name || item.classificationData.code
                        }
                    }
                })
                setClassifications(Object.values(uniqueClassifications))
                
                if (reset) {
                    setdataProduct(filteredData)
                } else {
                    setdataProduct(prev => [...prev, ...filteredData])
                }
                setTotalCount(arrData.count || 0)
            } else {
                console.error('Error loading products:', arrData?.errMessage)
                toast.error(arrData?.errMessage || 'Không thể tải danh sách sản phẩm')
                if (reset) {
                    setdataProduct([])
                }
                setTotalCount(0)
            }
        } catch (error) {
            console.error('Error in loadProduct:', error)
            toast.error('Lỗi khi tải danh sách sản phẩm')
            if (reset) {
                setdataProduct([])
            }
            setTotalCount(0)
        }
    }

    // Functions for ban/active product - kept for future use
    // let handleBanProduct = async (id) => {
    //     let data = await handleBanProductService({ id: id })
    //     if (data && data.errCode === 0) {
    //         toast.success("Ẩn sản phẩm thành công!")
    //         setnumberPage(0)
    //         await loadProduct()
    //     } else {
    //         toast.error("Ẩn sản phẩm thất bại!")
    //     }
    // }

    // let handleActiveProduct = async (id) => {
    //     let data = await handleActiveProductService({ id: id })
    //     if (data && data.errCode === 0) {
    //         toast.success("Hiện sản phẩm thành công!")
    //         setnumberPage(0)
    //         await loadProduct()
    //     } else {
    //         toast.error("Hiện sản phẩm thất bại!")
    //     }
    // }

    let handleLoadMore = async () => {
        if (isLoadingMore || dataProduct.length >= totalCount) return;
        
        setIsLoadingMore(true);
        try {
            await loadProduct(keyword, false);
        } catch (error) {
            console.error('Error loading more products:', error);
        } finally {
            setIsLoadingMore(false);
        }
    }

    let handleSearch = () => {
        loadProduct(keyword, true)
    }

    let handleOnChangeCategory = (e) => {
        setCategoryId(e.target.value)
        // Will be reset in useEffect
    }

    let handleOnChangeClassification = (e) => {
        setClassificationId(e.target.value)
        // Will be reset in useEffect
    }

    let handleOnChangeStatus = (e) => {
        setStatusId(e.target.value)
        // Will be reset in useEffect
    }


    // Format price
    const formatter = (value) => {
        if (!value) return '0 ₫';
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(value);
    }

    // Get product image - now directly from product.image
    const getProductImage = (product) => {
        if (product.image) {
            // Image is already converted to base64 string in service
            if (typeof product.image === 'string') {
                // Check if it's already a data URL
                if (product.image.startsWith('data:')) {
                    return product.image
                }
                // Otherwise, it's base64 string, add data URL prefix
                return `data:image/jpeg;base64,${product.image}`
            }
        }
        return null
    }

    // Get product price - now directly from product.discountPrice
    const getProductPrice = (product) => {
        return product.discountPrice || product.price || 0
    }

    // Get old price - now directly from product.originalPrice
    const getOldPrice = (product) => {
        return product.originalPrice || 0
    }

    return (
        <div className="product-management-page">
            {/* Tabs */}
            <div className="product-tabs">
                <div className="tab active">Quản lí sản phẩm</div>
                <Link to="/admin/list-category" className="tab">Quản lí danh mục</Link>
            </div>

            {/* Filter Bar */}
            <div className="filter-bar">
                <div className="search-box">
                    <i className="fas fa-search search-icon"></i>
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Tìm kiếm tên/ Mã sản phẩm"
                        value={keyword}
                        onChange={(e) => setkeyword(e.target.value)}
                        onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                                handleSearch()
                            }
                        }}
                    />
                </div>

                <select
                    className="filter-dropdown"
                    value={categoryId}
                    onChange={handleOnChangeCategory}
                >
                    <option value="ALL">Danh mục</option>
                    {categories.map((item, index) => (
                        <option key={index} value={item.code}>{item.value}</option>
                    ))}
                </select>

                <select
                    className="filter-dropdown"
                    value={classificationId}
                    onChange={handleOnChangeClassification}
                >
                    <option value="ALL">Phân loại</option>
                    {classifications.map((item, index) => (
                        <option key={index} value={item.code}>{item.value}</option>
                    ))}
                </select>

                <select
                    className="filter-dropdown"
                    value={statusId}
                    onChange={handleOnChangeStatus}
                >
                    {statusOptions.map((item, index) => (
                        <option key={index} value={item.code}>{item.value}</option>
                    ))}
                </select>

                <div className="action-buttons">
                    <button 
                        className="btn-add-product"
                        onClick={() => setIsAddModalOpen(true)}
                    >
                        <i className="fas fa-plus"></i>
                        Thêm sản phẩm
                    </button>
                </div>
            </div>

            {/* Product Grid */}
            <div className="product-grid">
                {dataProduct && dataProduct.length > 0 ? (
                    dataProduct.map((item, index) => {
                        const productImage = getProductImage(item)
                        const currentPrice = getProductPrice(item)
                        const oldPrice = getOldPrice(item)
                        const hasDiscount = oldPrice > currentPrice
                        
                        return (
                            <div key={index} className="product-card">
                                <div className="product-content">
                                    <div className="product-header-row">
                                        <div className="product-image">
                                            {productImage ? (
                                                <img src={productImage} alt={item.name} />
                                            ) : (
                                                <div className="no-image">No Image</div>
                                            )}
                                        </div>
                                        
                                        <div className="product-info">
                                            <div className="product-header">
                                                <div className="product-name-sku">
                                                    <div className="product-name">{item.name}</div>
                                                    <div className="product-sku">SKU: SKU{item.id}</div>
                                                </div>
                                                <div className="product-status-rating">
                                                    <span className={`status-badge ${item.statusData?.code === 'S1' ? 'active' : 'hidden'}`}>
                                                        {item.statusData?.value || 'N/A'}
                                                    </span>
                                                    <div className="product-rating">
                                                        <i className="fas fa-star"></i>
                                                        <span>4.8</span>
                                                        <span className="review-count">(45)</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="product-updated">
                                        Cập nhật: {moment(item.updatedAt).format('HH:mm, DD/M/YYYY')}
                                    </div>
                                    
                                    <div className="product-description">
                                        {item.description ? (
                                            item.description.length > 100 ? 
                                                item.description.substring(0, 100) + '...' : 
                                                item.description
                                        ) : 'Không có mô tả'}
                                    </div>
                                    
                                    <div className="product-price-category">
                                        <div className="product-price">
                                            <span className="current-price">{formatter(currentPrice)}</span>
                                            {hasDiscount && (
                                                <span className="old-price">{formatter(oldPrice)}</span>
                                            )}
                                        </div>
                                        <div className="product-category-tags">
                                            {item.categoryData?.name && (
                                                <span className="category-tag">{item.categoryData.name}</span>
                                            )}
                                            {item.classificationData?.name && (
                                                <span className="classification-tag">{item.classificationData.name}</span>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="product-actions">
                                        <button 
                                            className="btn-edit"
                                            onClick={() => {
                                                setSelectedProduct(item);
                                                setIsEditModalOpen(true);
                                            }}
                                        >
                                            <i className="fas fa-pencil-alt"></i>
                                            Chỉnh sửa
                                        </button>
                                        <button 
                                            className="btn-view" 
                                            onClick={() => {
                                                setSelectedProduct(item);
                                                setIsDetailModalOpen(true);
                                            }}
                                        >
                                            <i className="fas fa-eye"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )
                    })
                ) : (
                    <div className="no-products">Không có sản phẩm nào</div>
                )}
            </div>

            {/* Load More Button */}
            {totalCount > dataProduct.length && (
                <div className="load-more-container" style={{ textAlign: 'center', marginTop: '30px', marginBottom: '30px' }}>
                    <button 
                        className="btn-load-more"
                        onClick={handleLoadMore}
                        disabled={isLoadingMore}
                        style={{
                            padding: '12px 32px',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '16px',
                            fontWeight: '600',
                            cursor: isLoadingMore ? 'not-allowed' : 'pointer',
                            transition: 'all 0.3s ease',
                            backgroundColor: isLoadingMore ? '#ccc' : '#166534',
                            color: '#fff',
                            opacity: isLoadingMore ? 0.7 : 1
                        }}
                        onMouseEnter={(e) => {
                            if (!isLoadingMore) {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 4px 8px rgba(22, 101, 52, 0.3)';
                            }
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = 'none';
                        }}
                    >
                        {isLoadingMore ? 'Đang tải...' : 'Xem thêm'}
                    </button>
                </div>
            )}

            {/* Add Product Modal */}
            <AddProductModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSuccess={() => {
                    loadProduct();
                    setIsAddModalOpen(false);
                }}
            />

            {/* Edit Product Modal */}
            <AddProductModal
                isOpen={isEditModalOpen}
                product={selectedProduct}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedProduct(null);
                }}
                onSuccess={() => {
                    loadProduct();
                    setIsEditModalOpen(false);
                    setSelectedProduct(null);
                }}
            />

            {/* Product Detail Modal */}
            <ProductDetailModal
                isOpen={isDetailModalOpen}
                product={selectedProduct}
                onClose={() => {
                    setIsDetailModalOpen(false);
                    setSelectedProduct(null);
                }}
                onSuccess={() => {
                    loadProduct();
                }}
                onEdit={(product) => {
                    setSelectedProduct(product);
                    setIsDetailModalOpen(false);
                    setIsEditModalOpen(true);
                }}
            />
        </div>
    )
}

export default ManageProduct;
