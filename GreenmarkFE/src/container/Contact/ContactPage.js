import React, { useState } from 'react';
import './ContactPage.scss';
import HomeBanner from '../../component/HomeFeature/HomeBanner';

function ContactPage(props) {
    const [formData, setFormData] = useState({
        fullName: '',
        phoneNumber: '',
        email: '',
        content: '',
        agreePrivacy: false
    });

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Xử lý submit form ở đây
        console.log('Form submitted:', formData);
        // TODO: Gọi API để gửi form
    };

    return (
        <>
            <HomeBanner image="/resources/img/banner/Slide1.jpg" />
            
            {/* Contact Header Section */}
            <section className="contact-header-section">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12">
                            <h1 className="contact-main-title">Liên hệ với chúng tôi</h1>
                            <p className="contact-subtitle">Chúng tôi luôn sẵn sàng lắng nghe bạn!</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Contact Form Section */}
            <section className="contact-form-section">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-6 col-md-12">
                            <div className="contact-form-wrapper">
                                <h2 className="form-title">Bạn cần hỗ trợ?</h2>
                                <p className="form-description">
                                    Vui lòng gửi thắc mắc, chúng tôi sẽ phản hồi trong thời gian sớm nhất.
                                </p>
                                <form onSubmit={handleSubmit} className="contact-form">
                                    <div className="form-group">
                                        <label htmlFor="fullName">Họ và tên <span className="required">*</span></label>
                                        <input
                                            type="text"
                                            id="fullName"
                                            name="fullName"
                                            className="form-control"
                                            placeholder="Họ và tên"
                                            value={formData.fullName}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="phoneNumber">Số điện thoại <span className="required">*</span></label>
                                        <div className="phone-input-wrapper">
                                            <div className="country-code-dropdown">
                                                <img
                                                    src="/resources/img/FlagVN.png"
                                                    alt="VN"
                                                    className="flag-icon"
                                                />
                                                <select
                                                    value="+84"
                                                    className="form-control"
                                                    disabled
                                                >
                                                    <option value="+84">+84</option>
                                                </select>
                                            </div>
                                            <input
                                                type="text"
                                                id="phoneNumber"
                                                name="phoneNumber"
                                                className="form-control phone-input"
                                                placeholder="Số điện thoại"
                                                value={formData.phoneNumber}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="email">Email <span className="required">*</span></label>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            className="form-control"
                                            placeholder="Email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="content">Nội dung</label>
                                        <textarea
                                            id="content"
                                            name="content"
                                            className="form-control"
                                            rows="5"
                                            placeholder="Nội dung"
                                            value={formData.content}
                                            onChange={handleInputChange}
                                        ></textarea>
                                    </div>

                                    <div className="form-group checkbox-group">
                                        <label className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                name="agreePrivacy"
                                                checked={formData.agreePrivacy}
                                                onChange={handleInputChange}
                                                required
                                            />
                                            <span>Tôi đồng ý với chính sách bảo mật của chúng tôi.</span>
                                        </label>
                                    </div>

                                    <button type="submit" className="btn-submit">
                                        Gửi tin nhắn
                                    </button>
                                </form>
                            </div>
                        </div>

                        <div className="col-lg-6 col-md-12">
                            <div className="contact-image-wrapper">
                                <img
                                    src="/resources/img/contact/contact-image.jpg"
                                    alt="Contact us"
                                    className="contact-image"
                                    onError={(e) => {
                                        e.target.style.display = 'none';
                                        e.target.nextSibling.style.display = 'flex';
                                    }}
                                />
                                <div className="contact-image-placeholder" style={{ display: 'none' }}>
                                
                                        <img src="/resources/img/contact.png" alt="Contact us" className="contact-image" />

                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Contact Info Section */}
            <section className="contact-info-section">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-6 col-md-12">
                            <div className="contact-info-list">
                                <div className="contact-info-item">
                                    <div className="info-icon">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="#2e7d32" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <path d="M22 6L12 13L2 6" stroke="#2e7d32" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                    </div>
                                    <div className="info-content">
                                        <h3>Email</h3>
                                        <p>Dtlienk20@gmail.com</p>
                                    </div>
                                </div>

                                <div className="contact-info-item">
                                    <div className="info-icon">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M22 16.92V19.92C22 20.52 21.52 21 20.92 21C9.38 21 0 11.62 0 0.08C0 -0.52 0.48 -1 1.08 -1H4.08C4.68 -1 5.16 -0.52 5.16 0.08V3.08C5.16 3.68 4.68 4.16 4.08 4.16H2.08C2.08 8.24 5.76 11.92 9.84 11.92H11.84C12.44 11.92 12.92 12.4 12.92 13V16C12.92 16.6 13.4 17.08 14 17.08H17C17.6 17.08 18.08 17.56 18.08 18.16V21.16C18.08 21.76 18.56 22.24 19.16 22.24C20.76 22.24 22 21 22 19.4V16.92Z" fill="#2e7d32"/>
                                        </svg>
                                    </div>
                                    <div className="info-content">
                                        <h3>Điện thoại</h3>
                                        <p>0898 648 530</p>
                                    </div>
                                </div>

                                <div className="contact-info-item">
                                    <div className="info-icon">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z" stroke="#2e7d32" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <path d="M12 13C13.6569 13 15 11.6569 15 10C15 8.34315 13.6569 7 12 7C10.3431 7 9 8.34315 9 10C9 11.6569 10.3431 13 12 13Z" stroke="#2e7d32" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                    </div>
                                    <div className="info-content">
                                        <h3>Địa chỉ</h3>
                                        <p>123 Đường Nguyễn Văn Khiêm, Quận 1, TP.HCM</p>
                                    </div>
                                </div>

                                <div className="contact-info-item">
                                    <div className="info-icon">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <circle cx="12" cy="12" r="10" stroke="#2e7d32" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <path d="M12 6V12L16 14" stroke="#2e7d32" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                    </div>
                                    <div className="info-content">
                                        <h3>Giờ hoạt động</h3>
                                        <p>07:00 AM - 20:00 PM</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-6 col-md-12">
                            <div className="map-wrapper">
                                <iframe
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.1268884543!2d106.62965531480078!3d10.801933992304447!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752942c8b8b8b9%3A0x8b8b8b8b8b8b8b8b!2sUniversity%20of%20Science%20-%20VNUHCM!5e0!3m2!1sen!2s!4v1234567890123!5m2!1sen!2s"
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    allowFullScreen=""
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    title="Contact Map"
                                ></iframe>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}

export default ContactPage;
