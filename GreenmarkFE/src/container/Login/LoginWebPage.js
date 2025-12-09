import React from "react";
import { useState } from 'react';
import { toast } from 'react-toastify';
import './LoginWebPage.css';
import { FacebookLoginButton, GoogleLoginButton } from "react-social-login-buttons";
import { handleLoginService, checkPhonenumberEmail, createNewUser } from '../../services/userService';
import Otp from "./Otp";
import { authentication } from "../../utils/firebase";
import { signInWithPopup, FacebookAuthProvider, GoogleAuthProvider } from 'firebase/auth'
import { AiOutlineEye, AiOutlineEyeInvisible } from 'react-icons/ai';
const LoginWebPage = () => {

    const [inputValues, setInputValues] = useState({
        email: '', password: 'passwordsecrect', lastName: '', phonenumber: '', isOpen: false, dataUser: {}
    });
    const [showPassword, setShowPassword] = useState(false);
    const [rememberAccount, setRememberAccount] = useState(false);
    const handleOnChange = event => {
        const { name, value } = event.target;
        setInputValues({ ...inputValues, [name]: value });

    };
    let handleLogin = async () => {
        const element = document.querySelector('form');
        element.addEventListener('submit', event => {
            event.preventDefault();

        });
        let res = await handleLoginService({
            email: inputValues.email,
            password: inputValues.password
        })


        if (res && res.errCode === 0) {


            localStorage.setItem("userData", JSON.stringify(res.user))
            localStorage.setItem("token", JSON.stringify(res.accessToken))
            if (res.user.roleId === "R1" || res.user.roleId === "R4") {
                window.location.href = "/admin"

            }
            else {
                window.location.href = "/"
            }
        }
        else {
            toast.error(res.errMessage)
        }
    }
    let handleLoginSocial = async (email) => {
        const element = document.querySelector('form');
        element.addEventListener('submit', event => {
            event.preventDefault();

        });
        let res = await handleLoginService({
            email: email,
            password: inputValues.password
        })


        if (res && res.errCode === 0) {


            localStorage.setItem("userData", JSON.stringify(res.user))
            localStorage.setItem("token", JSON.stringify(res.accessToken))
            if (res.user.roleId === "R1" || res.user.roleId === "R4") {
                window.location.href = "/admin"

            }
            else {
                window.location.href = "/"
            }
        }
        else {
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

    return (
        <>
            {inputValues.isOpen === false &&
                <div className="box-login">
                    <div className="login-container">
                        <div className="login-card">
                            {/* Logo and Brand Section */}
                            <div className="login-header">
                                <div className="login-logo">
                                    <img src="/resources/img/Logo.svg" alt="Logo" className="logo-img" />
                                </div>
                                <h3 className="login-title">Đăng nhập</h3>
                            </div>

                            {/* Login Form */}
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
                                    <button type="button" className="forgot-password" style={{ background: 'none', border: 'none', color: 'inherit', textDecoration: 'underline', cursor: 'pointer' }}>Quên mật khẩu?</button>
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
                                    <a href="/register">Đăng ký ngay</a>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            }


            {inputValues.isOpen === true &&
                <Otp dataUser={inputValues.dataUser} />
            }
        </>
    )

}
export default LoginWebPage;