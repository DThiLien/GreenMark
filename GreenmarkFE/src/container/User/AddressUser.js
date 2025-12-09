import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { FaPlus, FaTrash } from 'react-icons/fa';
import { getAllAddressUserByUserIdService, createNewAddressUserrService, deleteAddressUserService, editAddressUserService } from '../../services/userService';
import AddressUsersModal from '../ShopCart/AdressUserModal';
import './AddressUser.scss';
function AddressUser(props) {

    const [dataAddressUser, setdataAddressUser] = useState([])
    const [addressUserId, setaddressUserId] = useState('')
    const [isOpenModalAddressUser, setisOpenModalAddressUser] = useState(false)
    
    useEffect(() => {
        let userId = props.id
        if (userId) {
            let fetchDataAddress = async () => {
                try {
                    let res = await getAllAddressUserByUserIdService(userId)
                    if (res && res.errCode === 0) {
                        setdataAddressUser(res.data || [])
                    } else {
                        setdataAddressUser([])
                    }
                } catch (error) {
                    console.error('Error fetching addresses:', error)
                    setdataAddressUser([])
                }
            }
            fetchDataAddress()
        } else {
            setdataAddressUser([])
        }
    }, [props.id])
    let sendDataFromModalAddress = async (data) => {
        setisOpenModalAddressUser(false)
        setaddressUserId('')
        if (data.isActionUpdate === false) {
            let res = await createNewAddressUserrService({
                shipName: data.shipName,
                shipAdress: data.shipAdress,
                shipEmail: data.shipEmail,
                shipPhonenumber: data.shipPhonenumber,
                userId: props.id,

            })
            if (res && res.errCode === 0) {
                toast.success("Thêm địa chỉ thành công !")
                let res = await getAllAddressUserByUserIdService(props.id)
                if (res && res.errCode === 0) {
                    setdataAddressUser(res.data)
                }
            } else {
                toast.error(res.errMessage)
            }
        } else {
            let res = await editAddressUserService({
                id: data.id,
                shipName: data.shipName,
                shipAdress: data.shipAdress,
                shipEmail: data.shipEmail,
                shipPhonenumber: data.shipPhonenumber,
                userId: props.id,
            })
            if (res && res.errCode === 0) {
                toast.success("Cập nhật địa chỉ thành công !")
                let res = await getAllAddressUserByUserIdService(props.id)
                if (res && res.errCode === 0) {
                    setdataAddressUser(res.data)
                }
            } else {
                toast.error(res.errMessage)
            }
        }

    }
    let closeModaAddressUser = () => {
        setisOpenModalAddressUser(false)
        setaddressUserId('')
    }
    let handleOpenAddressUserModal = async () => {

        setisOpenModalAddressUser(true)
    }
    let handleDeleteAddress = async (id) => {

        let res = await deleteAddressUserService({
            data: {
                id: id,
            }
        })
        if (res && res.errCode === 0) {
            toast.success("Xóa địa chỉ user thành công")
            let res = await getAllAddressUserByUserIdService(props.id)
            if (res && res.errCode === 0) {
                setdataAddressUser(res.data)

            }
        } else {
            toast.error("Xóa địa chỉ user thất bại")
        }
    }
    let handleEditAddress = (id) => {
        setaddressUserId(id)
        setisOpenModalAddressUser(true)
    }
    return (
        <div className="col-md-9">
            <div className="address-page-container">
                <div className="address-header">
                    <h2 className="address-title-header">Địa chỉ nhận hàng</h2>
                    <button 
                        onClick={() => handleOpenAddressUserModal()} 
                        className="btn-add-address"
                    >
                        <FaPlus className="add-icon" />
                        <span>Thêm địa chỉ mới</span>
                    </button>
                </div>
                
                <div className="address-list">
                    {dataAddressUser && dataAddressUser.length > 0 ? (
                        dataAddressUser.map((item, index) => {
                            const isDefault = index === 0; // First address is default
                            const phoneDisplay = item.shipPhonenumber 
                                ? `(84) ${item.shipPhonenumber}` 
                                : '';
                            
                            return (
                                <div 
                                    key={item.id} 
                                    className={`address-card ${isDefault ? 'address-card-default' : ''}`}
                                >
                                    <div className="address-info">
                                        <div className="address-contact">
                                            <span className="address-name">{item.shipName}</span>
                                            {phoneDisplay && (
                                                <>
                                                    <span className="address-separator">|</span>
                                                    <span className="address-phone">{phoneDisplay}</span>
                                                </>
                                            )}
                                        </div>
                                        <div className="address-details">
                                            {item.shipAdress}
                                        </div>
                                        {isDefault && (
                                            <div className="address-default-label">
                                                Địa chỉ mặc định
                                            </div>
                                        )}
                                    </div>
                                    <div className="address-actions">
                                        <button 
                                            onClick={() => handleEditAddress(item.id)} 
                                            className="btn-update"
                                        >
                                            Cập nhật
                                        </button>
                                        <button 
                                            onClick={() => handleDeleteAddress(item.id)} 
                                            className="btn-delete"
                                        >
                                            <FaTrash className="delete-icon" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="no-addresses">
                            <p>Bạn chưa có địa chỉ nào</p>
                        </div>
                    )}
                </div>
            </div>
            <AddressUsersModal 
                addressUserId={addressUserId} 
                sendDataFromModalAddress={sendDataFromModalAddress} 
                isOpenModal={isOpenModalAddressUser} 
                closeModaAddressUser={closeModaAddressUser} 
            />
        </div>
    );
}

export default AddressUser;

