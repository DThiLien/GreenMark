import React from 'react';
import { useEffect, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import DatePicker from '../../component/input/DatePicker';
import GenderDropdown from '../../component/input/GenderDropdown';
import moment from 'moment'
import { getDetailUserById, UpdateUserService, handleSendVerifyEmail } from '../../services/userService';
import { useFetchAllcode } from '../../container/customize/fetch';
import CommonUtils from '../../utils/CommonUtils';
import Lightbox from 'react-image-lightbox';
import 'react-image-lightbox/style.css';
import './DetailUserPage.scss';

function DetailUserPage(props) {
    const { id } = useParams();
    const [birthday, setbirthday] = useState('');
    const [isChangeDate, setisChangeDate] = useState(false)
    const [inputValues, setInputValues] = useState({
        firstName: '', lastName: '', fullname: '', address: '', phonenumber: '', genderId: '', dob: '', roleId: '', email: '', image: '', isActiveEmail: '', imageReview: '', isOpen: false, country: 'Việt Nam'
    });
    useEffect(() => {

        let fetchUser = async () => {
            let res = await getDetailUserById(id)
            if (res && res.errCode === 0) {
                setStateUser(res.data)
            }
        }
        fetchUser();

    }, [id])

    let setStateUser = (data) => {
        const fullname = `${data.firstName || ''} ${data.lastName || ''}`.trim();
        // Get genderId - check both nested structure (genderData.code) and flat structure (genderId)
        // When using raw: false with get({ plain: true }), structure should be genderData.code
        let genderId = '';
        if (data.genderData && data.genderData.code) {
            genderId = String(data.genderData.code);
        } else if (data.genderId) {
            genderId = String(data.genderId);
        }
        // Ensure genderId is never null or undefined
        genderId = genderId || '';
        
        setInputValues({
            ...inputValues,
            ["firstName"]: data.firstName || '',
            ["lastName"]: data.lastName || '',
            ["fullname"]: fullname,
            ["address"]: data.address || '',
            ["phonenumber"]: data.phonenumber || '',
            ["genderId"]: genderId,
            ["roleId"]: data.roleId || '',
            ["email"]: data.email || '',
            ["id"]: data.id,
            ["dob"]: data.dob || '',
            ["image"]: data.image ? data.image : "https://st3.depositphotos.com/15648834/17930/v/600/depositphotos_179308454-stock-illustration-unknown-person-silhouette-glasses-profile.jpg",
            ["isActiveEmail"]: data.isActiveEmail,
            ["country"]: data.country || 'Việt Nam'
        })

        if (data.dob) {
            setbirthday(moment.unix(+data.dob / 1000).locale('vi').format('DD/MM/YYYY'))
        }
    }
    const handleOnChange = event => {
        const { name, value } = event.target;
        setInputValues({ ...inputValues, [name]: value });

    };
    let handleOnChangeDatePicker = (date) => {
        setbirthday(date[0])
        setisChangeDate(true)
    }
    let handleSaveInfor = async () => {
        // Split fullname into firstName and lastName
        const nameParts = inputValues.fullname.trim().split(' ');
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || '';
        
        let res = await UpdateUserService({
            id: id,
            firstName: firstName,
            lastName: lastName,
            address: inputValues.address,
            roleId: inputValues.roleId,
            genderId: inputValues.genderId,
            phonenumber: inputValues.phonenumber,
            dob: isChangeDate === false ? inputValues.dob : new Date(birthday).getTime(),
            image: inputValues.image
        })
        if (res && res.errCode === 0) {
            toast.success("Cập nhật người dùng thành công")

        } else {
            toast.error(res.errMessage)
        }
    }
    let handleSendEmail = async () => {
        let res = await handleSendVerifyEmail({
            id: id
        })
        if (res && res.errCode === 0) {
            toast.success("Vui lòng kiểm tra email !")
        } else {
            toast.error(res.errMessage)
        }
    }
    let handleOnChangeImage = async (event) => {
        let data = event.target.files;
        let file = data[0];
        if (file.size > 5242880) { // 5MB
            toast.error("Dung lượng file bé hơn 5Mb")
        }
        else {
            let base64 = await CommonUtils.getBase64(file);
            let objectUrl = URL.createObjectURL(file)
            setInputValues({ ...inputValues, ["image"]: base64, ["imageReview"]: objectUrl })

        }
    }
    
    let handleDeleteImage = () => {
        setInputValues({ 
            ...inputValues, 
            ["image"]: "https://st3.depositphotos.com/15648834/17930/v/600/depositphotos_179308454-stock-illustration-unknown-person-silhouette-glasses-profile.jpg",
            ["imageReview"]: null
        })
    }
    let openPreviewImage = (url) => {


        setInputValues({
            ...inputValues,
            ["isOpen"]: true,
            ["imageReview"]: url
        })

    }
    return (
        <div className="col-md-9">
            <div className="p-3 pt-2 pb-5">
                        
                        {/* Image Upload Section */}
                        <div className="row mb-4">
                            <div className="col-md-12">
                                <div className="image-upload-section" style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
                                    <div className="image-preview" style={{ width: '120px', height: '120px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e5e5e5', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5' }}>
                                        <img 
                                            src={inputValues.imageReview || inputValues.image} 
                                            alt="Preview" 
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        />
                                    </div>
                                    <div className="image-actions" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        <input 
                                            type="file" 
                                            id="previewImg" 
                                            accept=".jpg,.png,.jpeg"
                                            hidden 
                                            onChange={(event) => handleOnChangeImage(event)}
                                        />
                                        <label 
                                            htmlFor="previewImg" 
                                            className="btn-upload-image"
                                            style={{ 
                                                backgroundColor: '#166534', 
                                                color: '#fff', 
                                                borderRadius: '8px', 
                                                padding: '10px 20px', 
                                                cursor: 'pointer', 
                                                border: 'none',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                fontSize: '14px',
                                                fontWeight: '600'
                                            }}
                                        >
                                            <i className="fas fa-upload"></i> Tải ảnh mới
                                        </label>
                                        <button 
                                            type="button"
                                            onClick={handleDeleteImage}
                                            className="btn-delete-image"
                                            style={{ 
                                                backgroundColor: '#dc3545', 
                                                color: '#fff', 
                                                borderRadius: '8px', 
                                                padding: '10px 20px', 
                                                cursor: 'pointer', 
                                                border: 'none',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                fontSize: '14px',
                                                fontWeight: '600'
                                            }}
                                        >
                                            <i className="fas fa-trash"></i> Xóa
                                        </button>
                                    </div>
                                </div>
                                <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
                                    Tải lên hình ảnh với định dạng *.png, *.jpg, *.jpeg. Kích thước không quá 5Mb (600x600px)
                                </p>
                            </div>
                        </div>

                        {/* Form Fields */}
                        <div className="row mt-2">
                            <div className="col-md-6">
                                <label className="labels">Họ và tên</label>
                                <input 
                                    name="fullname" 
                                    onChange={(event) => handleOnChange(event)} 
                                    value={inputValues.fullname} 
                                    type="text" 
                                    className="form-control" 
                                    placeholder="Họ và tên"
                                />
                            </div>
                            <div className="col-md-6">
                                <label className="labels">Quốc gia</label>
                                <div className="country-select-wrapper" style={{ display: 'flex', alignItems: 'center', border: '1px solid #ced4da', borderRadius: '4px', overflow: 'hidden' }}>
                                    <span className="country-flag" style={{ padding: '8px 12px', background: '#f5f5f5', borderRight: '1px solid #ced4da', fontSize: '18px' }}>🇻🇳</span>
                                    <select 
                                        name="country" 
                                        className="form-control country-select-input" 
                                        value={inputValues.country}
                                        onChange={(event) => handleOnChange(event)}
                                        style={{ border: 'none', borderRadius: 0 }}
                                    >
                                        <option value="Việt Nam">Việt Nam</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div className="row mt-3">
                            <div className="col-md-6">
                                <label className="labels">Ngày sinh</label>
                                <DatePicker 
                                    className="form-control" 
                                    onChange={handleOnChangeDatePicker}
                                    value={birthday}
                                />
                            </div>
                            <div className="col-md-6">
                                <label className="labels">Email</label>
                                <input 
                                    name="email" 
                                    onChange={(event) => handleOnChange(event)} 
                                    type="email" 
                                    className="form-control" 
                                    value={inputValues.email}
                                    readOnly
                                    style={{ backgroundColor: '#f5f5f5' }}
                                />
                            </div>
                        </div>
                        <div className="row mt-3">
                            <div className="col-md-6">
                                <label className="labels">Số điện thoại</label>
                                <div className="phone-input-wrapper" style={{ display: 'flex', alignItems: 'center', border: '1px solid #ced4da', borderRadius: '4px', overflow: 'hidden' }}>
                                    <div className="phone-prefix" style={{ padding: '8px 12px', background: '#f5f5f5', borderRight: '1px solid #ced4da', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <span style={{ fontSize: '16px' }}>🇻🇳</span>
                                        <span style={{ fontSize: '14px', color: '#333' }}>+84</span>
                                    </div>
                                    <input 
                                        name="phonenumber" 
                                        onChange={(event) => handleOnChange(event)} 
                                        type="tel" 
                                        className="form-control" 
                                        value={inputValues.phonenumber}
                                        style={{ border: 'none', borderRadius: 0 }}
                                    />
                                </div>
                            </div>
                            <div className="col-md-6">
                                <label className="labels">Giới tính</label>
                                <GenderDropdown
                                    value={inputValues.genderId}
                                    name="genderId"
                                    onChange={handleOnChange}
                                    id="inputState"
                                    className="form-control"
                                    placeholder="Chọn giới tính"
                                />
                            </div>
                        </div>
                        <div className="row mt-3">
                            <div className="col-md-12">
                                <label className="labels">Địa chỉ</label>
                                <input 
                                    name="address" 
                                    onChange={(event) => handleOnChange(event)} 
                                    type="text" 
                                    className="form-control" 
                                    value={inputValues.address}
                                    placeholder="Địa chỉ"
                                />
                            </div>
                        </div>
                        <div onClick={() => handleSaveInfor()} className="mt-5 text-center">
                            <button className="btn btn-primary profile-button btn-gradient" type="button" style={{ padding: '12px 40px', fontSize: '16px', fontWeight: '600' }}>
                                <i className="fas fa-save" style={{ marginRight: '8px' }}></i>
                                Lưu thay đổi
                            </button>
                        </div>
                    </div>
            {
                inputValues.isOpen === true &&
                <Lightbox mainSrc={inputValues.imageReview}
                    onCloseRequest={() => setInputValues({ ...inputValues, ["isOpen"]: false })}
                />
            }
        </div>



    );
}

export default DetailUserPage;