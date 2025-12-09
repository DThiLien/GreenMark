import React from 'react';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from "react-router-dom";
import './SideBar.scss';

const SideBar = () => {
    const [user, setUser] = useState({})
    const location = useLocation();

    useEffect(() => {
        const userData = JSON.parse(localStorage.getItem('userData'));
        setUser(userData)
    }, [])

    const isActive = (path) => {
        if (Array.isArray(path)) {
            return path.some(p => location.pathname === p || location.pathname.startsWith(p + '/'));
        }
        return location.pathname === path || location.pathname.startsWith(path + '/');
    }

    return (
        <div id="layoutSidenav_nav">
            <nav className="sb-sidenav accordion" id="sidenavAccordion">
                {/* Logo */}
                <div className="sidebar-logo">
                    <img src="/resources/img/logo.webp" alt="Logo" />
                </div>
                
                <div className="sb-sidenav-menu">
                    <div className="nav">
                        {/* Thống kê & Báo cáo */}
                        {user && user.roleId === "R1" && (
                            <Link 
                                to="/admin/turnover" 
                                className={`nav-link ${isActive(['/admin/turnover', '/admin/profit']) ? 'active' : ''}`}
                            >
                                <div className="sb-nav-link-icon">
                                    <i className="fas fa-chart-bar" />
                                </div>
                                Thống kê & Báo cáo
                            </Link>
                        )}

                        {/* Quản lí đơn hàng */}
                        <Link 
                            to="/admin/list-order" 
                            className={`nav-link ${isActive('/admin/list-order') ? 'active' : ''}`}
                        >
                            <div className="sb-nav-link-icon">
                                <i className="fas fa-file-alt" />
                            </div>
                            Quản lí đơn hàng
                        </Link>

                        {/* Quản lí tin tức */}
                        <Link 
                            to="/admin/list-blog" 
                            className={`nav-link ${isActive(['/admin/list-blog', '/admin/add-blog', '/admin/list-subject', '/admin/add-subject']) ? 'active' : ''}`}
                        >
                            <div className="sb-nav-link-icon">
                                <i className="fas fa-newspaper" />
                            </div>
                            Quản lí tin tức
                        </Link>

                        {/* Quản lí nhân viên */}
                        {user && user.roleId === "R1" && (
                            <Link 
                                to="/admin/list-user" 
                                className={`nav-link ${isActive(['/admin/list-user', '/admin/add-user']) ? 'active' : ''}`}
                            >
                                <div className="sb-nav-link-icon">
                                    <i className="fas fa-users" />
                                </div>
                                Quản lí nhân viên
                            </Link>
                        )}

                        {/* Quản lí sản phẩm */}
                        <Link 
                            to="/admin/list-product" 
                            className={`nav-link ${isActive(['/admin/list-product', '/admin/add-product', '/admin/list-category', '/admin/list-brand', '/admin/add-brand']) ? 'active' : ''}`}
                        >
                            <div className="sb-nav-link-icon">
                                <i className="fas fa-box" />
                            </div>
                            Quản lí sản phẩm
                        </Link>

                        {/* Quản lí khách hàng */}
                        <Link 
                            to="/admin/list-customer" 
                            className={`nav-link ${isActive('/admin/list-customer') ? 'active' : ''}`}
                        >
                            <div className="sb-nav-link-icon">
                                <i className="fas fa-user-friends" />
                            </div>
                            Quản lí khách hàng
                        </Link>

                        {/* Voucher/Ưu đãi */}
                        <Link 
                            to="/admin/list-voucher" 
                            className={`nav-link ${isActive(['/admin/list-voucher', '/admin/add-voucher', '/admin/list-typevoucher', '/admin/add-typevoucher']) ? 'active' : ''}`}
                        >
                            <div className="sb-nav-link-icon">
                                <i className="fas fa-tag" />
                            </div>
                            Voucher/Ưu đãi
                        </Link>

                        {/* Quản lí đánh giá */}
                        <Link 
                            to="/admin/comment" 
                            className={`nav-link ${isActive('/admin/comment') ? 'active' : ''}`}
                        >
                            <div className="sb-nav-link-icon">
                                <i className="fas fa-star" />
                            </div>
                            Quản lí đánh giá
                        </Link>

                        {/* Phân quyền */}
                        {user && user.roleId === "R1" && (
                            <Link 
                                to="/admin" 
                                className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}
                            >
                                <div className="sb-nav-link-icon">
                                    <i className="fas fa-sitemap" />
                                </div>
                                Phân quyền
                            </Link>
                        )}

                        {/* Thông báo */}
                        <Link 
                            to="/admin/chat" 
                            className={`nav-link ${isActive('/admin/chat') ? 'active' : ''}`}
                        >
                            <div className="sb-nav-link-icon">
                                <i className="fas fa-bell" />
                            </div>
                            Thông báo
                        </Link>

                        {/* Cài đặt */}
                        <Link 
                            to="/admin" 
                            className={`nav-link ${location.pathname === '/admin' && !isActive(['/admin/turnover', '/admin/profit', '/admin/list-order', '/admin/list-blog', '/admin/list-user', '/admin/list-product', '/admin/list-voucher', '/admin/list-comment', '/admin/chat']) ? 'active' : ''}`}
                        >
                            <div className="sb-nav-link-icon">
                                <i className="fas fa-cog" />
                            </div>
                            Cài đặt
                        </Link>
                    </div>
                </div>
                <div className="sb-sidenav-footer">
                </div>
            </nav>
        </div>
    )
}

export default SideBar;
