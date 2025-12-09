import React, { useState, useEffect } from 'react';
import ItemProduct from '../Product/ItemProduct';
import { getAllCategoryService } from '../../services/userService';
import { getAllProductUser } from '../../services/userService';
import { useHistory } from 'react-router-dom';
import './CategoryProducts.scss';

function CategoryProducts() {
    const history = useHistory();
    const [categories, setCategories] = useState([]);
    const [categoryProducts, setCategoryProducts] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCategoriesAndProducts();
    }, []);

    const fetchCategoriesAndProducts = async () => {
        try {
            // Lấy tất cả danh mục
            const categoriesRes = await getAllCategoryService();
            let categoriesList = [];
            
            // Xử lý response từ getAllCategoryService
            // Axios interceptor tự động unwrap response.data, nên categoriesRes đã là {errCode: 0, data: Array(6)}
            if (categoriesRes && categoriesRes.errCode === 0) {
                categoriesList = Array.isArray(categoriesRes.data) ? categoriesRes.data : [];
            }
            
            console.log('Categories loaded:', categoriesList.length);
            
            if (categoriesList.length === 0) {
                console.warn('No categories found! Response:', categoriesRes);
                setLoading(false);
                return;
            }
            
            // Lấy sản phẩm cho mỗi danh mục (tối đa 8 sản phẩm = 2 hàng x 4)
            const productsMap = {};
            const categoriesWithProducts = [];
            
            for (const category of categoriesList) {
                try {
                    const productsRes = await getAllProductUser({
                        categoryId: category.id,
                        limit: 8,
                        offset: 0
                    });
                    
                    let products = [];
                    // Axios interceptor tự động unwrap response.data
                    if (productsRes && productsRes.errCode === 0) {
                        products = Array.isArray(productsRes.data) ? productsRes.data : [];
                    }
                    
                    // Chỉ thêm danh mục vào danh sách nếu có sản phẩm
                    if (products && products.length > 0) {
                        productsMap[category.id] = products;
                        categoriesWithProducts.push(category);
                    }
                } catch (error) {
                    console.error(`Error fetching products for category ${category.id}:`, error);
                }
            }
            
            // Chỉ set categories có sản phẩm
            setCategories(categoriesWithProducts);
            setCategoryProducts(productsMap);
        } catch (error) {
            console.error('Error fetching categories:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewAll = (categoryCode) => {
        history.push(`/shop/category/${categoryCode}`);
    };

    const getProductImage = (product) => {
        // Kiểm tra productDetail và productImage
        if (product.productDetail && product.productDetail.length > 0) {
            const firstDetail = product.productDetail[0];
            if (firstDetail.productImage && firstDetail.productImage.length > 0) {
                const imageData = firstDetail.productImage[0].image;
                // Nếu là base64 string, thêm data URL prefix
                if (typeof imageData === 'string' && !imageData.startsWith('data:') && !imageData.startsWith('http')) {
                    return `data:image/jpeg;base64,${imageData}`;
                }
                return imageData || '';
            }
        }
        // Fallback: sử dụng image từ product
        if (product.image) {
            if (typeof product.image === 'string' && !product.image.startsWith('data:') && !product.image.startsWith('http')) {
                return `data:image/jpeg;base64,${product.image}`;
            }
            return product.image;
        }
        return '';
    };

    const getProductPrice = (product) => {
        // Ưu tiên lấy giá từ productDetail
        if (product.productDetail && product.productDetail.length > 0) {
            const firstDetail = product.productDetail[0];
            return {
                originalPrice: firstDetail.originalPrice || product.originalPrice || 0,
                discountPrice: firstDetail.discountPrice || product.discountPrice || 0
            };
        }
        // Fallback: lấy giá từ product
        return {
            originalPrice: product.originalPrice || 0,
            discountPrice: product.discountPrice || 0
        };
    };

    if (loading) {
        return <div className="loading">Đang tải...</div>;
    }

    if (categories.length === 0 && !loading) {
        return (
            <div className="category-products-container">
                <div className="no-categories">Không có danh mục nào</div>
            </div>
        );
    }

    return (
        <div className="category-products-container">
            {categories.map((category) => {
                const products = categoryProducts[category.id] || [];
                const displayedProducts = products.slice(0, 8); // Tối đa 8 sản phẩm (2 hàng)

                // Chỉ hiển thị danh mục có sản phẩm (đã được lọc ở trên)
                if (displayedProducts.length === 0) {
                    return null;
                }

                return (
                    <section key={category.id} className="category-products-section">
                        <div className="container">
                            <div className="category-header">
                                <h2 className="category-title">{category.name}</h2>
                                <button 
                                    className="btn-view-all"
                                    onClick={() => handleViewAll(category.code)}
                                >
                                    Xem tất cả
                                </button>
                            </div>
                            <div className="row products-grid">
                                {displayedProducts.map((product, index) => {
                                    const prices = getProductPrice(product);
                                    const image = getProductImage(product);
                                    
                                    return (
                                        <ItemProduct
                                            key={product.id || index}
                                            id={product.id}
                                            type="col-lg-3 col-md-4 col-sm-6"
                                            width={216}
                                            height={216}
                                            name={product.name}
                                            img={image}
                                            price={prices.originalPrice}
                                            discountPrice={prices.discountPrice}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                );
            })}
        </div>
    );
}

export default CategoryProducts;

