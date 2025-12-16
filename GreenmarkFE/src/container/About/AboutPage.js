import React from 'react';
import './AboutPage.scss';
import HomeBanner from '../../component/HomeFeature/HomeBanner';

function AboutPage(props) {
    return (
        <>
            <HomeBanner image="/resources/img/banner/Slide1.jpg" />
            
            {/* Video giới thiệu + Text section */}
            <section className="about-intro-section">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-6 col-md-12 mb-4 mb-lg-0">
                            <div className="video-wrapper">
                                <div className="embed-responsive embed-responsive-16by9">
                                    <iframe
                                        className="embed-responsive-item"
                                        src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                                        title="Video giới thiệu Greentech Đà Nẵng"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    ></iframe>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-6 col-md-12">
                            <div className="intro-text-box">
                                <h2 className="intro-title">
                                    <span className="brand-name">Greentech Đà Nẵng</span>
                                    <span className="welcome-text">Chào mừng bạn đến với chúng tôi</span>
                                </h2>
                                <p className="intro-description">
                                    Chào mừng bạn đến với nền tảng đặt hàng Thực phẩm sạch, nơi chúng tôi mang đến cho bạn những sản phẩm an toàn, tươi ngon và giàu dinh dưỡng, được tuyển chọn kỹ lưỡng từ nông trại đến bàn ăn. Với sứ mệnh chăm sóc sức khỏe từ gốc, chúng tôi cam kết chỉ cung cấp những thực phẩm đạt chuẩn, không hóa chất, không chất bảo quản, để mỗi bữa ăn của gia đình bạn luôn trọn vẹn vị thiên nhiên.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Hành trình section */}
            <section className="about-journey-section">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12">
                            <h2 className="journey-title">Hành trình mang thực phẩm sạch đến từng bữa ăn</h2>
                            <div className="journey-content">
                                <p>
                                    Chúng tôi tin rằng, một bữa ăn sạch không chỉ là dinh dưỡng – đó là sự an tâm, là tình yêu dành cho những người thân yêu mỗi ngày. Hành trình của Greentech Đà Nẵng bắt đầu từ những mảnh vườn nhỏ, nơi từng luống rau được chăm sóc bằng tâm huyết và không hóa chất độc hại. Từng loại thịt, cá, trứng... đều được chọn lọc kỹ lưỡng từ các trang trại đạt chuẩn, có truy xuất nguồn gốc rõ ràng.
                                </p>
                                <p>
                                    Tại kho sơ chế, mỗi sản phẩm đều được xử lý và đóng gói theo quy trình kiểm định nghiêm ngặt, đảm bảo giữ nguyên độ tươi, sạch và an toàn trước khi đến tay bạn. Không ngừng cải tiến, không ngừng minh bạch – chúng tôi đặt lợi ích sức khỏe của bạn lên hàng đầu. Bởi vì với chúng tôi, niềm tin từ bạn là thành quả lớn nhất sau mỗi đơn hàng.
                                </p>
                                <p className="journey-thanks">
                                    Cảm ơn bạn đã đồng hành cùng hành trình thực phẩm sạch.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}

export default AboutPage;