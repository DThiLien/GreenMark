import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Header.scss';

const Header = () => {
    const [user, setUser] = useState({});
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);

    let handleLogout = () => {
        localStorage.removeItem("userData");
        localStorage.removeItem("token");
        window.location.href = '/login';
    }

    useEffect(() => {
        const userData = JSON.parse(localStorage.getItem('userData'));
        setUser(userData);
    }, []);

    // Đóng dropdown khi click bên ngoài
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };

        if (showDropdown) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showDropdown]);

    const handleDropdownToggle = () => {
        setShowDropdown(!showDropdown);
    };

    const handleMenuItemClick = () => {
        setShowDropdown(false);
    };

    if (!user || !user.id) {
        return null;
    }

    return (
        <nav className="sb-topnav navbar navbar-expand admin-header-right">
            <div className="admin-header-content" ref={dropdownRef}>
                <div className="admin-user-info" onClick={handleDropdownToggle}>
                    <div className="admin-user-details">
                        <div className="admin-user-name">
                            {user.firstName || ''} {user.lastName || ''}
                        </div>
                        <div className="admin-user-email">{user.email || ''}</div>
                    </div>
                    <div className="admin-user-avatar">
                        {user.image ? (
                            <img src={`data:image/jpeg;base64,${user.image}`} alt="Avatar" />
                        ) : (
                            <div className="avatar-placeholder">
                                {(user.firstName?.[0] || 'A')}{(user.lastName?.[0] || 'D')}
                            </div>
                        )}
                    </div>
                    <i className={`fas fa-chevron-down dropdown-arrow ${showDropdown ? 'open' : ''}`}></i>
                </div>
                
                {showDropdown && (
                    <div className="admin-dropdown-menu">
                        <Link 
                            to={`/admin/infor/${user.id}`} 
                            className="dropdown-item"
                            onClick={handleMenuItemClick}
                        >
                            <i className="fas fa-user"></i>
                            Thông tin tài khoản
                        </Link>
                        <Link 
                            to={`/admin/change-password/${user.id}`} 
                            className="dropdown-item"
                            onClick={handleMenuItemClick}
                        >
                            <i className="fas fa-shield-alt"></i>
                            Bảo mật
                        </Link>
                        <hr className="dropdown-divider" />
                        <button 
                            type="button"
                            className="dropdown-item" 
                            style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', padding: '8px 16px', cursor: 'pointer' }}
                            onClick={() => {
                                handleMenuItemClick();
                                handleLogout();
                            }}
                        >
                            <i className="fas fa-sign-out-alt"></i>
                            Đăng xuất
                        </button>
                    </div>
                )}
            </div>
        </nav>
    )
}

export default Header;