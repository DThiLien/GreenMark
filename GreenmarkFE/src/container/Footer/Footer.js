import { memo } from "react";
import {
    AiOutlineFacebook,
    AiOutlineInstagram,
    AiOutlineTwitter,
    AiOutlineLinkedin,
    AiOutlineClockCircle,
    AiOutlinePhone,
    AiOutlineMail,
    AiOutlineEnvironment,
} from "react-icons/ai";
import "./style.scss";

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-row">
                    {/* --- Cột 1: Logo & mô tả --- */}
                    <div className="col-lg-3 col-md-12 col-sm-12 col-xs-12">
                        <div className="footer-col">
                            <div className="footer-logo-container">
                                <img src="/resources/img/logo.webp" alt="Logo" className="footer-logo" />
                                <div className="footer-logo-text">
                                    <h3 className="footer-logo-title">GREEN TECH FOOD</h3>
                                    <p className="footer-logo-tagline">Organic Mart - Clean food</p>
                                </div>
                            </div>
                            <p className="footer-desc">
                                Lorem ipsum od ohet dilogi. Bell trabel, samuligt, ohöbel utom
                                diska. Jinesade bel när feras redorade i belogi. FAR paratyp i
                                muvaning, och pesask vyrisat. Viktiga poddradio har un mad och
                                inde.
                            </p>
                            <div className="footer-social">
                                <button type="button" className="footer-social-btn" aria-label="Facebook"><AiOutlineFacebook /></button>
                                <button type="button" className="footer-social-btn" aria-label="Instagram"><AiOutlineInstagram /></button>
                                <button type="button" className="footer-social-btn google-plus-icon" aria-label="Google Plus">
                                    <span>G+</span>
                                </button>
                                <button type="button" className="footer-social-btn" aria-label="Twitter"><AiOutlineTwitter /></button>
                                <button type="button" className="footer-social-btn" aria-label="LinkedIn"><AiOutlineLinkedin /></button>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-3 col-md-12 col-sm-12 col-xs-12">
                        {/* --- Cột 2: Hỗ trợ khách hàng --- */}
                        <div className="footer-col">
                            <h4>Hỗ trợ khách hàng</h4>
                            <ul>
                                <li><button type="button" className="footer-link-btn">Giới thiệu</button></li>
                                <li><button type="button" className="footer-link-btn">Liên hệ</button></li>
                                <li><button type="button" className="footer-link-btn">Chính sách đổi trả</button></li>
                                <li><button type="button" className="footer-link-btn">Chính sách bảo mật</button></li>
                                <li><button type="button" className="footer-link-btn">Chính sách giao hàng</button></li>
                                <li><button type="button" className="footer-link-btn">Chính sách tích điểm dành cho thành viên</button></li>
                            </ul>
                        </div>
                    </div>
                    <div className="col-lg-3 col-md-12 col-sm-12 col-xs-12">
                        {/* --- Cột 3: Liên hệ --- */}
                        <div className="footer-col">
                            <h4>Liên hệ</h4>
                            <ul className="footer-contact">
                                <li>
                                    <AiOutlineClockCircle /> Thời gian hoạt động: 07:00 AM - 22:00 PM
                                </li>
                                <li>
                                    <AiOutlineEnvironment /> 124 Nguyễn Văn Thoại, Sơn Trà, Đà Nẵng
                                </li>
                                <li>
                                    <AiOutlinePhone /> (+84) 934743026
                                </li>
                                <li>
                                    <AiOutlineMail /> info@greenmark.vn
                                </li>
                            </ul>
                        </div>
                    </div>

                </div>
            </div>
        </footer>
    );
};

export default memo(Footer);
