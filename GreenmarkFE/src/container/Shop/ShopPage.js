import React, { useState, useRef, useEffect } from 'react';
import MainShop from '../../component/Shop/MainShop';
import { useParams } from 'react-router-dom';
import { getAllCodeService } from '../../services/userService';
import './ShopPage.scss';
function ShopPage(props) {
    const { categoryCode } = useParams();
    const [categoryId, setcategoryId] = useState(null) // Use null instead of '' to indicate "not yet loaded"
    const [brandId, setbrandId] = useState('')
    const [categoryName, setCategoryName] = useState('')
    const [productCount, setProductCount] = useState(0)
    const myRef = useRef(null)

    useEffect(() => {
        window.scrollTo(0, 0);
        // Reset immediately to prevent showing all products
        setcategoryId(null); // Set to null to indicate loading
        setCategoryName('');
        
        if (categoryCode && categoryCode !== 'ALL') {
            fetchCategoryInfo(categoryCode);
        } else {
            // No category code, show all products
            setcategoryId('');
        }
    }, [categoryCode])

    let fetchCategoryInfo = async (code) => {
        let arrData = await getAllCodeService('CATEGORY');
        if (arrData && arrData.errCode === 0) {
            let category = arrData.data.find(item => item.code === code);
            if (category) {
                // Set categoryId to the actual ID (not code) for filtering
                setcategoryId(category.id || category.code);
                setCategoryName(category.value || category.name);
            }
        }
    }


    let handleProductCount = (count) => {
        setProductCount(count);
    }
    return (
        <div className="shop-page-wrapper">
            <section className="cat_product_area">
                <div className="container">
                    <div className="row">
                        <MainShop 
                            categoryId={categoryId} 
                            brandId={brandId} 
                            myRef={myRef} 
                            onProductCountChange={handleProductCount}
                            categoryName={categoryName}
                            productCount={productCount}
                        />
                    </div>
                </div>
            </section>
            {/* <Footer /> */}
        </div>



    );
}

export default ShopPage;