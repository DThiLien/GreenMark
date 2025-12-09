import React, { useState, useEffect } from 'react';
import ItemProduct from '../Product/ItemProduct';
import { getAllProductUser, getDetailCategoryById } from '../../services/userService';
import { PAGINATION } from '../../utils/constant';
import { FaChevronDown } from 'react-icons/fa';
import './MainShop.scss';
function MainShop(props) {

    const [dataProduct, setdataProduct] = useState([])
    const [totalCount, setTotalCount] = useState(0)
    const [limitPage] = useState(PAGINATION.pagerow)
    const [sortPrice] = useState('')
    const [sortName] = useState('')
    const [offset, setoffset] = useState(0)
    const [categoryId, setcategoryId] = useState('')
    const [brandId, setbrandId] = useState('')
    const [keyword] = useState('')
    const [classificationId, setClassificationId] = useState('')
    const [classifications, setClassifications] = useState([])
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const [showSortDropdown, setShowSortDropdown] = useState(false)
    const [showPriceDropdown, setShowPriceDropdown] = useState(false)
    const [minPrice, setMinPrice] = useState('')
    const [maxPrice, setMaxPrice] = useState('')
    const [selectedPriceRange, setSelectedPriceRange] = useState('')
    useEffect(() => {
        // Don't load products if categoryId is null (still loading from ShopPage)
        if (props.categoryId === null) {
            return;
        }
        
        setcategoryId(props.categoryId || '')
        setbrandId(props.brandId || '')
        setoffset(0) // Reset offset when category changes
        setClassificationId('') // Reset classification when category changes
        
        // Fetch classifications for the category
        let fetchClassifications = async () => {
            if (props.categoryId) {
                try {
                    let categoryData = await getDetailCategoryById(props.categoryId)
                    if (categoryData && categoryData.errCode === 0 && categoryData.data) {
                        setClassifications(categoryData.data.classifications || [])
                    } else {
                        setClassifications([])
                    }
                } catch (error) {
                    console.error('Error fetching classifications:', error)
                    setClassifications([])
                }
            } else {
                setClassifications([])
            }
        }
        
        let fetchCategory = async () => {
            try {
                const currentCategoryId = props.categoryId || ''
                const currentClassificationId = classificationId || ''
                
                // Convert categoryId to number if possible
                let categoryIdToSend = '';
                if (currentCategoryId && currentCategoryId !== '') {
                    const numCategoryId = typeof currentCategoryId === 'string' ? parseInt(currentCategoryId) : currentCategoryId;
                    categoryIdToSend = !isNaN(numCategoryId) ? numCategoryId : currentCategoryId;
                }
                
                let response = await getAllProductUser({
                    sortPrice: sortPrice,
                    sortName: sortName,
                    limit: limitPage,
                    offset: 0,
                    categoryId: categoryIdToSend || '', // Empty string means all products
                    brandId: props.brandId || '',
                    keyword: keyword,
                    classificationId: currentClassificationId
                })
                
                // Axios wraps the response in .data
                let arrData = response?.data || response
                
                // Handle different response formats
                if (Array.isArray(arrData)) {
                    // Response is directly an array
                    setdataProduct(arrData)
                    setTotalCount(arrData.length)
                    if (props.onProductCountChange) {
                        props.onProductCountChange(arrData.length)
                    }
                } else if (arrData && arrData.errCode === 0) {
                    // Response is object with errCode
                    setdataProduct(arrData.data || [])
                    setTotalCount(arrData.count || 0)
                    if (props.onProductCountChange) {
                        props.onProductCountChange(arrData.count || 0)
                    }
                } else {
                    console.error('Error in fetchCategory - Invalid response format:', arrData)
                    console.error('Response error details:', {
                        errCode: arrData?.errCode,
                        errMessage: arrData?.errMessage,
                        fullResponse: arrData
                    })
                    // Reset if error
                    setdataProduct([])
                    setTotalCount(0)
                }
            } catch (error) {
                console.error('Error in fetchCategory - Exception caught:', error)
                console.error('Error details:', {
                    message: error?.message,
                    response: error?.response?.data,
                    status: error?.response?.status,
                    config: error?.config?.url
                })
                // Reset if error
                setdataProduct([])
                setTotalCount(0)
            }
        }
        fetchClassifications()
        fetchCategory()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [props.categoryId, props.brandId])


    let loadProduct = async (limitPage, sortName, sortPrice, offset, categoryId, keyword, classificationIdParam, showAllProducts = false) => {
        try {
            const currentLimit = showAllProducts ? 9999 : limitPage;
            const currentOffset = showAllProducts ? 0 : offset;
            
            // Convert categoryId - backend expects number or empty string
            let categoryIdToSend = '';
            if (categoryId) {
                // Try to convert to number if it's a string number
                const numCategoryId = typeof categoryId === 'string' ? parseInt(categoryId) : categoryId;
                categoryIdToSend = !isNaN(numCategoryId) ? numCategoryId : categoryId;
            }
            
            const classificationIdToSend = classificationIdParam !== undefined 
                ? (classificationIdParam ? String(classificationIdParam) : '')
                : (classificationId ? String(classificationId) : '');
            
            let response = await getAllProductUser({
                sortPrice: sortPrice,
                sortName: sortName,
                limit: currentLimit,
                offset: currentOffset,
                categoryId: categoryIdToSend,
                brandId: brandId || '',
                keyword: keyword || '',
                classificationId: classificationIdToSend
            })
            
            // Axios wraps the response in .data
            let arrData = response?.data || response
            
            // Handle different response formats
            if (Array.isArray(arrData)) {
                // Response is directly an array
                setdataProduct(arrData)
                setTotalCount(arrData.length)
                if (props.onProductCountChange) {
                    props.onProductCountChange(arrData.length)
                }
            } else if (arrData && arrData.errCode === 0) {
                // Response is object with errCode
                setdataProduct(arrData.data || [])
                setTotalCount(arrData.count || 0)
                if (props.onProductCountChange) {
                    props.onProductCountChange(arrData.count || 0)
                }
            } else {
                console.error('Error loading products - Invalid response format:', arrData)
                console.error('Response error details:', {
                    errCode: arrData?.errCode,
                    errMessage: arrData?.errMessage,
                    fullResponse: arrData
                })
                // Reset if error
                setdataProduct([])
                setTotalCount(0)
            }
        } catch (error) {
            console.error('Error loading products - Exception caught:', error)
            console.error('Error details:', {
                message: error?.message,
                response: error?.response?.data,
                status: error?.response?.status,
                config: error?.config?.url
            })
            // Reset if error
            setdataProduct([])
            setTotalCount(0)
        }
    }
    
    let handleSelectClassification = (selectedClassificationId) => {
        setClassificationId(selectedClassificationId)
        setoffset(0)
        const currentCategoryId = props.categoryId || categoryId || ''
        // Convert to string if it's a number, or keep as empty string
        const classificationIdToSend = selectedClassificationId ? String(selectedClassificationId) : ''
        loadProduct(limitPage, sortName, sortPrice, 0, currentCategoryId, keyword, classificationIdToSend)
        setShowSortDropdown(false)
    }
    
    let handleLoadMore = async () => {
        if (isLoadingMore) return;
        
        setIsLoadingMore(true);
        const currentCategoryId = props.categoryId || categoryId || '';
        const newOffset = dataProduct.length;
        
        try {
            // Convert categoryId - backend expects number or empty string
            let categoryIdToSend = '';
            if (currentCategoryId) {
                const numCategoryId = typeof currentCategoryId === 'string' ? parseInt(currentCategoryId) : currentCategoryId;
                categoryIdToSend = !isNaN(numCategoryId) ? numCategoryId : currentCategoryId;
            }
            
            const classificationIdToSend = classificationId ? String(classificationId) : '';
            
            let response = await getAllProductUser({
                sortPrice: sortPrice,
                sortName: sortName,
                limit: limitPage,
                offset: newOffset,
                categoryId: categoryIdToSend,
                brandId: brandId || '',
                keyword: keyword || '',
                classificationId: classificationIdToSend
            });
            
            let arrData = response?.data || response;
            
            if (Array.isArray(arrData)) {
                setdataProduct(prev => [...prev, ...arrData]);
            } else if (arrData && arrData.errCode === 0) {
                setdataProduct(prev => [...prev, ...(arrData.data || [])]);
            }
        } catch (error) {
            console.error('Error loading more products:', error);
        } finally {
            setIsLoadingMore(false);
        }
    }

    let handlePriceRangeChange = (range) => {
        setSelectedPriceRange(range);
        // Apply price filter - cần cập nhật API để hỗ trợ filter theo giá
        // Price range calculation removed as it's not being used in API call
        loadProduct(limitPage, sortName, sortPrice, offset, categoryId, keyword, classificationId)
    }

    let handleApplyPriceFilter = () => {
        // Apply custom price filter
        // Price calculation removed as it's not being used in API call
        loadProduct(limitPage, sortName, sortPrice, offset, categoryId, keyword, classificationId)
        setShowPriceDropdown(false);
    }

    let handleClearPriceFilter = () => {
        setMinPrice('');
        setMaxPrice('');
        setSelectedPriceRange('');
        loadProduct(limitPage, sortName, sortPrice, offset, categoryId, keyword, classificationId)
        setShowPriceDropdown(false);
    }
    
    return (
        <div className="col-lg-12 main-shop-container">
            {/* Category Header and Filter Bar */}
            <div className="category-filter-bar">
                {/* Left: Category Info */}
                <div className="category-info-left">
                    <h2 className="category-title">
                        {props.categoryName || 'Tất cả sản phẩm'}
                    </h2>
                    <p className="category-count">
                        {props.categoryName 
                            ? `Thư mục có (${props.productCount || 0}) sản phẩm`
                            : `Có (${props.productCount || 0}) sản phẩm`
                        }
                    </p>
                </div>
                
                {/* Right: Filter Dropdowns */}
                <div className="filter-dropdowns-right">
                    {/* Dropdown Phân loại */}
                    <div 
                        className="filter-dropdown"
                        onMouseEnter={() => setShowSortDropdown(true)}
                        onMouseLeave={() => setShowSortDropdown(false)}
                    >
                        <div className="filter-dropdown-toggle">
                            <span>Phân loại</span>
                            <FaChevronDown className="dropdown-chevron" />
                        </div>
                        {showSortDropdown && (
                            <div className="filter-dropdown-menu">
                                <div 
                                    className={`dropdown-item ${!classificationId ? 'active' : ''}`}
                                    onClick={() => handleSelectClassification('')}
                                >
                                    Tất cả
                                </div>
                                {classifications && classifications.length > 0 ? (
                                    classifications.map((classification, index) => {
                                        const isActive = String(classificationId) === String(classification.id)
                                        return (
                                            <div 
                                                key={index}
                                                className={`dropdown-item ${isActive ? 'active' : ''}`}
                                                onClick={() => handleSelectClassification(classification.id)}
                                            >
                                                {classification.name || classification.value}
                                            </div>
                                        )
                                    })
                                ) : (
                                    <div className="dropdown-item disabled">
                                        Không có phân loại
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Dropdown Khoảng giá */}
                    <div 
                        className="filter-dropdown price-dropdown"
                        onMouseEnter={() => setShowPriceDropdown(true)}
                        onMouseLeave={() => setShowPriceDropdown(false)}
                    >
                        <div className="filter-dropdown-toggle">
                            <span>Khoảng giá</span>
                            <FaChevronDown className="dropdown-chevron" />
                        </div>
                        {showPriceDropdown && (
                            <div className="filter-dropdown-menu price-menu">
                                <div className="price-options">
                                    <label className="price-option">
                                        <input 
                                            type="checkbox" 
                                            checked={selectedPriceRange === 'under100'}
                                            onChange={() => handlePriceRangeChange('under100')}
                                        />
                                        <span>Dưới 100.000₫</span>
                                    </label>
                                    <label className="price-option">
                                        <input 
                                            type="checkbox" 
                                            checked={selectedPriceRange === '100-200'}
                                            onChange={() => handlePriceRangeChange('100-200')}
                                        />
                                        <span>100.000₫ - 200.000₫</span>
                                    </label>
                                    <label className="price-option">
                                        <input 
                                            type="checkbox" 
                                            checked={selectedPriceRange === '200-300'}
                                            onChange={() => handlePriceRangeChange('200-300')}
                                        />
                                        <span>200.000₫ - 300.000₫</span>
                                    </label>
                                    <label className="price-option">
                                        <input 
                                            type="checkbox" 
                                            checked={selectedPriceRange === 'over400'}
                                            onChange={() => handlePriceRangeChange('over400')}
                                        />
                                        <span>Trên 400.000₫</span>
                                    </label>
                                </div>
                                <div className="custom-price-inputs">
                                    <div className="price-input-group">
                                        <label>Tối thiểu</label>
                                        <input 
                                            type="number" 
                                            placeholder="0" 
                                            value={minPrice}
                                            onChange={(e) => setMinPrice(e.target.value)}
                                        />
                                    </div>
                                    <div className="price-input-group">
                                        <label>Tối đa</label>
                                        <input 
                                            type="number" 
                                            placeholder="0" 
                                            value={maxPrice}
                                            onChange={(e) => setMaxPrice(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="price-actions">
                                    <button className="btn-apply btn-gradient" onClick={handleApplyPriceFilter}>
                                        Áp dụng
                                    </button>
                                    <button className="btn-clear" onClick={handleClearPriceFilter}>
                                        Xóa
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            
            <div className="latest_product_inner">
                <div className="row product-grid-row">
                    {dataProduct && dataProduct.length > 0 ? (
                        dataProduct.map((item, index) => {
                            const productDetail = item.productDetail && Array.isArray(item.productDetail) && item.productDetail.length > 0 
                                ? item.productDetail[0] 
                                : null;
                            const productImage = productDetail && productDetail.productImage && Array.isArray(productDetail.productImage) && productDetail.productImage.length > 0
                                ? productDetail.productImage[0].image 
                                : (item.image || '');
                            
                            // Convert base64 to data URL if needed
                            const imageUrl = productImage 
                                ? (productImage.startsWith('data:') ? productImage : `data:image/png;base64,${productImage}`)
                                : '';
                            
                            return (
                                <ItemProduct 
                                    key={item.id || index}
                                    id={item.id} 
                                    width={"100%"} 
                                    height={"216px"} 
                                    type="col-lg-3 col-md-4 col-sm-6 col-12" 
                                    name={item.name || ''} 
                                    img={imageUrl}
                                    discountPrice={productDetail?.discountPrice || item.discountPrice || item.price || 0} 
                                    price={productDetail?.originalPrice || item.originalPrice || 0}
                                    purchaseCount={item.purchaseCount || Math.floor(Math.random() * 10) + 1}
                                    rating={item.rating || 0}
                                    reviewCount={item.reviewCount || 0}
                                />
                            )
                        })
                    ) : (
                        <div className="col-12" style={{ textAlign: 'center', padding: '40px 0' }}>
                            <p style={{ fontSize: '16px', color: '#666' }}>Không có sản phẩm nào</p>
                        </div>
                    )}


                </div>
            </div>
            {totalCount > dataProduct.length && (
                <div className="load-more-container" style={{ textAlign: 'center', marginTop: '30px', marginBottom: '30px' }}>
                    <button 
                        className="btn-load-more btn-gradient"
                        onClick={handleLoadMore}
                        style={{
                            padding: '12px 32px',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '16px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            backgroundColor: '#166534',
                            color: '#fff'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.transform = 'translateY(-2px)';
                            e.target.style.boxShadow = '0 4px 8px rgba(22, 101, 52, 0.3)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = 'none';
                        }}
                    >
                        Xem thêm
                    </button>
                </div>
            )}
        </div>
    );
}

export default MainShop;