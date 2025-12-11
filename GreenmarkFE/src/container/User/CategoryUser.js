import React from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from "react-router-dom";
import { FaUser, FaIdCard, FaMapMarkerAlt, FaShoppingBag, FaLock, FaSignOutAlt, FaNewspaper } from 'react-icons/fa';
import './CategoryUser.scss';

function CategoryUser(props) {
    const location = useLocation();

    const isActive = (path) => {
        return location.pathname === path || location.pathname.startsWith(path + '/');
    };

    const handleLogout = () => {
        localStorage.removeItem('userData');
        localStorage.removeItem('token');
        window.location.href = '/';
    };

    return (
        <div className="col-md-3">
            <div className="user-sidebar">
                <h3 className="sidebar-title">Tài khoản</h3>
                <ul className="sidebar-menu">
                    <li className={isActive(`/user/detail/${props.id}`) ? 'active' : ''}>
                        <Link to={`/user/detail/${props.id}`}>
                            <FaUser className="menu-icon" />
                            <span>Tài khoản</span>
                        </Link>
                    </li>
                   
                    <li className={isActive(`/user/store-voucher/${props.id}`) ? 'active' : ''}>
                        <Link to={`/user/store-voucher/${props.id}`}>
                            <FaIdCard className="menu-icon" />
                            <span>Thẻ thành viên</span>
                        </Link>
                    </li>
                    <li className={isActive(`/user/address/${props.id}`) ? 'active' : ''}>
                        <Link to={`/user/address/${props.id}`}>
                            <FaMapMarkerAlt className="menu-icon" />
                            <span>Địa chỉ</span>
                        </Link>
                    </li>
                    <li className={isActive(`/user/order/${props.id}`) ? 'active' : ''}>
                        <Link to={`/user/order/${props.id}`}>
                            <FaShoppingBag className="menu-icon" />
                            <span>Đơn hàng của tôi</span>
                        </Link>
                    </li>
                    <li className={isActive(`/user/changepassword/${props.id}`) ? 'active' : ''}>
                        <Link to={`/user/changepassword/${props.id}`}>
                            <FaLock className="menu-icon" />
                            <span>Bảo mật tài khoản</span>
                        </Link>
                    </li>
                    <li>
                        <button type="button" onClick={handleLogout} className="logout-btn">
                            <FaSignOutAlt className="menu-icon" />
                            <span>Đăng xuất</span>
                        </button>
                    </li>
                </ul>
            </div>
        </div>
    );
}

export default CategoryUser;

