import React from 'react';
import './MainFeature.scss';

const bannerve = '/resources/img/banner/banner-vegetable.png';


function MainFeature(props) {
  return (
    <div className="container promo_banner">
      <div className="promo_content">
        <div className="promo_image">
          <img src={bannerve} alt="Fresh food banner" />
        </div>
        <div className="promo_text">
          <h6>Thực phẩm sạch - Giao tận tay</h6>
          <h3>Thực phẩm sạch – Tươi ngon mỗi ngày</h3>
          <span>
            Chào mừng bạn đến với nền tảng đặt hàng Thực phẩm sạch, nơi chúng
            tôi mang đến cho bạn những sản phẩm an toàn, tươi ngon và giàu
            dinh dưỡng, được tuyển chọn kỹ lưỡng từ nông trại đến bàn ăn.
            <br />
            Với sứ mệnh chăm sóc sức khỏe từ gốc, chúng tôi cam kết chỉ cung
            cấp những thực phẩm đạt chuẩn, không hóa chất, không chất bảo
            quản, để mỗi bữa ăn của gia đình bạn luôn trọn vẹn vị thiên nhiên.
          </span>
        </div>
      </div>
    </div>
  );
}

export default MainFeature;