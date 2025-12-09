import React from 'react';
import { useEffect, useState } from 'react';
import { FaTimes } from 'react-icons/fa';
import { getDetailAddressUserByIdService } from '../../services/userService';
import { Modal, ModalHeader, ModalFooter, ModalBody, Button } from 'reactstrap';
import { toast } from 'react-toastify';
import './AdressUserModal.scss';

const AddressUsersModal = (props) => {
    const [inputValues, setInputValues] = useState({
        shipName: '', 
        shipAdress: '', 
        shipEmail: '', 
        shipPhonenumber: '', 
        isDefault: false,
        isActionUpdate: false
    });

    useEffect(() => {
        let id = props.addressUserId
        if (id && props.isOpenModal) {
            let fetchDetailAddress = async () => {
                let res = await getDetailAddressUserByIdService(id)
                if (res && res.errCode === 0) {
                    setInputValues(prev => ({
                        ...prev, 
                        ["isActionUpdate"]: true, 
                        ["shipName"]: res.data.shipName, 
                        ["shipAdress"]: res.data.shipAdress,
                        ["shipEmail"]: res.data.shipEmail, 
                        ["shipPhonenumber"]: res.data.shipPhonenumber
                    }))
                }
            }
            fetchDetailAddress()
        } else if (props.isOpenModal && !id) {
            // Get user email from localStorage
            const userData = JSON.parse(localStorage.getItem('userData'));
            const userEmail = userData?.email || '';
            
            // Reset form when opening for new address
            setInputValues({
                shipName: '', 
                shipAdress: '', 
                shipEmail: userEmail,
                shipPhonenumber: '',
                isDefault: false,
                isActionUpdate: false
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [props.isOpenModal, props.addressUserId])
    const handleOnChange = event => {
        const { name, value } = event.target;
        setInputValues({ ...inputValues, [name]: value });

    };
    let handleCloseModal = () => {
        props.closeModaAddressUser()
        setInputValues({
            shipName: '', 
            shipAdress: '', 
            shipEmail: '', 
            shipPhonenumber: '', 
            isDefault: false,
            isActionUpdate: false
        })
    }
    
    let handleSaveInfor = () => {
        // Validate required fields
        if (!inputValues.shipName || !inputValues.shipName.trim()) {
            toast.error("Vui lòng nhập đầy đủ thông tin");
            return;
        }
        
        if (!inputValues.shipPhonenumber || !inputValues.shipPhonenumber.trim()) {
            toast.error("Vui lòng nhập đầy đủ thông tin");
            return;
        }
        
        if (!inputValues.shipAdress || !inputValues.shipAdress.trim()) {
            toast.error("Vui lòng nhập đầy đủ thông tin");
            return;
        }
        
        // Always get user email from localStorage
        const userData = JSON.parse(localStorage.getItem('userData'));
        const userEmail = userData?.email || '';
        
        props.sendDataFromModalAddress({
            shipName: inputValues.shipName.trim(),
            shipAdress: inputValues.shipAdress.trim(),
            shipEmail: userEmail,
            shipPhonenumber: inputValues.shipPhonenumber.trim(),
            id: props.addressUserId,
            isActionUpdate: inputValues.isActionUpdate,
            isDefault: inputValues.isDefault
        })
        handleCloseModal();
    }



    return (
        <div className="address-modal-wrapper">
            <Modal isOpen={props.isOpenModal} className={'address-modal-container'}
                size="lg" centered
                toggle={handleCloseModal}
            >
                <div className="address-modal-header">
                    <h5 className="address-modal-title">
                        {inputValues.isActionUpdate ? 'Cập nhật địa chỉ' : 'Thêm địa chỉ mới'}
                    </h5>
                    <button 
                        onClick={handleCloseModal} 
                        type="button" 
                        className="btn-close-modal" 
                        aria-label="Close"
                    >
                        <FaTimes />
                    </button>
                </div>
                <ModalBody>
                    <div className="address-form">
                        <div className="row">
                            <div className="col-md-6 form-group">
                                <label>
                                    Họ và tên <span className="required">*</span>
                                </label>
                                <input 
                                    value={inputValues.shipName} 
                                    name="shipName" 
                                    onChange={(event) => handleOnChange(event)} 
                                    type="text" 
                                    className="form-control"
                                    placeholder="Vui lòng nhập"
                                />
                            </div>
                            <div className="col-md-6 form-group">
                                <label>
                                    Số điện thoại <span className="required">*</span>
                                </label>
                                <div className="phone-input-wrapper">
                                    <div className="phone-prefix">
                                        <span className="flag-icon">🇻🇳</span>
                                        <span className="country-code">+84</span>
                                    </div>
                                    <input 
                                        value={inputValues.shipPhonenumber} 
                                        name="shipPhonenumber" 
                                        onChange={(event) => handleOnChange(event)} 
                                        type="tel" 
                                        className="form-control phone-input"
                                        placeholder="Vui lòng nhập"
                                    />
                                </div>
                            </div>
                        </div>
                        
                        <div className="row">
                            <div className="col-md-12 form-group">
                                <label>
                                    Địa chỉ <span className="required">*</span>
                                </label>
                                <input 
                                    value={inputValues.shipAdress} 
                                    name="shipAdress" 
                                    onChange={(event) => handleOnChange(event)} 
                                    type="text" 
                                    className="form-control"
                                    placeholder="Vui lòng nhập địa chỉ"
                                />
                            </div>
                        </div>
                        
                        <div className="form-group checkbox-group">
                            <label className="checkbox-label">
                                <input 
                                    type="checkbox" 
                                    checked={inputValues.isDefault}
                                    onChange={(e) => setInputValues({...inputValues, isDefault: e.target.checked})}
                                    className="default-checkbox"
                                />
                                <span> Đặt làm địa chỉ mặc định</span>
                            </label>
                        </div>
                    </div>
                </ModalBody>
                <ModalFooter className="address-modal-footer">
                    <button
                        className="btn-add-address-submit"
                        onClick={handleSaveInfor}
                    >
                        {inputValues.isActionUpdate ? 'Cập nhật địa chỉ' : 'Thêm địa chỉ'}
                    </button>
                </ModalFooter>
            </Modal>
        </div>
    )
}
export default AddressUsersModal;