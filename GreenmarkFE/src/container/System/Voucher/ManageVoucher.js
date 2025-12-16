import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import moment from "moment";
import ReactPaginate from "react-paginate";
import { toast } from "react-toastify";
import {
  deleteVoucherService,
  getAllVoucher,
} from "../../../services/userService";
import { PAGINATION } from "../../../utils/constant";
import CommonUtils from "../../../utils/CommonUtils";
import "./ManageVoucher.scss";
import AddVoucher from "./AddVoucher";

const TAB_KEYS = {
  PRODUCT: "product",
  GREENTECH: "greentech",
};

const formatCurrency = (value) => {
  if (value === undefined || value === null) return "0đ";
  try {
    return CommonUtils.formatter
      ? CommonUtils.formatter.format(value)
      : `${Number(value).toLocaleString("vi-VN")}đ`;
  } catch (e) {
    return `${value}đ`;
  }
};

const getVoucherTypeInfo = (voucher) => {
  const typeNode = voucher?.typeVoucherOfVoucherData || {};
  const typeAllcode = voucher?.typeVoucherData || typeNode.typeVoucherData || {};
  const code = (typeAllcode.code || typeNode.typeVoucher || "").toLowerCase();
  const label =
    typeAllcode.value ||
    typeNode.typeVoucherData?.value ||
    (code === "percent" ? "% giảm giá" : "Giảm tiền mặt");
  const amount = voucher?.amount ?? typeNode.value ?? 0;
  return { code, label, amount };
};

const buildVoucherName = (voucher) => {
  const { code, label, amount } = getVoucherTypeInfo(voucher);
  const isPercent = code === "percent";
  const valueLabel = isPercent ? `${amount}%` : formatCurrency(amount);
  return `Mã giảm ${valueLabel} cho đơn hàng ${(label || "").toLowerCase()}`;
};

const buildBenefitLabel = (voucher) => {
  const { label } = getVoucherTypeInfo(voucher);
  if (!label) return "--";
  return label;
};

const buildBenefitValue = (voucher) => {
  const { code, amount } = getVoucherTypeInfo(voucher);
  if (amount === undefined || amount === null) return "--";
  const isPercent = code === "percent";
  return isPercent ? `${amount}%` : formatCurrency(amount);
};

const formatRange = (from, to) => {
  if (!from || !to) return "--";
  return `${moment.unix(from / 1000).format("DD/MM/YYYY")} - ${moment
    .unix(to / 1000)
    .format("DD/MM/YYYY")}`;
};

const getStatus = (from, to) => {
  if (!from || !to) return { label: "--", class: "inactive" };
  const now = moment();
  const fromDate = moment.unix(from / 1000);
  const toDate = moment.unix(to / 1000);
  
  if (now.isBefore(fromDate)) {
    return { label: "Chưa bắt đầu", class: "pending" };
  } else if (now.isAfter(toDate)) {
    return { label: "Hết hạn", class: "inactive" };
  } else {
    return { label: "Đang áp dụng", class: "active" };
  }
};

const scopeOptions = [
  { value: "ALL", label: "Tất cả" },
  { value: "ALL_PRODUCT", label: "Toàn bộ sản phẩm" },
  { value: "CATEGORY", label: "Theo danh mục" },
  { value: "PRODUCT", label: "Theo sản phẩm" },
];

const benefitOptions = [
  { value: "ALL", label: "Tất cả" },
  { value: "PERCENT", label: "% giảm giá" },
  { value: "CASH", label: "Giảm tiền mặt" },
];

const statusOptions = [
  { value: "ALL", label: "Tất cả" },
  { value: "ACTIVE", label: "Đang áp dụng" },
  { value: "INACTIVE", label: "Hết hạn" },
];

const CustomSelect = ({ value, onChange, options, placeholder }) => {
  const [open, setOpen] = useState(false);
  const ref = React.useRef(null);

  const currentLabel =
    options.find((opt) => opt.value === value)?.label || placeholder;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`select ${open ? "open" : ""}`} ref={ref}>
      <button
        type="button"
        className="select__control"
        onClick={() => setOpen((p) => !p)}
      >
        <span className={`select__label ${value ? "active" : ""}`}>
          {currentLabel}
        </span>
        <i className="fas fa-chevron-down" />
      </button>
      {open && (
        <div className="select__menu">
          {options.map((opt) => (
            <div
              key={opt.value}
              className={`select__option ${
                opt.value === value ? "selected" : ""
              }`}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ManageVoucher = () => {
  const [dataVoucher, setdataVoucher] = useState([]);
  const [count, setCount] = useState("");
  const [numberPage, setnumberPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [scopeFilter, setScopeFilter] = useState("");
  const [benefitFilter, setBenefitFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [activeTab, setActiveTab] = useState(TAB_KEYS.PRODUCT);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        let arrData = await getAllVoucher({
          limit: PAGINATION.pagerow,
          offset: numberPage * PAGINATION.pagerow,
        });
        if (arrData && arrData.errCode === 0) {
          setdataVoucher(arrData.data);
          setCount(Math.ceil(arrData.count / PAGINATION.pagerow));
        }
      } catch (error) {
        console.log(error);
      }
    };
    fetchData();
  }, [numberPage]);

  const handleDeleteVoucher = async (id) => {
    let res = await deleteVoucherService({
      data: {
        id: id,
      },
    });
    if (res && res.errCode === 0) {
      toast.success("Xóa mã voucher thành công");
      let arrData = await getAllVoucher({
        limit: PAGINATION.pagerow,
        offset: numberPage * PAGINATION.pagerow,
      });
      if (arrData && arrData.errCode === 0) {
        setdataVoucher(arrData.data);
        setCount(Math.ceil(arrData.count / PAGINATION.pagerow));
      }
    } else toast.error("Xóa mã voucher thất bại");
  };

  const handleChangePage = async (number) => {
    setnumberPage(number.selected);
  };



  const filteredVoucher = useMemo(() => {
    const scopeValue = scopeFilter || "ALL";
    const benefitValue = benefitFilter || "ALL";
    const statusValue = statusFilter || "ALL";
    return (dataVoucher || []).filter((item) => {
      const name = buildVoucherName(item).toLowerCase();
      const code = (item.codeVoucher || "").toLowerCase();
      const search = searchTerm.toLowerCase();
      const matchesSearch = name.includes(search) || code.includes(search);
      const isPercent = getVoucherTypeInfo(item).code === "percent";
      const matchesBenefit =
        benefitValue === "ALL" ||
        (benefitValue === "PERCENT" && isPercent) ||
        (benefitValue === "CASH" && !isPercent);
      // Hiện tại chưa có dữ liệu trạng thái và phạm vi, giữ lại bộ lọc All
      const matchesScope = scopeValue === "ALL";
      const matchesStatus = statusValue === "ALL";
      return matchesSearch && matchesBenefit && matchesScope && matchesStatus;
    });
  }, [dataVoucher, searchTerm, benefitFilter, scopeFilter, statusFilter]);

  const displayedVoucher = filteredVoucher;

  return (
    <>
      <div className="voucher-page">
        <div className="voucher-header">
          <div className="tabs">
            <button
              className={activeTab === TAB_KEYS.PRODUCT ? "active" : ""}
              onClick={() => setActiveTab(TAB_KEYS.PRODUCT)}
            >
              Giảm giá sản phẩm
            </button>
            <button
              className={activeTab === TAB_KEYS.GREENTECH ? "active" : ""}
              onClick={() => setActiveTab(TAB_KEYS.GREENTECH)}
            >
              Voucher Greentech
            </button>
          </div>

          <div className="action-row">
            <div className="search-box">
              <i className="fas fa-search" />
              <input
                placeholder="Tìm kiếm tên voucher"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="filters">
              <div className="filter-select">
                <CustomSelect
                  onChange={setScopeFilter}
                  options={scopeOptions}
                  placeholder="Phạm vi áp dụng"
                />
              </div>
              <div className="filter-select">
                <CustomSelect
                  value={benefitFilter}
                  onChange={setBenefitFilter}
                  options={benefitOptions}
                  placeholder="Hình thức ưu đãi"
                />
              </div>
              <div className="filter-select">
                <CustomSelect
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={statusOptions}
                  placeholder="Trạng thái"
                />
              </div>
            </div>
            <button
              type="button"
              className="main_btn"
              onClick={() => setShowAddModal(true)}
            >
              <i className="fas fa-plus icon_button"></i>
              Thêm voucher
            </button>
          </div>
        </div>

      <div className="voucher-table">
        <div className="voucher-table-header">
          <div>Tên voucher</div>
          <div>Phạm vi áp dụng</div>
          <div>Sản phẩm áp dụng</div>
          <div>Hình thức ưu đãi</div>
          <div>Giá trị ưu đãi</div>
          <div>Thời gian áp dụng</div>
          <div>Trạng thái</div>
          <div className="actions-col">Thao tác</div>
        </div>
        <div className="voucher-table-body">
          {displayedVoucher.length === 0 && (
            <div className="empty-row">Không có voucher</div>
          )}
          {displayedVoucher.map((item, index) => {
            const status = getStatus(item.fromDate, item.toDate);
            return (
              <div className="voucher-row" key={index}>
                <div className="cell name">{buildVoucherName(item)}</div>
                <div className="cell scope">
                  {item.scopeApply === 'ALL' ? 'Toàn bộ sản phẩm' : 
                   item.scopeApply === 'CATEGORY' ? 'Theo danh mục' :
                   item.scopeApply === 'PRODUCT' ? 'Theo sản phẩm' : 'Toàn bộ sản phẩm'}
                </div>
                <div className="cell target">
                  {item.scopeApply === 'CATEGORY' && item.categories && item.categories.length > 0
                    ? `${item.categories.length} danh mục`
                    : item.scopeApply === 'PRODUCT' 
                    ? 'Sản phẩm cụ thể'
                    : 'Tất cả'}
                </div>
                <div className="cell benefit-type">{buildBenefitLabel(item)}</div>
                <div className="cell benefit-value">{buildBenefitValue(item)}</div>
                <div className="cell date">
                  {formatRange(item.fromDate, item.toDate)}
                </div>
                <div className="cell status">
                  <span className={`status-badge ${status.class}`}>
                    {status.label}
                  </span>
                </div>
                <div className="cell actions">
                  <Link to={`/admin/edit-voucher/${item.id}`} className="link">
                    Sửa
                  </Link>
                  <span className="divider">|</span>
                  <button
                    className="link danger"
                    onClick={() => handleDeleteVoucher(item.id)}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {count > 1 && (
        <div className="pagination-wrapper">
          <ReactPaginate
            previousLabel={"Quay lại"}
            nextLabel={"Tiếp"}
            breakLabel={"..."}
            pageCount={count}
            marginPagesDisplayed={3}
            pageRangeDisplayed={3}
            containerClassName={"pagination-container"}
            pageClassName={"page-item"}
            pageLinkClassName={"page-link"}
            previousClassName={"page-item"}
            previousLinkClassName={"page-link"}
            nextClassName={"page-item"}
            nextLinkClassName={"page-link"}
            breakLinkClassName={"page-link"}
            breakClassName={"page-item"}
            activeClassName={"active"}
            forcePage={numberPage}
            onPageChange={handleChangePage}
          />
        </div>
      )}

      
    </div>

    {showAddModal && (
      <AddVoucher
        onClose={() => setShowAddModal(false)}
      />
    )}
    </>
  );
};

export default ManageVoucher;