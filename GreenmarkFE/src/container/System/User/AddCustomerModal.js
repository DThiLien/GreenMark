import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { createNewUser } from "../../../services/userService";
import { useFetchAllcode } from "../../customize/fetch";
import DatePicker from "../../../component/input/DatePicker";
import GenderDropdown from "../../../component/input/GenderDropdown";
import "./AddCustomerModal.scss";

const AddCustomerModal = ({ isOpen, onClose }) => {
  const [birthday, setBirthday] = useState("");
  const [inputValues, setInputValues] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    address: "",
    phonenumber: "",
    genderId: "",
    roleId: "",
  });

  const { data: dataRole } = useFetchAllcode("ROLE");

  // Set default role when data is loaded
  useEffect(() => {
    if (dataRole && dataRole.length > 0 && inputValues.roleId === "") {
      setInputValues({ ...inputValues, roleId: dataRole[0].code });
    }
  }, [dataRole]);

  const handleOnChange = (event) => {
    const { name, value } = event.target;
    setInputValues({ ...inputValues, [name]: value });
  };

  const handleOnChangeDatePicker = (date) => {
    setBirthday(date[0]);
  };

  const handleSaveCustomer = async () => {
    // Validation
    if (!inputValues.email) {
      toast.error("Vui lòng nhập email");
      return;
    }
    if (!inputValues.password) {
      toast.error("Vui lòng nhập mật khẩu");
      return;
    }
    if (!inputValues.firstName || !inputValues.lastName) {
      toast.error("Vui lòng nhập đầy đủ họ và tên");
      return;
    }
    if (!inputValues.phonenumber) {
      toast.error("Vui lòng nhập số điện thoại");
      return;
    }
    if (!birthday) {
      toast.error("Vui lòng chọn ngày sinh");
      return;
    }

    try {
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
      });

      if (res && res.errCode === 0) {
        toast.success("Thêm khách hàng thành công");
        // Reset form
        setInputValues({
          email: "",
          password: "",
          firstName: "",
          lastName: "",
          address: "",
          phonenumber: "",
          genderId: "",
          roleId: "",
        });
        setBirthday("");
        onClose();
      } else {
        toast.error(res.errMessage || "Thêm khách hàng thất bại");
      }
    } catch (error) {
      console.error("Error creating customer:", error);
      toast.error("Có lỗi xảy ra khi thêm khách hàng");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="add-customer-modal-overlay" onClick={onClose}>
      <div
        className="add-customer-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Thêm khách hàng</h2>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-body">
          <form>
            <div className="form-row">
              <div className="form-group col-md-6">
                <label htmlFor="email">Email *</label>
                <input
                  type="email"
                  value={inputValues.email}
                  name="email"
                  onChange={handleOnChange}
                  className="form-control"
                  id="email"
                  required
                />
              </div>
              <div className="form-group col-md-6">
                <label htmlFor="password">Mật khẩu *</label>
                <input
                  type="password"
                  value={inputValues.password}
                  name="password"
                  onChange={handleOnChange}
                  className="form-control"
                  id="password"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group col-md-6">
                <label htmlFor="firstName">Họ *</label>
                <input
                  type="text"
                  value={inputValues.firstName}
                  name="firstName"
                  onChange={handleOnChange}
                  className="form-control"
                  id="firstName"
                  required
                />
              </div>
              <div className="form-group col-md-6">
                <label htmlFor="lastName">Tên *</label>
                <input
                  type="text"
                  value={inputValues.lastName}
                  name="lastName"
                  onChange={handleOnChange}
                  className="form-control"
                  id="lastName"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group col-md-6">
                <label htmlFor="phonenumber">Số điện thoại *</label>
                <input
                  type="text"
                  value={inputValues.phonenumber}
                  name="phonenumber"
                  onChange={handleOnChange}
                  className="form-control"
                  id="phonenumber"
                  required
                />
              </div>
              <div className="form-group col-md-6">
                <label htmlFor="address">Địa chỉ</label>
                <input
                  type="text"
                  value={inputValues.address}
                  name="address"
                  onChange={handleOnChange}
                  className="form-control"
                  id="address"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group col-md-4">
                <label htmlFor="dob">Ngày sinh *</label>
                <DatePicker
                  className="form-control"
                  onChange={handleOnChangeDatePicker}
                  value={birthday}
                />
              </div>
              <div className="form-group col-md-4">
                <label htmlFor="genderId">Giới tính</label>
                <GenderDropdown
                  value={inputValues.genderId}
                  name="genderId"
                  onChange={handleOnChange}
                  id="genderId"
                  className="form-control"
                />
              </div>
              <div className="form-group col-md-4">
                <label htmlFor="roleId">Quyền</label>
                <select
                  value={inputValues.roleId}
                  name="roleId"
                  onChange={handleOnChange}
                  id="roleId"
                  className="form-control"
                >
                  {dataRole &&
                    dataRole.length > 0 &&
                    dataRole.map((item, index) => {
                      return (
                        <option key={index} value={item.code}>
                          {item.value}
                        </option>
                      );
                    })}
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Hủy
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSaveCustomer}
              >
                Lưu
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddCustomerModal;

