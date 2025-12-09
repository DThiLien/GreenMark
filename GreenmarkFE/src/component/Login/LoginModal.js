import React from "react";
import { useState } from 'react';
import { toast } from 'react-toastify';
import './LoginModal.css';
import { FacebookLoginButton, GoogleLoginButton } from "react-social-login-buttons";
import { handleLoginService, checkPhonenumberEmail, createNewUser } from '../../services/userService';
import { authentication } from "../../utils/firebase";
import { signInWithPopup, FacebookAuthProvider, GoogleAuthProvider } from 'firebase/auth'
import { AiOutlineEye, AiOutlineEyeInvisible, AiOutlineClose } from 'react-icons/ai';

const LoginModal = ({ isOpen, onClose, onLoginSuccess }) => {
    const [isRegisterMode, setIsRegisterMode] = useState(false);
    const [inputValues, setInputValues] = useState({
        email: '', password: '', lastName: '', phonenumber: '', fullname: '', passConfirm: '', isOpen: false, dataUser: {}
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [rememberAccount, setRememberAccount] = useState(false);

    const handleOnChange = event => {
        const { name, value } = event.target;
        setInputValues({ ...inputValues, [name]: value });
    };

    let handleLogin = async () => {
        const element = document.querySelector('.login-form');
        if (element) {
            element.addEventListener('submit', event => {
                event.preventDefault();
            });
        }
        let res = await handleLoginService({
            email: inputValues.email,
            password: inputValues.password
        })

        if (res && res.errCode === 0) {
            localStorage.setItem("userData", JSON.stringify(res.user))
            localStorage.setItem("token", JSON.stringify(res.accessToken))
            if (onLoginSuccess) {
                onLoginSuccess(res.user);
            }
            onClose();
            if (res.user.roleId === "R1" || res.user.roleId === "R4") {
                window.location.href = "/admin"
            } else {
                window.location.reload();
            }
        } else {
            toast.error(res.errMessage)
        }
    }

    let handleLoginSocial = async (email) => {
        const element = document.querySelector('.login-form');
        if (element) {
            element.addEventListener('submit', event => {
                event.preventDefault();
            });
        }
        let res = await handleLoginService({
            email: email,
            password: inputValues.password
        })

        if (res && res.errCode === 0) {
            localStorage.setItem("userData", JSON.stringify(res.user))
            localStorage.setItem("token", JSON.stringify(res.accessToken))
            if (onLoginSuccess) {
                onLoginSuccess(res.user);
            }
            onClose();
            if (res.user.roleId === "R1" || res.user.roleId === "R4") {
                window.location.href = "/admin"
            } else {
                window.location.reload();
            }
        } else {
            toast.error(res.errMessage)
        }
    }

    const getBase64FromUrl = async (url) => {
        const data = await fetch(url);
        const blob = await data.blob();
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = () => {
                const base64data = reader.result;
                resolve(base64data);
            }
        });
    }

    let signInwithFacebook = () => {
        const provider = new FacebookAuthProvider()
        signInWithPopup(authentication, provider)
            .then((re) => {
                LoginWithSocial(re)
            })
            .catch((err) => {
                console.log(err.message)
            })
    }

    let LoginWithSocial = async (re) => {
        let res = await checkPhonenumberEmail({
            phonenumber: re.user.providerData[0].phoneNumber,
            email: re.user.providerData[0].email
        })

        if (res.isCheck === true) {
            setInputValues({
                ...inputValues,
                email: re.user.providerData[0].email,
            })
            handleLoginSocial(re.user.providerData[0].email)
        } else {
            getBase64FromUrl(re.user.providerData[0].photoURL).then(async (value) => {
                let res = await createNewUser({
                    email: re.user.providerData[0].email,
                    lastName: re.user.providerData[0].displayName,
                    phonenumber: re.user.providerData[0].phoneNumber,
                    avatar: value,
                    roleId: "R2",
                    password: inputValues.password
                })
                if (res && res.errCode === 0) {
                    toast.success("Tạo tài khoản thành công")
                    handleLoginSocial(re.user.providerData[0].email)
                } else {
                    toast.error(res.errMessage)
                }
            })
        }
    }

    let signInwithGoogle = async () => {
        const provider = new GoogleAuthProvider()
        signInWithPopup(authentication, provider)
            .then(async (re) => {
                LoginWithSocial(re)
            })
            .catch((err) => {
                console.log(err.message)
            })
    }

    let handleRegister = async () => {
        // Validate password match
        if (inputValues.password !== inputValues.passConfirm) {
            toast.error("Mật khẩu xác nhận không khớp")
            return
        }
        
        // Split fullname into firstname and lastname
        const nameParts = inputValues.fullname.trim().split(' ')
        const firstName = nameParts[0] || ''
        const lastName = nameParts.slice(1).join(' ') || ''
        
        let res = await createNewUser({
            email: inputValues.email,
            password: inputValues.password,
            firstName: firstName,
            lastName: lastName,
            phonenumber: inputValues.phonenumber,
            roleId: "R2",
        })
        if (res && res.errCode === 0) {
            toast.success("Đăng ký thành công")
            // Reset form and switch to login mode
            setInputValues({
                email: '', 
                password: '', 
                lastName: '', 
                phonenumber: '', 
                fullname: '', 
                passConfirm: '', 
                isOpen: false, 
                dataUser: {}
            })
            setIsRegisterMode(false)
        } else {
            toast.error(res.errMessage)
        }
    }

    if (!isOpen) return null;

    const handleClose = () => {
        setIsRegisterMode(false);
        setInputValues({
            email: '', 
            password: '', 
            lastName: '', 
            phonenumber: '', 
            fullname: '', 
            passConfirm: '', 
            isOpen: false, 
            dataUser: {}
        });
        onClose();
    };

    return (
        <div className="modal-overlay" onClick={handleClose}>
            <div className="login-modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close-btn" onClick={handleClose}>
                    <AiOutlineClose />
                </button>
                <div className="login-card">
                    {/* Logo and Brand Section */}
                    <div className="login-header">
                        <div className="login-logo">
                            <img src="/resources/img/Logo.svg" alt="Logo" className="logo-img" />
                        </div>
                        <h3 className="login-title">{isRegisterMode ? 'Đăng ký' : 'Đăng nhập'}</h3>
                    </div>

                    {!isRegisterMode ? (
                        /* Login Form */
                        <form className="login-form" onSubmit={(e) => { e.preventDefault(); handleLogin(); }}>
                            <div className="form-group">
                                <label htmlFor="loginEmail">Địa chỉ email *</label>
                                <input 
                                    name="email" 
                                    placeholder="Email" 
                                    onChange={(event) => handleOnChange(event)} 
                                    type="email" 
                                    id="loginEmail" 
                                    required 
                                />
                            </div>
                            
                            <div className="form-group password-group">
                                <label htmlFor="loginPassword">Mật khẩu *</label>
                                <div className="password-input-wrapper">
                                    <input 
                                        name="password" 
                                        placeholder="Mật khẩu" 
                                        onChange={(event) => handleOnChange(event)} 
                                        type={showPassword ? "text" : "password"} 
                                        id="loginPassword" 
                                        required 
                                    />
                                    <span 
                                        className="password-toggle" 
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
                                    </span>
                                </div>
                            </div>

                            <div className="form-options">
                                <div className="remember-account">
                                    <label className="toggle-switch">
                                        <input 
                                            type="checkbox" 
                                            checked={rememberAccount}
                                            onChange={(e) => setRememberAccount(e.target.checked)}
                                        />
                                        <span className="toggle-slider"></span>
                                    </label>
                                    <span className="remember-text">Nhớ tài khoản</span>
                                </div>
                                <button type="button" className="forgot-password" style={{background:'none', border:'none', padding:0, color:'inherit', textDecoration:'underline', cursor:'pointer'}}>Quên mật khẩu?</button>
                            </div>

                            <button type="submit" className="login-button">
                                Đăng nhập ngay!
                            </button>

                            <div className="social-login">
                                <FacebookLoginButton 
                                    text="Đăng nhập với Facebook" 
                                    iconSize="25px" 
                                    style={{ width: "100%", height: "40px", fontSize: "16px", marginBottom: "10px" }} 
                                    onClick={() => signInwithFacebook()} 
                                />
                                <GoogleLoginButton 
                                    text="Đăng nhập với Google" 
                                    iconSize="25px" 
                                    style={{ width: "100%", height: "40px", fontSize: "16px" }} 
                                    onClick={() => signInwithGoogle()} 
                                />
                            </div>

                            <div className="register-link">
                                <span>Chưa có tài khoản? </span>
                                <button 
                                    type="button" 
                                    onClick={(e) => { 
                                        e.preventDefault(); 
                                        setInputValues({
                                            email: '', 
                                            password: '', 
                                            lastName: '', 
                                            phonenumber: '', 
                                            fullname: '', 
                                            passConfirm: '', 
                                            isOpen: false, 
                                            dataUser: {}
                                        });
                                        setIsRegisterMode(true); 
                                    }}
                                    style={{background:'none', border:'none', padding:0, color:'#166534', textDecoration:'none', cursor:'pointer', fontWeight:'600'}}
                                >
                                    Đăng ký ngay
                                </button>
                            </div>
                        </form>
                    ) : (
                        /* Register Form */
                        <form className="login-form" onSubmit={(e) => { e.preventDefault(); handleRegister(); }}>
                            <div className="form-group">
                                <label htmlFor="registerFullname">Họ và tên *</label>
                                <input 
                                    name="fullname" 
                                    placeholder="Họ và tên" 
                                    onChange={(event) => handleOnChange(event)} 
                                    type="text" 
                                    id="registerFullname" 
                                    required 
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="registerPhone">Số điện thoại *</label>
                                <div className="phone-input-wrapper" style={{ display: 'flex', alignItems: 'center', border: '1px solid #e5e5e5', borderRadius: '8px', overflow: 'hidden' }}>
                                    <div className="phone-prefix" style={{ padding: '12px 15px', background: '#f5f5f5', borderRight: '1px solid #e5e5e5', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <span style={{ fontSize: '16px' }}>🇻🇳</span>
                                        <span style={{ fontSize: '15px', color: '#333' }}>+84</span>
                                    </div>
                                    <input 
                                        name="phonenumber" 
                                        placeholder="Số điện thoại" 
                                        onChange={(event) => handleOnChange(event)} 
                                        type="tel" 
                                        id="registerPhone" 
                                        style={{ border: 'none', flex: 1, padding: '12px 15px' }}
                                        required 
                                    />
                                </div>
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="registerEmail">Địa chỉ email *</label>
                                <input 
                                    name="email" 
                                    placeholder="Email" 
                                    onChange={(event) => handleOnChange(event)} 
                                    type="email" 
                                    id="registerEmail" 
                                    required 
                                />
                            </div>
                            
                            <div className="form-group password-group">
                                <label htmlFor="registerPassword">Mật khẩu *</label>
                                <div className="password-input-wrapper">
                                    <input 
                                        name="password" 
                                        placeholder="Mật khẩu" 
                                        onChange={(event) => handleOnChange(event)} 
                                        type={showPassword ? "text" : "password"} 
                                        id="registerPassword" 
                                        required 
                                    />
                                    <span 
                                        className="password-toggle" 
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
                                    </span>
                                </div>
                            </div>

                            <div className="form-group password-group">
                                <label htmlFor="registerConfirmPassword">Xác nhận mật khẩu *</label>
                                <div className="password-input-wrapper">
                                    <input 
                                        name="passConfirm" 
                                        placeholder="Xác nhận mật khẩu" 
                                        onChange={(event) => handleOnChange(event)} 
                                        type={showConfirmPassword ? "text" : "password"} 
                                        id="registerConfirmPassword" 
                                        required 
                                    />
                                    <span 
                                        className="password-toggle" 
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    >
                                        {showConfirmPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
                                    </span>
                                </div>
                            </div>

                            <button type="submit" className="login-button">
                                Đăng ký ngay!
                            </button>

                            <div className="register-link">
                                <span>Bạn đã có tài khoản? </span>
                                <button 
                                    type="button" 
                                    onClick={(e) => { 
                                        e.preventDefault(); 
                                        setInputValues({
                                            email: '', 
                                            password: '', 
                                            lastName: '', 
                                            phonenumber: '', 
                                            fullname: '', 
                                            passConfirm: '', 
                                            isOpen: false, 
                                            dataUser: {}
                                        });
                                        setIsRegisterMode(false); 
                                    }}
                                    style={{background:'none', border:'none', padding:0, color:'#166534', textDecoration:'none', cursor:'pointer', fontWeight:'600'}}
                                >
                                    Đăng nhập ngay!
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LoginModal;





