import React from "react";
import { useEffect, useState } from 'react';
import './ChangePassword.scss';
import { handleChangePassword } from '../../../services/userService';
import { toast } from "react-toastify";
import { useParams } from "react-router-dom";
import { FaRegSave } from "react-icons/fa";

const ChangePassword = () => {
    const { id } = useParams()
    const [inputValues, setInputValues] = useState({
        newpassword: '', confirmpassword: '', oldpassword: ''
    });
    const [showPassword, setShowPassword] = useState({
        oldpassword: false,
        newpassword: false,
        confirmpassword: false
    });

    const togglePasswordVisibility = (field) => {
        setShowPassword(prev => ({
            ...prev,
            [field]: !prev[field]
        }));
    };

    const handleOnChange = event => {
        const { name, value } = event.target;
        setInputValues({ ...inputValues, [name]: value });
    };
    let handleSavePassword = async () => {
        if (!inputValues.newpassword || !inputValues.confirmpassword || !inputValues.oldpassword) {
            toast.error("Không được để thông tin trống")
        }
        else if (inputValues.newpassword !== inputValues.confirmpassword) {
            toast.error("Mật khẩu nhập lại không trùng khớp !")
        }
        else {
            let res = await handleChangePassword({
                id: id,
                password: inputValues.confirmpassword,
                oldpassword: inputValues.oldpassword
            })
            if (res && res.errCode === 0) {
                toast.success("Đổi mật khẩu thành công")
                setInputValues({ ...inputValues, ["newpassword"]: '', ["confirmpassword"]: '', ["oldpassword"]: '' })
            } else {
                toast.error(res.errMessage)
            }
        }
    }
    return (
        <div className="container">
            <div className="container-fluid px-4">
                <div className="card mb-4">
                    <div className="card-header">
                        <p>Vui lòng không cung cấp mật khẩu tài khoản cho bất kỳ ai.</p>
                        <p>Mật khẩu mới phải có ít nhất 8 ký tự bao gồm:</p>
                        <li>Ít nhất 8 ký tự</li>
                        <li>Ít nhất 1 chữ hoa</li>
                        <li>Ít nhất 1 số</li>
                        <li>Ít nhất 1 ký tự đặc biệt</li>
                    </div>
                    <div className="card-body">
                        <form>
                            <div className="form-group col-6">
                                <label htmlFor="exampleInputEmail1">Mật khẩu cũ</label>
                                <input type="password" value={inputValues.oldpassword} name="oldpassword" onChange={(event) => handleOnChange(event)} className="form-control" id="exampleInputEmail1" aria-describedby="emailHelp" />

                            </div>
                            <div className="form-group col-6">
                                <label htmlFor="exampleInputEmail1">Mật khẩu mới</label>
                                <input type="password" value={inputValues.newpassword} name="newpassword" onChange={(event) => handleOnChange(event)} className="form-control" id="exampleInputEmail1" aria-describedby="emailHelp" />

                            </div>
                            <div className="form-group col-6">
                                <label htmlFor="exampleInputPassword1">Nhập lại mật khẩu</label>
                                <input type="password" value={inputValues.confirmpassword} name="confirmpassword" onChange={(event) => handleOnChange(event)} className="form-control" id="exampleInputPassword1" />
                            </div>

                            <button onClick={() => handleSavePassword()} type="button" className="main_btn">
                                <FaRegSave className="icon_save" /> Lưu thay đổi</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ChangePassword;