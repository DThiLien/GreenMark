import React, { useEffect, useState } from "react";
import DatePicker from "../../../component/input/DatePicker";
import { toast } from "react-toastify";
import { useParams, useHistory } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import {
  getAllCodeService,
  createNewVoucherService,
  getDetailVoucherByIdService,
  updateVoucherService,
  getAllProductAdmin,
  getAllCategoryService,
} from "../../../services/userService";
import moment from "moment";
import "./AddVoucher.scss";

const AddVoucher = ({ onClose }) => {




    const [dataTypeVoucher, setdataTypeVoucher] = useState([])
    const [productOptions, setProductOptions] = useState([])
    const [categoryOptions, setCategoryOptions] = useState([])
    const [productSearch, setProductSearch] = useState('')
    const [categorySearch] = useState('')
    const [targetSearch, setTargetSearch] = useState('')

    const { id } = useParams();
    const history = useHistory();
    const handleClose = () => {
        if (onClose) return onClose();
        return history.goBack();
    };
    const [inputValues, setInputValues] = useState({
        fromDate: '',
        toDate: '',
        typeVoucherId: '',
        amount: '',
        codeVoucher: '',
        nameVoucher: '',
        description: '',
        scopeApply: '',
        targetApply: '',
        isActive: false,
        selectedProducts: [],
        selectedCategories: [],
        isChangeFromDate: false,
        isChangeToDate: false,
        isActionADD: true,
        fromDateUpdate: '',
        toDateUpdate: ''
    });
    let setStateVoucher = (data) => {
        console.log(data.toDate)
        // Lấy danh sách category IDs từ voucherCategories
        const categoryIds = data.categories 
            ? (Array.isArray(data.categories) ? data.categories.map(c => c.id || c) : [])
            : (data.voucherCategories 
                ? data.voucherCategories.map(vc => vc.categoryData?.id || vc.categoryId).filter(Boolean)
                : []);
        
        setInputValues({
            ...inputValues,
            fromDate: moment.unix(+data.fromDate / 1000).locale('vi').format('DD/MM/YYYY'),
            toDate: moment.unix(+data.toDate / 1000).locale('vi').format('DD/MM/YYYY'),
            typeVoucherId: data.typeVoucherId,
            amount: data.amount,
            codeVoucher: data.codeVoucher,
            nameVoucher: data.nameVoucher || '',
            description: data.description || '',
            scopeApply: data.scopeApply || '',
            targetApply: data.targetApply || '',
            isActive: Boolean(data.isActive),
            selectedProducts: data.products || [],
            selectedCategories: categoryIds,
            isActionADD: false,
            fromDateUpdate: data.fromDate,
            toDateUpdate: data.toDate
        })
    }
    useEffect(() => {
        const fetchTypeVoucher = async () => {
            const res = await getAllCodeService('TYPEVOUCHER');
            if (res && res.errCode === 0) {
                const options = res.data || [];
                setdataTypeVoucher(options);
                // Nếu chưa chọn thì set mặc định option đầu tiên
                if (options.length > 0 && inputValues.typeVoucherId === '') {
                    setInputValues((prev) => ({
                        ...prev,
                        typeVoucherId: options[0].id
                    }))
                }
            }
        };
        fetchTypeVoucher()
        if (id) {
            let fetchVoucher = async () => {
                let voucher = await getDetailVoucherByIdService(id)
                if (voucher && voucher.errCode === 0) {
                    setStateVoucher(voucher.data)
                }
            }
            fetchVoucher()
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, inputValues.typeVoucherId])
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await getAllProductAdmin({ limit: 200, offset: 0, keyword: productSearch });
                if (res && res.errCode === 0) setProductOptions(res.data || []);
            } catch { }
        };
        fetchProducts();
    }, [productSearch]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await getAllCategoryService();
                if (res && res.errCode === 0) setCategoryOptions(res.data || []);
            } catch { }
        };
        fetchCategories();
    }, []);
    const handleOnChange = event => {
        const { name, value } = event.target;
        setInputValues({ ...inputValues, [name]: value });

    };
    let handleOnChangeDatePickerFromDate = (date) => {
        setInputValues({
            ...inputValues,
            fromDate: date[0],
            isChangeFromDate: true
        })

    }
    let handleOnChangeDatePickerToDate = (date) => {
        setInputValues({
            ...inputValues,
            toDate: date[0],
            isChangeToDate: true
        })

    }
    const handleSaveInforVoucher = async () => {
        const selectedType = dataTypeVoucher.find(item => String(item.id) === String(inputValues.typeVoucherId));
        const typeCode = (selectedType?.code || selectedType?.typeVoucher || selectedType?.typeVoucherData?.code || '').toLowerCase();
        const isPercent = typeCode === 'percent';

        if (!inputValues.codeVoucher || !inputValues.nameVoucher || !inputValues.typeVoucherId || !inputValues.amount || !inputValues.fromDate || !inputValues.toDate) {
            toast.error("Vui lòng nhập đầy đủ thông tin bắt buộc");
            return;
        }
        if (isPercent && Number(inputValues.amount) >= 100) {
            toast.error("Giá trị ưu đãi % phải nhỏ hơn 100");
            return;
        }
        if (!isPercent && Number(inputValues.amount) <= 0) {
            toast.error("Giá trị giảm tiền mặt phải lớn hơn 0");
            return;
        }
        const now = Date.now();
        const toDateMs = new Date(inputValues.toDate).getTime();
        if (toDateMs < now) {
            toast.error("Ngày kết thúc không được nhỏ hơn hiện tại");
            return;
        }

        if (inputValues.isActionADD === true) {
            // Chỉ gửi categories nếu scopeApply là CATEGORY
            const categoriesToSend = inputValues.scopeApply === 'CATEGORY' 
                ? inputValues.selectedCategories 
                : (inputValues.scopeApply === 'ALL' ? [] : []);
            
            let response = await createNewVoucherService({
                fromDate: new Date(inputValues.fromDate).getTime(),
                toDate: new Date(inputValues.toDate).getTime(),
                typeVoucherId: inputValues.typeVoucherId,
                amount: inputValues.amount,
                codeVoucher: inputValues.codeVoucher,
                nameVoucher: inputValues.nameVoucher,
                description: inputValues.description,
                scopeApply: inputValues.scopeApply,
                targetApply: inputValues.targetApply,
                products: inputValues.selectedProducts,
                categories: categoriesToSend,
                isActive: inputValues.isActive
            })
            if (response && response.errCode === 0) {
                toast.success("Tạo mã voucher thành công !")
                setInputValues({
                    ...inputValues,
                    fromDate: '',
                    toDate: '',
                    typeVoucherId: '',
                    amount: '',
                    codeVoucher: '',
                    nameVoucher: '',
                    description: '',
                    scopeApply: '',
                    targetApply: '',
                    selectedProducts: [],
                    selectedCategories: [],
                    isActive: false,
                })
            } else {
                toast.error(response.errMessage)
            }
        } else {

            // Chỉ gửi categories nếu scopeApply là CATEGORY
            const categoriesToSend = inputValues.scopeApply === 'CATEGORY' 
                ? inputValues.selectedCategories 
                : (inputValues.scopeApply === 'ALL' ? [] : []);
            
            let response = await updateVoucherService({
                toDate: inputValues.isChangeToDate === false ? inputValues.toDateUpdate : new Date(inputValues.toDate).getTime(),
                fromDate: inputValues.isChangeFromDate === false ? inputValues.fromDateUpdate : new Date(inputValues.fromDate).getTime(),

                typeVoucherId: inputValues.typeVoucherId,
                amount: inputValues.amount,
                codeVoucher: inputValues.codeVoucher,
                nameVoucher: inputValues.nameVoucher,
                description: inputValues.description,
                scopeApply: inputValues.scopeApply,
                targetApply: inputValues.targetApply,
                products: inputValues.selectedProducts,
                categories: categoriesToSend,
                isActive: inputValues.isActive,
                id: id
            })
            if (response && response.errCode === 0) {
                toast.success("Cập nhật voucher thành công !")

            } else toast.error(response.errMessage)
        }
    }
    return (
        <div className="add-voucher-overlay">
            <div className="add-voucher-modal">
                <div className="modal-header">
                    <div className="title">
                        {inputValues.isActionADD === true
                            ? "Thêm voucher"
                            : "Cập nhật voucher"}
                    </div>
                    <button
                        type="button"
                        className="close-btn"
                        aria-label="Đóng"
                        onClick={handleClose}
                    >
                        <i className="fas fa-times" />
                    </button>
                </div>

                <div className="modal-body">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSaveInforVoucher();
                        }}
                    >
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Mã voucher</label>
                                <input
                                    type="text"
                                    value={inputValues.codeVoucher}
                                    name="codeVoucher"
                                    onChange={handleOnChange}
                                    placeholder="Vui lòng nhập"
                                />
                            </div>
                            <div className="form-group">
                                <label>Tên voucher</label>
                                <input
                                    type="text"
                                    value={inputValues.nameVoucher}
                                    name="nameVoucher"
                                    onChange={handleOnChange}
                                    placeholder="Vui lòng nhập"
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Mô tả voucher</label>
                            <textarea
                                rows={3}
                                value={inputValues.description}
                                name="description"
                                onChange={handleOnChange}
                                placeholder="Vui lòng nhập"
                            />
                        </div>

                        <div className="form-grid">
                            <div className="form-group">
                                <label>Phạm vi áp dụng</label>
                                <select
                                    value={inputValues.scopeApply}
                                    name="scopeApply"
                                    onChange={handleOnChange}
                                >
                                    <option value="">Vui lòng chọn</option>
                                    <option value="ALL">Toàn bộ sản phẩm</option>
                                    <option value="CATEGORY">Theo danh mục</option>
                                    <option value="PRODUCT">Theo sản phẩm</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Đối tượng áp dụng</label>
                                <div className="target-dropdown">
                                    <button
                                        type="button"
                                        className="select-trigger"
                                        disabled={inputValues.scopeApply === "ALL"}
                                        onClick={() =>
                                            setInputValues((s) => ({
                                                ...s,
                                                showTargetDropdown: !s.showTargetDropdown,
                                            }))
                                        }
                                    >
                                        <span>
                                            {inputValues.scopeApply === "PRODUCT" &&
                                                (productOptions.find((p) => p.id === inputValues.targetApply)?.name ||
                                                    "Chọn sản phẩm")}
                                            {inputValues.scopeApply === "CATEGORY" &&
                                                (inputValues.selectedCategories.length > 0
                                                    ? `${inputValues.selectedCategories.length} danh mục đã chọn`
                                                    : "Chọn danh mục")}
                                            {inputValues.scopeApply === "" && "Vui lòng chọn phạm vi"}
                                            {inputValues.scopeApply === "ALL" && "Toàn bộ sản phẩm"}
                                        </span>
                                        <i className="fas fa-chevron-down" />
                                    </button>

                                    {inputValues.showTargetDropdown &&
                                        inputValues.scopeApply !== "ALL" &&
                                        inputValues.scopeApply !== "" && (
                                            <div className="target-menu">
                                                <div className="target-search">
                                                    <i className="fas fa-search" />
                                                    <input
                                                        type="text"
                                                        placeholder={
                                                            inputValues.scopeApply === "PRODUCT"
                                                                ? "Tìm kiếm sản phẩm..."
                                                                : "Tìm kiếm danh mục..."
                                                        }
                                                        value={targetSearch}
                                                        onChange={(e) => setTargetSearch(e.target.value)}
                                                    />
                                                </div>
                                                <div className="target-list">
                                                    {inputValues.scopeApply === "PRODUCT" &&
                                                        productOptions
                                                            .filter((p) =>
                                                                (p.name || "")
                                                                    .toLowerCase()
                                                                    .includes(targetSearch.toLowerCase())
                                                            )
                                                            .map((p) => (
                                                                <button
                                                                    type="button"
                                                                    key={p.id}
                                                                    className={`target-item ${
                                                                        inputValues.targetApply === p.id ? "active" : ""
                                                                    }`}
                                                                    onClick={() =>
                                                                        setInputValues({
                                                                            ...inputValues,
                                                                            targetApply: p.id,
                                                                            showTargetDropdown: false,
                                                                        })
                                                                    }
                                                                >
                                                                    {p.name}
                                                                </button>
                                                            ))}

                                                    {inputValues.scopeApply === "CATEGORY" &&
                                                        categoryOptions
                                                            .filter((c) =>
                                                                (c.value || c.name || "")
                                                                    .toLowerCase()
                                                                    .includes(targetSearch.toLowerCase())
                                                            )
                                                            .map((c) => {
                                                                const isSelected = inputValues.selectedCategories.includes(c.id);
                                                                return (
                                                                    <button
                                                                        type="button"
                                                                        key={c.id}
                                                                        className={`target-item ${isSelected ? "active" : ""}`}
                                                                        onClick={() => {
                                                                            const newCategories = isSelected
                                                                                ? inputValues.selectedCategories.filter(id => id !== c.id)
                                                                                : [...inputValues.selectedCategories, c.id];
                                                                            setInputValues({
                                                                                ...inputValues,
                                                                                selectedCategories: newCategories,
                                                                                showTargetDropdown: newCategories.length > 0
                                                                            });
                                                                        }}
                                                                    >
                                                                        <span>{c.value || c.name}</span>
                                                                        {isSelected && <i className="fas fa-check" style={{ marginLeft: '8px' }} />}
                                                                    </button>
                                                                );
                                                            })}
                                                </div>
                                            </div>
                                        )}
                                </div>
                            </div>
                        </div>

                        <div className="form-grid">
                            <div className="form-group">
                                <label>Hình thức ưu đãi</label>
                                <select
                                    value={inputValues.typeVoucherId}
                                    name="typeVoucherId"
                                    onChange={handleOnChange}
                                >
                                    <option value="">-- Chọn hình thức ưu đãi --</option>
                                    {dataTypeVoucher &&
                                        dataTypeVoucher.length > 0 &&
                                        dataTypeVoucher.map((item, index) => {
                                            const typeLabel = item.value || item.typeVoucherData?.value || (item.code === 'percent' ? '% giảm giá' : 'Giảm tiền mặt');
                                            const name = `${typeLabel}`;
                                            return (
                                                <option key={index} value={item.id}>
                                                    {name}
                                                </option>
                                            );
                                        })}
                                </select>
                                {inputValues.typeVoucherId && (() => {
                                    const selectedType = dataTypeVoucher.find(item => String(item.id) === String(inputValues.typeVoucherId));
                                    const typeLabel = selectedType?.value || selectedType?.typeVoucherData?.value || (selectedType?.code === 'percent' ? '% giảm giá' : 'Giảm tiền mặt');
                                    return (
                                        <div style={{ marginTop: '8px', fontSize: '14px', color: '#166534', fontWeight: '500' }}>
                                            Hình thức đã chọn: <strong>{typeLabel}</strong>
                                        </div>
                                    );
                                })()}
                            </div>
                            <div className="form-group">
                                <label>
                                    {(() => {
                                        const selectedType = dataTypeVoucher.find(item => String(item.id) === String(inputValues.typeVoucherId));
                                        const typeCode = (selectedType?.code || selectedType?.typeVoucher || selectedType?.typeVoucherData?.code || '').toLowerCase();
                                        const isPercent = typeCode === 'percent';
                                        return isPercent 
                                            ? 'Giá trị ưu đãi (%) - Tối đa 100%' 
                                            : 'Giá trị ưu đãi (đ) - Số tiền giảm';
                                    })()}
                                </label>
                                <input
                                    type="number"
                                    value={inputValues.amount}
                                    name="amount"
                                    onChange={handleOnChange}
                                    placeholder="0"
                                    min="0"
                                />
                            </div>
                        </div>

                        <div className="form-grid">
                            <div className="form-group">
                                <label>Ngày bắt đầu</label>
                                <DatePicker
                                    className="date-input"
                                    onChange={handleOnChangeDatePickerFromDate}
                                    value={inputValues.fromDate}
                                />
                            </div>
                            <div className="form-group">
                                <label>Ngày kết thúc</label>
                                <DatePicker
                                    className="date-input"
                                    onChange={handleOnChangeDatePickerToDate}
                                    value={inputValues.toDate}
                                />
                            </div>
                        </div>

                        <div className="toggle-row">
                            <label>Kích hoạt</label>
                            <label className="switch">
                                <input
                                    type="checkbox"
                                    checked={inputValues.isActive}
                                    onChange={(e) =>
                                        setInputValues({ ...inputValues, isActive: e.target.checked })
                                    }
                                />
                                <span className="slider" />
                            </label>
                        </div>

                        <div className="form-footer">
                            <button type="submit" className="main_btn">
                                <i className="fas fa-check" />
                                Xác nhận thêm
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
export default AddVoucher;