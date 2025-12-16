import React from 'react';
import { useEffect, useState } from 'react';
import { createNewUser, getDetailUserById, UpdateUserService } from '../../../services/userService';
import DatePicker from '../../../component/input/DatePicker';
import GenderDropdown from '../../../component/input/GenderDropdown';
import { toast } from 'react-toastify';
import { useParams } from "react-router-dom";
import 'react-toastify/dist/ReactToastify.css';
import { useFetchAllcode } from '../../customize/fetch';
import moment from 'moment';
const Adduser = (props) => {


    const [birthday, setbirthday] = useState('');

    const [isActionADD, setisActionADD] = useState(true)
    const [isChangeDate, setisChangeDate] = useState(false)
    const { id } = useParams();

    const [inputValues, setInputValues] = useState({
        email: '', password: '', firstName: '', lastName: '', address: '', phonenumber: '', genderId: '', roleId: '', id: '', dob: ''
    });

    let setStateUser = (data) => {
        // Get genderId from genderData.code if available, otherwise use genderId directly
        const genderId = data.genderData?.code || data.genderId || '';
        setInputValues({
            ...inputValues,
            firstName: data.firstName,
            lastName: data.lastName,
            address: data.address,
            phonenumber: data.phonenumber,
            genderId: genderId,
            roleId: data.roleId,
            email: data.email,
            id: data.id,
            dob: data.dob
        })
        setbirthday(moment.unix(+data.dob / 1000).locale('vi').format('DD/MM/YYYY'))
    }
    useEffect(() => {
        if (id) {
            let fetchUser = async () => {
                setisActionADD(false)
                let user = await getDetailUserById(id)
                if (user && user.errCode === 0) {
                    setStateUser(user.data)
                }
            }
            fetchUser()
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, setStateUser])
    const handleOnChange = event => {
        const { name, value } = event.target;
        setInputValues({ ...inputValues, [name]: value });

    };

    const { data: dataRole } = useFetchAllcode('ROLE')

    // Set default gender and role when data is loaded
    useEffect(() => {
        if (dataRole && dataRole.length > 0 && inputValues.roleId === '') {
            setInputValues((prev) => ({ ...prev, roleId: dataRole[0].code }))
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dataRole, inputValues])



    let handleOnChangeDatePicker = (date) => {
        setbirthday(date[0])
        setisChangeDate(true)

    }
    let handleSaveUser = async () => {
        if (isActionADD === true) {
            let res = await createNewUser({
                email: inputValues.email,
                password: inputValues.password,
                firstName: inputValues.firstName,
                lastName: inputValues.lastName,
                address: inputValues.address,
                roleId: inputValues.roleId,
                genderId: inputValues.genderId,
                phonenumber: inputValues.phonenumber,

                dob: new Date(birthday).getTime(),
            })
            if (res && res.errCode === 0) {
                toast.success("Thêm mới người dùng thành công")
                setInputValues({
                    ...inputValues,
                    firstName: '',
                    lastName: '',
                    address: '',
                    phonenumber: '',
                    genderId: '',
                    roleId: '',
                    email: '',

                })
                setbirthday('')
            } else {
                toast.error(res.errMessage)
            }
        } else {

            let res = await UpdateUserService({
                id: inputValues.id,
                firstName: inputValues.firstName,
                lastName: inputValues.lastName,
                address: inputValues.address,
                roleId: inputValues.roleId,
                genderId: inputValues.genderId,
                phonenumber: inputValues.phonenumber,
                dob: isChangeDate === false ? inputValues.dob : new Date(birthday).getTime()
            })
            if (res && res.errCode === 0) {
                toast.success("Cập nhật người dùng thành công")

            } else {
                toast.error(res.errMessage)
            }
        }

    }

    return (
        <div className="container-fluid px-4">
            <h1 className="mt-4">Quản lý người dùng</h1>


            <div className="card mb-4">
                <div className="card-header">
                    <i className="fas fa-table me-1" />
                    {isActionADD === true ? 'Thêm mới người dùng' : 'Cập nhật thông tin người dùng'}
                </div>
                <div className="card-body">
                    <form>
                        <div className="form-row">
                            <div className="form-group col-md-6">
                                <label htmlFor="inputEmail4">Email</label>
                                <input type="email" value={inputValues.email} disabled={isActionADD === true ? false : true} name="email" onChange={(event) => handleOnChange(event)} className="form-control" id="inputEmail4" />
                            </div>
                            <div className="form-group col-md-6">
                                <label htmlFor="inputPassword4">Password</label>
                                <input type="password" disabled={isActionADD === true ? false : true} name="password" onChange={(event) => handleOnChange(event)} className="form-control" id="inputPassword4" />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group col-4">
                                <label htmlFor="inputEmail4">Họ</label>
                                <input type="text" value={inputValues.firstName} name="firstName" onChange={(event) => handleOnChange(event)} className="form-control" id="inputEmail4" />
                            </div>
                            <div className="form-group col-4">
                                <label htmlFor="inputEmail4">Tên</label>
                                <input type="text" value={inputValues.lastName} name="lastName" onChange={(event) => handleOnChange(event)} className="form-control" id="inputEmail4" />
                            </div>
                            <div className="form-group col-4">
                                <label htmlFor="inputEmail4">Số điện thoại</label>
                                <input type="text" value={inputValues.phonenumber} name="phonenumber" onChange={(event) => handleOnChange(event)} className="form-control" id="inputEmail4" />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="inputAddress">Địa chỉ</label>
                            <input type="text" value={inputValues.address} name="address" onChange={(event) => handleOnChange(event)} className="form-control" id="inputAddress" />
                        </div>

                        <div className="form-row">
                            <div className="form-group col-md-4">
                                <label htmlFor="inputCity">Ngày sinh</label>
                                <DatePicker className="form-control" onChange={handleOnChangeDatePicker}
                                    value={birthday}

                                />
                            </div>
                            <div className="form-group col-md-4">
                                <label htmlFor="inputState">Giới tính</label>
                                <GenderDropdown
                                    value={inputValues.genderId}
                                    name="genderId"
                                    onChange={handleOnChange}
                                    id="inputState"
                                    className="form-control"
                                />
                            </div>
                            <div className="form-group col-md-4">
                                <label htmlFor="inputZip">Quyền</label>
                                <select value={inputValues.roleId} name="roleId" onChange={(event) => handleOnChange(event)} id="inputState" className="form-control">
                                    {dataRole && dataRole.length > 0 &&
                                        dataRole.map((item, index) => {
                                            return (
                                                <option key={index} value={item.code}>{item.value}</option>
                                            )
                                        })
                                    }
                                </select>
                            </div>
                        </div>

                        <button type="button" onClick={() => handleSaveUser()} className="btn btn-primary">Lưu thông tin</button>
                    </form>
                </div>
            </div>
        </div>
    )
}
export default Adduser;