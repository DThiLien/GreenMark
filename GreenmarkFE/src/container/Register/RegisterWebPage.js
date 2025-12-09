import React from "react";
import { useState } from 'react';
import { toast } from 'react-toastify';
import './RegisterWebPage.css';
import { createNewUser } from '../../services/userService';
import Otp from "./Otp";
import { AiOutlineEye, AiOutlineEyeInvisible } from 'react-icons/ai';
const RegisterWebPage = () => {


    const [inputValues, setInputValues] = useState({
        fullname: '', phonenumber: '', email: '', password: '', passConfirm: '', isOpen: false
    })
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const handleOnChange = event => {
        const { name, value } = event.target;
        setInputValues({ ...inputValues, [name]: value });

    };


    let handleSaveUser = async () => {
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
            setInputValues({
                fullname: '',
                phonenumber: '',
                email: '',
                password: '',
                passConfirm: '',
                isOpen: false
            })
            window.location.href = "/login"
        } else {
            toast.error(res.errMessage)
        }
    }

    return (
        <>
            {inputValues.isOpen === false &&
                <div className="box-login">
                    <div className="login-container">
                        <section id="formHolder">
                            <div className="row">
                                {/* Brand Box */}
                                <div className="col-sm-6 brand">
                                    <div className="heading">
                                        <div className="logo-section">
                                            <div className="logo-icon">G</div>
                                            <div className="logo-text">
                                                <h3>GREEN TECH FOOD</h3>
                                                <p>Organic Mart - Clean food</p>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                                {/* Form Box */}
                                <div className="col-sm-6 form">
                                    {/* Signup Form */}
                                    <div className="signup form-peice">
                                        <form className="signup-form" >
                                            <h2 className="form-title">Đăng ký</h2>
                                            
                                            <div className="form-group">
                                                <label htmlFor="fullname">Họ và tên *</label>
                                                <input 
                                                    type="text" 
                                                    name="fullname" 
                                                    onChange={(event) => handleOnChange(event)} 
                                                    id="fullname" 
                                                    className="fullname"
                                                    placeholder="Họ và tên"
                                                />
                                                <span className="error" />
                                            </div>
                                            
                                            <div className="form-group">
                                                <label htmlFor="phonenumber">Số điện thoại *</label>
                                                <div className="phone-input-wrapper">
                                                    <span className="phone-prefix">
                                                        <span className="flag-icon">🇻🇳</span>
                                                        <span className="country-code">+84</span>
                                                    </span>
                                                    <input 
                                                        type="text" 
                                                        name="phonenumber" 
                                                        onChange={(event) => handleOnChange(event)} 
                                                        id="phonenumber" 
                                                        className="phonenumber"
                                                        placeholder="Số điện thoại"
                                                    />
                                                </div>
                                                <span className="error" />
                                            </div>

                                            <div className="form-group">
                                                <label htmlFor="email">Email *</label>
                                                <input 
                                                    type="email" 
                                                    name="email" 
                                                    onChange={(event) => handleOnChange(event)} 
                                                    id="email" 
                                                    className="email"
                                                    placeholder="Email"
                                                />
                                                <span className="error" />
                                            </div>
                                            
                                            <div className="form-group password-group">
                                                <label htmlFor="password">Mật khẩu *</label>
                                                <div className="password-input-wrapper">
                                                    <input 
                                                        type={showPassword ? "text" : "password"} 
                                                        name="password" 
                                                        onChange={(event) => handleOnChange(event)} 
                                                        id="password" 
                                                        className="password"
                                                        placeholder="Mật khẩu"
                                                    />
                                                    <span 
                                                        className="password-toggle" 
                                                        onClick={() => setShowPassword(!showPassword)}
                                                    >
                                                        {showPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
                                                    </span>
                                                </div>
                                                <span className="error" />
                                            </div>
                                            
                                            <div className="form-group password-group">
                                                <label htmlFor="passwordCon">Xác nhận mật khẩu *</label>
                                                <div className="password-input-wrapper">
                                                    <input 
                                                        type={showConfirmPassword ? "text" : "password"} 
                                                        name="passConfirm" 
                                                        onChange={(event) => handleOnChange(event)}
                                                        id="passConfirm" 
                                                        className="passConfirm"
                                                        placeholder="Xác nhận mật khẩu"
                                                    />
                                                    <span 
                                                        className="password-toggle" 
                                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    >
                                                        {showConfirmPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
                                                    </span>
                                                </div>
                                                <span className="error" />
                                            </div>
                                            
                                            <div className="CTA">
                                                <button 
                                                    type="button" 
                                                    onClick={() => handleSaveUser()} 
                                                    className="btn-register"
                                                >
                                                    Đăng ký ngay!
                                                </button>
                                                <div className="login-link">
                                                    <span>Bạn đã có tài khoản? </span>
                                                    <a href="/login" style={{ cursor: 'pointer' }}>Đăng nhập ngay!</a>
                                                </div>
                                            </div>
                                        </form>
                                    </div>{/* End Signup Form */}
                                </div>
                            </div>
                        </section>

                    </div>


                </div>
            }


            {inputValues.isOpen === true &&
                <Otp dataUser={inputValues.dataUser} />
            }
        </>
    )

}
export default RegisterWebPage;