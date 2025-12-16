import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { createNewUser, UpdateUserService } from "../../../services/userService";
import { useFetchAllcode } from "../../customize/fetch";
import DatePicker from "../../../component/input/DatePicker";
import GenderDropdown from "../../../component/input/GenderDropdown";
import CommonUtils from "../../../utils/CommonUtils";
import "./AddCustomerModal.scss";

const AddCustomerModal = ({
  isOpen,
  onClose,
  mode = "create",
  initialData = null,
  onAfterSave,
}) => {
  const fileInputRef = useRef(null);
  const [birthday, setBirthday] = useState("");
  const [image, setImage] = useState("");
  const [imageReview, setImageReview] = useState("");
  const [inputValues, setInputValues] = useState({
    email: "",
    password: "Greenmark123@",
    firstName: "",
    lastName: "",
    address: "",
    phonenumber: "",
    genderId: "",
    roleId: "R2", // Khách hàng mặc định
    country: "Việt Nam",
    countryCode: "+84",
  });

  const { data: dataRole } = useFetchAllcode("ROLE");

  // Set default role when data is loaded
  useEffect(() => {
    if (dataRole && dataRole.length > 0) {
      // Nếu đang tạo mới: luôn ép role khách hàng R2; nếu không có R2 thì lấy code đầu tiên
      const defaultRole = dataRole.find((r) => r.code === "R2")?.code || dataRole[0].code;
      if (mode === "create") {
        setInputValues((prev) => ({ ...prev, roleId: defaultRole }));
      } else if (mode === "edit" && inputValues.roleId === "") {
        setInputValues((prev) => ({ ...prev, roleId: defaultRole }));
      }
    }
  }, [dataRole, mode, inputValues.roleId]);

  // Reset form when modal closes / preload when edit
  useEffect(() => {
    if (!isOpen) {
      setBirthday("");
      setImage("");
      setImageReview("");
      setInputValues({
        email: "",
        password: "Greenmark123@",
        firstName: "",
        lastName: "",
        address: "",
        phonenumber: "",
        genderId: "",
        roleId: "R2",
        country: "Việt Nam",
        countryCode: "+84",
      });
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    // Prefill data when edit mode
    if (mode === "edit" && initialData) {
      setInputValues({
        email: initialData.email || "",
        password: "",
        firstName: initialData.firstName || "",
        lastName: initialData.lastName || "",
        address: initialData.address || "",
        phonenumber: initialData.phonenumber || "",
        genderId: initialData.genderId || initialData.gender || "",
        roleId: initialData.roleId || "",
        country: initialData.country || "Việt Nam",
        countryCode: initialData.countryCode || "+84",
      });

      if (initialData.dob || initialData.birthday) {
        const dob = initialData.dob || initialData.birthday;
        setBirthday(new Date(dob));
      } else {
        setBirthday("");
      }

      if (initialData.image) {
        const preview = typeof initialData.image === "string"
          ? initialData.image.startsWith("data:")
            ? initialData.image
            : `data:image/jpeg;base64,${initialData.image}`
          : "";
        setImage(initialData.image);
        setImageReview(preview);
      }
    }
  }, [isOpen, mode, initialData]);

  const handleOnChange = (event) => {
    const { name, value } = event.target;
    setInputValues({ ...inputValues, [name]: value });
  };

  const handleOnChangeDatePicker = (date) => {
    setBirthday(date[0]);
  };

  const handleOnChangeImage = async (event) => {
    let data = event.target.files;
    let file = data[0];

    if (!file) return;

    // Validate file type
    const validTypes = ["image/png", "image/jpg", "image/jpeg"];
    if (!validTypes.includes(file.type)) {
      toast.error("Chỉ chấp nhận file ảnh định dạng *.png, *.jpg, *.jpeg");
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Kích thước file không được quá 5MB");
      return;
    }

    try {
      // Compress image: max 600x600px, quality 0.7, max size 5MB
      const compressedFile = await CommonUtils.compressImage(
        file,
        600,
        600,
        0.7,
        5
      );

      let dataUrl = await CommonUtils.getBase64(compressedFile);
      // Extract base64 part from data URL
      let base64String = dataUrl;
      if (dataUrl.includes(",")) {
        base64String = dataUrl.split(",")[1];
      }

      let objectUrl = URL.createObjectURL(compressedFile);
      setImage(base64String);
      setImageReview(objectUrl);
    } catch (error) {
      console.error("Error processing image:", error);
      toast.error("Có lỗi xảy ra khi xử lý ảnh");
    }
  };

  const handleDeleteImage = () => {
    setImage("");
    setImageReview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSaveCustomer = async () => {
    // Validation
    if (!inputValues.email) {
      toast.error("Vui lòng nhập email");
      return;
    }
    if (mode === "create" && !inputValues.password) {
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
      // Format phone number with country code
      const normalizePhone = () => {
        if (!inputValues.phonenumber) return "";
        if (inputValues.phonenumber.startsWith("+")) return inputValues.phonenumber;
        return (
          inputValues.countryCode + inputValues.phonenumber.replace(/^0+/, "")
        );
      };
      const fullPhoneNumber = normalizePhone();

      let res = null;
      const payload = {
        email: inputValues.email,
        firstName: inputValues.firstName,
        lastName: inputValues.lastName,
        address: inputValues.address,
        roleId: mode === "create" ? "R2" : inputValues.roleId || "R2",
        genderId: inputValues.genderId,
        phonenumber: fullPhoneNumber,
        dob: new Date(birthday).getTime(),
        avatar: image || "",
        image: image || "",
      };

      if (mode === "edit" && initialData?.id) {
        res = await UpdateUserService({
          ...payload,
          id: initialData.id,
          password: inputValues.password || undefined,
        });
      } else {
        res = await createNewUser({
          ...payload,
          password: inputValues.password,
        });
      }

      if (res && res.errCode === 0) {
        toast.success(mode === "edit" ? "Cập nhật khách hàng thành công" : "Thêm khách hàng thành công");
        onClose();
        onAfterSave?.();
      } else {
        toast.error(res?.errMessage || (mode === "edit" ? "Cập nhật khách hàng thất bại" : "Thêm khách hàng thất bại"));
      }
    } catch (error) {
      console.error("Error creating/updating customer:", error);
      toast.error("Có lỗi xảy ra khi lưu khách hàng");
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
          <h2>{mode === "edit" ? "Chỉnh sửa khách hàng" : "Thêm khách hàng"}</h2>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-body">
          <form>
            {/* Avatar Upload Section */}
            <div className="avatar-upload-section">
              <div className="avatar-preview">
                {imageReview ? (
                  <img src={imageReview} alt="Avatar preview" />
                ) : (
                  <div className="avatar-placeholder">
                    <i className="fas fa-mountain"></i>
                  </div>
                )}
              </div>
              <div className="avatar-actions">
                <button
                  type="button"
                  className="btn-upload"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <i className="fas fa-upload"></i>
                  Tải ảnh mới
                </button>
                <button
                  type="button"
                  className="btn-delete"
                  onClick={handleDeleteImage}
                  disabled={!imageReview}
                >
                  <i className="fas fa-trash"></i>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpg,image/jpeg"
                  onChange={handleOnChangeImage}
                  style={{ display: "none" }}
                />
                <p className="upload-hint">
                  Tải lên hình ảnh với định dạng *.png, *.jpg, *.jpeg. Kích
                  thước không quá 5Mb (600x600px)
                </p>
              </div>
            </div>

            {/* Form Fields */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="firstName">Họ và tên *</label>
                <div className="name-inputs">
                  <input
                    type="text"
                    value={inputValues.firstName}
                    name="firstName"
                    onChange={handleOnChange}
                    className="form-control"
                    id="firstName"
                    placeholder="Vui lòng nhập"
                    required
                  />
                  <input
                    type="text"
                    value={inputValues.lastName}
                    name="lastName"
                    onChange={handleOnChange}
                    className="form-control"
                    id="lastName"
                    placeholder="Vui lòng nhập"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input
                  type="email"
                  value={inputValues.email}
                  name="email"
                  onChange={handleOnChange}
                  className="form-control"
                  id="email"
                  placeholder="Vui lòng nhập"
                  required
                />
              </div>
            </div>

            <div className="form-row two-columns">
              <div className="form-group">
                <label htmlFor="country">Quốc gia</label>
                <div className="country-select-wrapper">
                  <img
                    src="/resources/img/FlagVN.png"
                    alt="VN"
                    className="flag-icon"
                  />
                  <select
                    value={inputValues.country}
                    name="country"
                    onChange={handleOnChange}
                    className="form-control"
                    id="country"
                  >
                    <option value="Việt Nam">Việt Nam</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="phonenumber">Số điện thoại *</label>
                <div className="phone-input-wrapper">
                  <div className="country-code-dropdown">
                    <img
                      src="/resources/img/FlagVN.png"
                      alt="VN"
                      className="flag-icon"
                    />
                    <select
                      value={inputValues.countryCode}
                      name="countryCode"
                      onChange={handleOnChange}
                      className="form-control"
                    >
                      <option value="+84">+84</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={inputValues.phonenumber}
                    name="phonenumber"
                    onChange={handleOnChange}
                    className="form-control phone-input"
                    id="phonenumber"
                    placeholder="Vui lòng nhập"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="genderId">Giới tính</label>
                <GenderDropdown
                  value={inputValues.genderId}
                  name="genderId"
                  onChange={handleOnChange}
                  id="genderId"
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label htmlFor="dob">Ngày sinh *</label>
                <DatePicker
                  className="form-control"
                  onChange={handleOnChangeDatePicker}
                  value={birthday}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="address">Địa chỉ cụ thể</label>
                <input
                  type="text"
                  value={inputValues.address}
                  name="address"
                  onChange={handleOnChange}
                  className="form-control"
                  id="address"
                  placeholder="Vui lòng nhập"
                />
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-confirm"
                onClick={handleSaveCustomer}
              >
                <i className="fas fa-check"></i>
                Xác nhận thêm
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddCustomerModal;
