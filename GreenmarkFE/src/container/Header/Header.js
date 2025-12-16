import React from 'react';
import { useEffect, useState,useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { getItemCartStart } from '../../action/ShopCartAction'
import {listRoomOfUser, getDetailUserById} from '../../services/userService';
import './Header.scss';
import socketIOClient from "socket.io-client";
import { AiOutlineSearch, AiOutlineBell, AiOutlineShoppingCart, AiOutlineUser, AiOutlineUser as AiUser, AiOutlineLogout } from 'react-icons/ai';
import { FaChevronDown } from 'react-icons/fa';
import { BsCardText, BsGeoAlt, BsBag, BsShieldLock } from 'react-icons/bs';
import LoginModal from '../../component/Login/LoginModal';
import { useFetchAllcode } from '../customize/fetch';

require('dotenv').config();
const Header = props => {
    const [quantityMessage, setquantityMessage] = useState('')
    const [user, setUser] = useState({})
    const [userDetail, setUserDetail] = useState(null)
    const [showUserDropdown, setShowUserDropdown] = useState(false)
    const [showLoginModal, setShowLoginModal] = useState(false)
    const [showProductDropdown, setShowProductDropdown] = useState(false)
    const { data: categories } = useFetchAllcode('CATEGORY')
    const dispatch = useDispatch()
    let dataCart = useSelector(state => state.shopcart.listCartItem)
    const host = process.env.REACT_APP_BACKEND_URL;
    const socketRef = useRef();
    const userDropdownRef = useRef(null);



    useEffect(() => {
        const userData = JSON.parse(localStorage.getItem('userData'));
        setUser(userData)
        
        if (userData) {
            dispatch(getItemCartStart(userData.id))
            fetchUserDetail(userData.id)
            
            // Try to connect socket.io with error handling
            try {
                if (host) {
                    socketRef.current = socketIOClient.connect(host, {
                        reconnection: true,
                        reconnectionDelay: 1000,
                        reconnectionAttempts: 5,
                        timeout: 20000,
                        transports: ['websocket', 'polling']
                    })
                    
                    socketRef.current.on('connect', () => {
                        console.log('Socket.io connected')
                    })
                    
                    socketRef.current.on('connect_error', (error) => {
                        console.warn('Socket.io connection error:', error.message)
                    })
                    
                    socketRef.current.on('getId', () => {
                        // Socket ID received, but not stored as it's not used
                    })
                    
                    fetchListRoom(userData.id)
        
                    socketRef.current.on('sendDataServer', dataGot => {
                        fetchListRoom(userData.id)
                    })
                    
                    socketRef.current.on('loadRoomServer', dataGot => {
                        fetchListRoom(userData.id)
                    })
                }
            } catch (error) {
                console.warn('Socket.io initialization error:', error.message)
            }
            
            return () => {
                if (socketRef.current) {
                    socketRef.current.disconnect();
                }
            };
        }
       
    }, [dispatch, host])

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
                setShowUserDropdown(false);
            }
        };

        if (showUserDropdown) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showUserDropdown]);

    let fetchUserDetail = async (userId) => {
        try {
            let res = await getDetailUserById(userId);
            if (res && res.errCode === 0) {
                setUserDetail(res.data);
            }
        } catch (error) {
            console.error('Error fetching user detail:', error);
        }
    }

    let handleLogout = () => {
        localStorage.removeItem("userData");
        localStorage.removeItem("token");
        setShowUserDropdown(false);
        setUser({});
        setUserDetail(null);
        window.location.reload();
    }

    let handleLoginSuccess = (userData) => {
        setUser(userData);
        if (userData && userData.id) {
            fetchUserDetail(userData.id);
            dispatch(getItemCartStart(userData.id));
        }
    }
    let scrollHeader = () => {
        window.addEventListener("scroll", function () {
            var headerTop = document.querySelector(".header-top");
            var mainMenu = document.querySelector(".main_menu");
            var body = document.body;
            if (headerTop && mainMenu && body) {
                const shouldSticky = window.scrollY > 0;
                headerTop.classList.toggle("sticky", shouldSticky);
                mainMenu.classList.toggle("sticky", shouldSticky);
                // Add padding to body to prevent content overlap when header is sticky
                if (shouldSticky) {
                    body.style.paddingTop = "145px"; // 85px (header-top) + 60px (main_menu)
                } else {
                    body.style.paddingTop = "0";
                }
            }
        })
    }
    let fetchListRoom = async(userId) =>{
        let res = await listRoomOfUser(userId)
        if(res && res.errCode === 0 ){
          
            let count = 0;
            if(res.data && res.data.length> 0 && res.data[0].messageData && res.data[0].messageData.length > 0){
                res.data[0].messageData.forEach((item) =>{
                    if(item.unRead === 1 && item.userId !== userId) count = count +1;
                  })
            }
           
            setquantityMessage(count)
        }
       
      }
    scrollHeader()

    return (
        <header className="header_area">
            {/* Top Section: Logo, Search, Language, Icons */}
            <div className="header-top">
                <div className="container">
                    <div className="header-top-content">
                        {/* Logo and Brand Name */}
                        <NavLink to="/" className="header-logo-section">
                            <img src="/resources/img/Logo.png" alt="Logo" className="header-logo-img" />
                            
                        </NavLink>

                        {/* Search Bar */}
                        <div className="header-search">
                            <AiOutlineSearch className="search-icon" />
                            <input 
                                type="text" 
                                placeholder="Tìm kiếm" 
                                className="search-input"
                            />
                        </div>

                        {/* Language Selector */}
                        <div className="header-language dropdown">
                            <div className="language-selector">
                                <img 
                                    src="../../resources/img/FlagVN.png" 
                                    alt="Vietnam flag" 
                                    className="flag-icon"
                                />
                                <span className="language-text">VIE</span>
                                <FaChevronDown className="chevron-icon" />
                            </div>
                            <div className="language-dropdown-menu">
                                <div className="language-option active">
                                    <img 
                                        src="../../resources/img/FlagVN.png" 
                                        alt="Vietnam flag" 
                                        className="flag-icon"
                                    />
                                    <span>VIE</span>
                                </div>
                                <div className="language-option">
                                    <img 
                                        src="https://flagcdn.com/w20/gb.png" 
                                        alt="UK flag" 
                                        className="flag-icon"
                                    />
                                    <span>EN</span>
                                </div>
                            </div>
                        </div>

                        {/* User Icons */}
                        <div className="header-icons">
                            <Link to={"/user/messenger"} className="header-icon">
                                <AiOutlineBell />
                                {quantityMessage > 0 && (
                                    <span className="icon-badge">{quantityMessage}</span>
                                )}
                            </Link>
                            <Link to={"/shopcart"} className="header-icon">
                                <AiOutlineShoppingCart />
                                {dataCart && dataCart.length > 0 && (
                                    <span className="icon-badge">{dataCart.length}</span>
                                )}
                            </Link>
                            {user && user.id ? (
                                <div 
                                    className="header-icon user-avatar-container" 
                                    ref={userDropdownRef}
                                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                                >
                                    {userDetail && userDetail.image ? (
                                        <img 
                                            src={userDetail.image} 
                                            alt="User avatar" 
                                            className="user-avatar-img"
                                        />
                                    ) : (
                                        <AiOutlineUser />
                                    )}
                                    {showUserDropdown && (
                                        <div className="user-dropdown">
                                            <Link 
                                                to={`/user/detail/${user.id}`}
                                                className="dropdown-item"
                                                onClick={() => setShowUserDropdown(false)}
                                            >
                                                <AiUser className="dropdown-icon" />
                                                <span>Thông tin cá nhân</span>
                                            </Link>
                                            <Link 
                                                to={`/user/store-voucher/${user.id}`}
                                                className="dropdown-item"
                                                onClick={() => setShowUserDropdown(false)}
                                            >
                                                <BsCardText className="dropdown-icon" />
                                                <span>Kho Voucher</span>
                                            </Link>
                                            <Link 
                                                to={`/user/address/${user.id}`}
                                                className="dropdown-item"
                                                onClick={() => setShowUserDropdown(false)}
                                            >
                                                <BsGeoAlt className="dropdown-icon" />
                                                <span>Địa chỉ</span>
                                            </Link>
                                            <Link 
                                                to={`/user/order/${user.id}`}
                                                className="dropdown-item"
                                                onClick={() => setShowUserDropdown(false)}
                                            >
                                                <BsBag className="dropdown-icon" />
                                                <span>Đơn hàng của tôi</span>
                                            </Link>
                                            <Link 
                                                to={`/user/changepassword/${user.id}`}
                                                className="dropdown-item"
                                                onClick={() => setShowUserDropdown(false)}
                                            >
                                                <BsShieldLock className="dropdown-icon" />
                                                <span>Bảo mật tài khoản</span>
                                            </Link>
                                            <div 
                                                className="dropdown-item logout-item"
                                                onClick={handleLogout}
                                            >
                                                <AiOutlineLogout className="dropdown-icon" />
                                                <span>Đăng xuất</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div 
                                    className="header-icon"
                                    onClick={() => setShowLoginModal(true)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <AiOutlineUser />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Section: Navigation Bar */}
            <div className="main_menu">
                <div className="container">
                    <nav className="navbar navbar-expand-lg navbar-light w-100">
                        <button 
                            className="navbar-toggler" 
                            type="button" 
                            data-toggle="collapse"
                            data-target="#navbarSupportedContent" 
                            aria-controls="navbarSupportedContent"
                            aria-expanded="false" 
                            aria-label="Toggle navigation"
                        >
                            <span className="icon-bar" />
                            <span className="icon-bar" />
                            <span className="icon-bar" />
                        </button>
                        <div className="collapse navbar-collapse offset w-100" id="navbarSupportedContent">
                            <ul className="nav navbar-nav center_nav">
                                <li className="nav-item">
                                    <NavLink 
                                        exact 
                                        to="/" 
                                        className="nav-link"
                                        activeClassName="selected" 
                                        activeStyle={{ color: '#166534' }}
                                    >
                                        Trang chủ
                                    </NavLink>
                                </li>
                                <li 
                                    className="nav-item dropdown"
                                    onMouseEnter={() => setShowProductDropdown(true)}
                                    onMouseLeave={() => setShowProductDropdown(false)}
                                >
                                    <NavLink 
                                        to="/shop" 
                                        className="nav-link dropdown-toggle"
                                        activeClassName="selected" 
                                        activeStyle={{ color: '#166534' }}
                                        onClick={() => {
                                            // Navigate to shop page showing all products
                                            setShowProductDropdown(false);
                                        }}
                                    >
                                        Sản phẩm
                                        <FaChevronDown className="dropdown-chevron" />
                                    </NavLink>
                                    {showProductDropdown && categories && categories.length > 0 && (
                                        <div className="product-dropdown-menu">
                                            {categories.map((category, index) => {
                                                // Convert base64 to data URL for image display
                                                const getCategoryImage = () => {
                                                    if (category.image) {
                                                        // Check if it's already a data URL
                                                        if (typeof category.image === 'string' && category.image.startsWith('data:image/')) {
                                                            return category.image;
                                                        }
                                                        // Convert base64 string to data URL
                                                        return `data:image/png;base64,${category.image}`;
                                                    }
                                                    return null;
                                                };
                                                
                                                // Determine navigation path
                                                const getCategoryPath = () => {
                                                    if (category.code === 'ALL') {
                                                        return '/shop';
                                                    }
                                                    return `/shop/category/${category.code}`;
                                                };
                                                
                                                return (
                                                    <Link 
                                                        key={index}
                                                        to={getCategoryPath()}
                                                        className="dropdown-category-item"
                                                        onClick={() => setShowProductDropdown(false)}
                                                    >
                                                        <div className="category-image-container">
                                                            {getCategoryImage() ? (
                                                                <img 
                                                                    src={getCategoryImage()} 
                                                                    alt={category.value || category.name}
                                                                    className="category-image"
                                                                />
                                                            ) : (
                                                                <div className="category-image-placeholder">
                                                                    <span>{category.value ? category.value.charAt(0) : '?'}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <span className="category-name">{category.value || category.name}</span>
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    )}
                                </li>   
                                <li className="nav-item">
                                    <NavLink 
                                        to="/blog" 
                                        className="nav-link"
                                        activeClassName="selected" 
                                        activeStyle={{ color: '#166534' }}
                                    >
                                        Tin tức
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink 
                                        to="/about" 
                                        className="nav-link" 
                                        activeClassName="selected" 
                                        activeStyle={{ color: '#166534' }}
                                    >
                                        Giới thiệu
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink 
                                        to="/contact" 
                                        className="nav-link" 
                                        activeClassName="selected" 
                                        activeStyle={{ color: '#166534' }}
                                    >
                                        Liên hệ với chúng tôi
                                    </NavLink>
                                </li>
                            </ul>
                        </div>
                    </nav>
                </div>
            </div>
            <LoginModal 
                isOpen={showLoginModal} 
                onClose={() => setShowLoginModal(false)}
                onLoginSuccess={handleLoginSuccess}
            />
        </header>


    );
};

export default Header;