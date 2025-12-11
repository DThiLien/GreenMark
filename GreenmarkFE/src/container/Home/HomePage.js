import React, { useState, useEffect } from 'react';
import HomeBanner from "../../component/HomeFeature/HomeBanner";
import MainFeature from "../../component/HomeFeature/MainFeature";
import CategoryProducts from "../../component/HomeFeature/CategoryProducts";
import HomeBlog from "../../component/HomeFeature/HomeBlog";
import { getProductFeatureService, getProductNewService, getProductRecommendService, getFeatureBlog } from '../../services/userService';
import Slider from 'react-slick';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import '../../component/HomeFeature/HomeBanner.scss';
function HomePage(props) {
    const [, setDataProductFeature] = useState([])
    const [, setNewProductFeature] = useState([])
    const [dataFeatureBlog, setDataFeatureBlog] = useState([])
    
    // Banner images
    const bannerImages = [
        {
            image: '/resources/img/banner/Slide1.jpg',
        },
        {
            image: '/resources/img/banner/Slide2.png',
        },
        {
            image: '/resources/img/banner/slide3.jpg',
        }
    ];

    let settings = {
        dots: true,
        infinite: true,
        speed: 500,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 3000,
        pauseOnHover: true,
        pauseOnFocus: true,
        arrows: true,
        fade: true,
        cssEase: "ease-in-out"
    }

    useEffect(() => {
        const userData = JSON.parse(localStorage.getItem('userData'));
        if (userData) {
            fetchProductRecommend(userData.id)
        }
        fetchProductFeature()
        fetchProductNew()
        fetchFeatureBlog()

        window.scrollTo(0, 0);
    }, [])
    let fetchProductFeature = async () => {
        let res = await getProductFeatureService(6)
        if (res && res.errCode === 0) {
            setDataProductFeature(res.data)
        }
    }
    let fetchProductRecommend = async (userId) => {
        let res = await getProductRecommendService({
            limit: 20,
            userId: userId
        })
        if (res && res.errCode === 0) {
            // Product recommendations loaded but not displayed (commented out in render)
        }
    }
    let fetchProductNew = async () => {
        let res = await getProductNewService(8)
        if (res && res.errCode === 0) {
            setNewProductFeature(res.data)
        }
    }
    let fetchFeatureBlog = async () => {
        let res = await getFeatureBlog(6)
        if (res && res.errCode === 0) {
            setDataFeatureBlog(res.data)
        }
    }
    return (
        <div>
            <Slider {...settings}>
                {bannerImages.map((item, index) => {
                    return (
                        <HomeBanner 
                            key={index}
                            image={item.image} 
                            name={item.name}
                            description={item.description}
                        />
                    )
                })}
            </Slider>


            <MainFeature></MainFeature>
            {/* <ProductFeature title={"Gợi ý sản phẩm"} data={dataProductRecommend}></ProductFeature> */}
            <CategoryProducts />
            {dataFeatureBlog && dataFeatureBlog.length > 0 && (
                <HomeBlog 
                    data={dataFeatureBlog}
                    title="Tin tức nổi bật"
                    description="Những bài viết được quan tâm nhất"
                />
            )}
        </div>
    );
}

export default HomePage;