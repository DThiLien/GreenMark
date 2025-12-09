import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getDetailProductByIdService,
  getProductRecommendService,
} from "../../services/userService";
import InfoDetailProduct from "../../component/Product/InfoDetailProduct";
import ReviewProduct from "../../component/Product/ReviewProduct";
import DescriptionProduct from "../../component/Product/DescriptionProduct";
import ProductFeature from "../../component/HomeFeature/ProductFeature";
import "./DetailProductPage.scss";

function DetailProductPage(props) {
  const [dataProduct, setDataProduct] = useState({});
  const { id } = useParams();
  const [user, setUser] = useState({});
  const [dataProductRecommend, setdataProductRecommend] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const userData = JSON.parse(localStorage.getItem("userData"));
      if (userData) {
        fetchProductFeature(userData.id);
        setUser(userData);
      }

      window.scrollTo(0, 0);
      fetchDetailProduct();
    };
    fetchData(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  let sendDataFromInforDetail = (data) => {
    // Function kept for compatibility but dataDetailSize is not used
  };

  let fetchDetailProduct = async () => {
    let res = await getDetailProductByIdService(id);
    if (res && res.errCode === 0) {
      setDataProduct(res.data);
    }
  };
  let fetchProductFeature = async (userId) => {
    let res = await getProductRecommendService({
      limit: 20,
      userId: userId,
    });
    if (res && res.errCode === 0) {
      setdataProductRecommend(res.data);
    }
  };
  useEffect(() => {
    if (id) {
      fetchDetailProduct();
    } // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <div>
      {" "}
      <div className="product_image_area">
        {" "}
        <div className="container">
          {" "}
          <InfoDetailProduct
            userId={user && user.id ? user.id : ""}
            dataProduct={dataProduct}
            sendDataFromInforDetail={sendDataFromInforDetail}
          />{" "}
        </div>{" "}
      </div>
      {/* Thay thế Nav Tabs bằng hiển thị tuần tự */}{" "}
      <section className="product_description_area">
        {" "}
        <div className="container">
          {/* 1. Phần Đặc điểm */}
          <div className="product-section-title"></div>{" "}
          <DescriptionProduct data={dataProduct.description || ""} />
          <br />
          {/* 2. Phần Đánh giá */}
          <div className="product-section-title"></div>
          <ReviewProduct />{" "}
        </div>{" "}
        {user && dataProductRecommend && dataProductRecommend.length > 0 && (
          <ProductFeature
            title={"Sản phẩm bạn quan tâm"}
            data={dataProductRecommend}
          ></ProductFeature>
        )}{" "}
      </section>{" "}
    </div>
  );
}

export default DetailProductPage;
