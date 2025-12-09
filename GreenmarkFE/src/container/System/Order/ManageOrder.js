import React, { memo } from "react";
import { useEffect, useState } from "react";
import {
  getAllOrder,
  updateStatusOrderService,
} from "../../../services/userService";
import { toast } from "react-toastify";
import { PAGINATION } from "../../../utils/constant";
import ReactPaginate from "react-paginate";
import {
  BrowserRouter as Router,
  Switch,
  Route,
  Link,
  Redirect,
} from "react-router-dom";
import "./ManageOrder.scss";
import CreateOrderModal from "./CreateOrderModal";

// Danh sách trạng thái đơn hàng
const ORDER_STATUS_LIST = [
  { code: "PENDING", value: "Chờ xác nhận" },
  { code: "CONFIRMED", value: "Đã xác nhận" },
  { code: "SHIPPING", value: "Đang vận chuyển" },
  { code: "COMPLETED", value: "Hoàn thành" },
  { code: "PAID", value: "Đã thanh toán" },
  { code: "CANCELLED", value: "Đã hủy" },
  { code: "REJECTED", value: "Từ chối" },
];
// Hàm format số tiền
const formatter = (value) => {
  if (!value) return "0 ₫";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value);
};

// Hàm capitalize
const capitalizeFirstLetter = (string) => {
  if (!string) return "";
  const lower = string.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

// Các trạng thái có thể chỉnh sửa
const DROPDOWN_STATUSES = [
  "đã xác nhận",
  "đang vận chuyển",
  "đã hủy",
  "đã từ chối",
];

// Hàm ánh xạ trạng thái sang class CSS
const getStatusClassName = (status) => {
  if (!status) return "status-default";
  const normalizedStatus = status.toLowerCase();
  switch (normalizedStatus) {
    case "chờ xác nhận":
      return "status-cho-xac-nhan";
    case "hoàn thành":
      return "status-hoan-thanh";
    case "đã xác nhận":
      return "status-da-xac-nhan";
    case "đang vận chuyển":
      return "status-dang-van-chuyen";
    case "đã hủy":
      return "status-da-huy";
    case "đã từ chối":
      return "status-da-tu-choi";
    default:
      return "status-default";
  }
};

// Component Status Badge
const StatusBadge = ({ status }) => (
  <span className={`status-badge ${getStatusClassName(status)}`}>
    {capitalizeFirstLetter(status)}
  </span>
);

// Component Status Dropdown
const StatusDropdown = ({
  currentStatus,
  orderId,
  onStatusChange,
  allStatuses,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelectStatus = async (newStatus) => {
    await onStatusChange(orderId, newStatus);
    setIsOpen(false);
  };

  // Đóng dropdown khi click bên ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isOpen && !event.target.closest(".status-dropdown-wrapper")) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="status-dropdown-wrapper">
      <span
        className={`status-badge status-dropdown-trigger ${getStatusClassName(
          currentStatus
        )} ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        {capitalizeFirstLetter(currentStatus)}
        <span className="dropdown-arrow"></span>
      </span>

      {isOpen && (
        <div className="status-dropdown-menu">
          {allStatuses.map((status) => (
            <div
              key={status.code}
              className={`dropdown-item ${
                status.value.toLowerCase() === currentStatus.toLowerCase()
                  ? "current"
                  : ""
              }`}
              onClick={() => handleSelectStatus(status)}
            >
              {status.value}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ManageOrder = () => {
  const [dataOrder, setdataOrder] = useState([]);
  const [count, setCount] = useState("");
  const [numberPage, setnumberPage] = useState("");
  const dataStatusOrder = ORDER_STATUS_LIST; // Sử dụng danh sách trạng thái hardcode
  const [StatusId, setStatusId] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [isCreateOrderModalOpen, setIsCreateOrderModalOpen] = useState(false);

  useEffect(() => {
    loadOrderData();
  }, []);

  // Đóng dropdown khi click bên ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isStatusDropdownOpen &&
        !event.target.closest(".status-filter-wrapper")
      ) {
        setIsStatusDropdownOpen(false);
      }
    };
    if (isStatusDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isStatusDropdownOpen]);

  let loadOrderData = (pageOffset = 0) => {
    try {
      let fetchData = async () => {
        let arrData = await getAllOrder({
          limit: PAGINATION.pagerow,
          offset: pageOffset,
          statusId: StatusId,
          search: searchTerm,
          fromDate: fromDate,
          toDate: toDate,
        });
        if (arrData && arrData.errCode === 0) {
          setdataOrder(arrData.data);
          setCount(Math.ceil(arrData.count / PAGINATION.pagerow));
        }
      };
      fetchData();
    } catch (error) {
      console.log(error);
    }
  };

  let handleOnchangeStatus = (event) => {
    setStatusId(event.target.value);
    setnumberPage(0);
    setTimeout(() => {
      loadOrderData(0);
    }, 100);
  };

  let handleSearch = () => {
    setnumberPage(0);
    loadOrderData(0);
  };

  let handleResetFilter = () => {
    setStatusId("ALL");
    setSearchTerm("");
    setFromDate("");
    setToDate("");
    setnumberPage(0);
    setTimeout(() => {
      loadOrderData(0);
    }, 100);
  };

  let handleDateChange = () => {
    setnumberPage(0);
    setTimeout(() => {
      loadOrderData(0);
    }, 100);
  };

  let handleChangePage = async (number) => {
    setnumberPage(number.selected);
    let arrData = await getAllOrder({
      limit: PAGINATION.pagerow,
      offset: number.selected * PAGINATION.pagerow,
      statusId: StatusId,
      search: searchTerm,
      fromDate: fromDate,
      toDate: toDate,
    });
    if (arrData && arrData.errCode === 0) {
      setdataOrder(arrData.data);
    }
  };

  let handleCreateNewOrder = () => {
    setIsCreateOrderModalOpen(true);
  };

  const handleCloseCreateOrderModal = () => {
    setIsCreateOrderModalOpen(false);
  };

  const handleContinueCreateOrder = (data) => {
      console.log("Order data:", data);
    toast.info("Chức năng chọn sản phẩm đang được phát triển");
  };

  const calculateTotal = (order) => {
    // Nếu có orderDetail, tính tổng từ orderDetail
    if (order.orderDetail && order.orderDetail.length > 0) {
      let total = 0;
      order.orderDetail.forEach((item) => {
        const price = item.productDetail?.discountPrice || item.price || 0;
        total += price * (item.quantity || 0);
      });
      // Thêm phí ship nếu có
      if (order.typeShipData && order.typeShipData.price) {
        total += order.typeShipData.price;
      }
      // Trừ voucher nếu có
      if (order.voucherData && order.voucherData.typeVoucherOfVoucherData) {
        const voucher = order.voucherData.typeVoucherOfVoucherData;
        if (voucher.typeVoucher === "percent") {
          const discount = (total * voucher.value) / 100;
          total -= Math.min(discount, voucher.maxValue || 0);
        } else {
          total -= voucher.maxValue || 0;
        }
      }
      return Math.max(0, total);
    }
    // Nếu không có orderDetail, trả về 0 hoặc có thể lấy từ field total nếu có
    return order.total || 0;
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      // newStatus là object {code, value} từ ORDER_STATUS_LIST
      const statusObj =
        typeof newStatus === "object"
          ? newStatus
          : ORDER_STATUS_LIST.find(
              (s) => s.code === newStatus || s.value.toLowerCase() === newStatus.toLowerCase()
            );

      if (!statusObj || !statusObj.code) {
        toast.error("Không tìm thấy trạng thái");
        return;
      }

      const res = await updateStatusOrderService({
        id: orderId,
        statusId: statusObj.code,
      });

      if (res && res.errCode === 0) {
        toast.success("Cập nhật trạng thái thành công");
        // Reload data
        loadOrderData(numberPage * PAGINATION.pagerow);
      } else {
        toast.error(res?.errMessage || "Cập nhật trạng thái thất bại");
      }
    } catch (error) {
      console.error(error);
      toast.error("Có lỗi xảy ra khi cập nhật trạng thái");
    }
  };

  // Xử lý duyệt đơn hàng
  const handleApproveOrder = async (orderId) => {
    try {
      const statusObj = ORDER_STATUS_LIST.find(
        (s) => s.code === "CONFIRMED"
      );

      if (!statusObj) {
        toast.error("Không tìm thấy trạng thái");
        return;
      }

      const res = await updateStatusOrderService({
        id: orderId,
        statusId: statusObj.code,
      });

      if (res && res.errCode === 0) {
        toast.success("Duyệt đơn hàng thành công");
        loadOrderData(numberPage * PAGINATION.pagerow);
      } else {
        toast.error("Duyệt đơn hàng thất bại");
      }
    } catch (error) {
      console.error(error);
      toast.error("Có lỗi xảy ra khi duyệt đơn hàng");
    }
  };

  // Component Status Cell
  const StatusCell = ({ order }) => {
    // Nếu đã thanh toán online, hiển thị "Đã thanh toán"
    if (order.isPaymentOnlien == 1) {
      return <StatusBadge status="Đã thanh toán" />;
    }
    
    // Nếu chưa thanh toán, hiển thị trạng thái từ allcodes
    const statusValue = order.statusOrderData?.value || "Chờ xác nhận";
    const isDropdown = DROPDOWN_STATUSES.includes(statusValue.toLowerCase());

    if (isDropdown && ORDER_STATUS_LIST) {
      return (
        <StatusDropdown
          currentStatus={statusValue}
          orderId={order.id}
          onStatusChange={handleStatusUpdate}
          allStatuses={ORDER_STATUS_LIST}
        />
      );
    } else {
      return <StatusBadge status={statusValue} />;
    }
  };

  
  return (
    <div className="order-management-page">
      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="search-box">
          <i className="fas fa-search search-icon"></i>
          <input
            type="text"
            className="search-input"
            placeholder="Tìm kiếm mã đơn, tên khách, số điện thoại"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
          />
        </div>

        {/* Custom Status Dropdown */}
        <div className="status-filter-wrapper">
          <div
            className="status-filter-trigger"
            onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
          >
            <span>
              {StatusId === "ALL"
                ? "Tất cả"
                : dataStatusOrder?.find((s) => s.code === StatusId)?.value ||
                  "Tất cả"}
            </span>
            <i
              className={`fas fa-chevron-up ${
                isStatusDropdownOpen ? "open" : ""
              }`}
            ></i>
          </div>
          {isStatusDropdownOpen && (
            <div className="status-filter-dropdown">
              <div
                className={`status-filter-option ${
                  StatusId === "ALL" ? "selected" : ""
                }`}
                onClick={() => {
                  handleOnchangeStatus({ target: { value: "ALL" } });
                  setIsStatusDropdownOpen(false);
                }}
              >
                Tất cả
              </div>
              {dataStatusOrder && dataStatusOrder.length > 0 &&
                dataStatusOrder.map((item, index) => {
                  return (
                    <div
                      key={item.code || index}
                      className={`status-filter-option ${
                        StatusId === item.code ? "selected" : ""
                      }`}
                      onClick={() => {
                        handleOnchangeStatus({ target: { value: item.code } });
                        setIsStatusDropdownOpen(false);
                      }}
                    >
                      {item.value}
                    </div>
                  );
                })
              }
            </div>
          )}
        </div>

        {/* Date Picker với icon */}
        <div className="date-picker-wrapper">
          <i className="fas fa-calendar-alt date-icon"></i>
          <input
            type="date"
            placeholder="Từ ngày"
            className="dropdown_date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              handleDateChange();
            }}
          />
        </div>
        <div className="date-picker-wrapper">
          <i className="fas fa-calendar-alt date-icon"></i>
          <input
            type="date"
            placeholder="Đến ngày"
            className="dropdown_date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              handleDateChange();
            }}
          />
        </div>

        <button onClick={handleCreateNewOrder} className="button_submit">
          <i className="fas fa-plus icon_button"></i>
          Tạo đơn hàng mới
        </button>
      </div>
      {/* Order Table */}
      <div className="order-table-container">
        <table className="order-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Tên khách hàng</th>
              <th>Số điện thoại</th>
              <th>Tổng thanh toán</th>
              <th>Trạng thái đơn hàng</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {dataOrder && dataOrder.length > 0 ? (
              dataOrder.map((item, index) => {
                const statusValue = item.statusOrderData?.value || "";
                const isPending = statusValue.toLowerCase() === "chờ xác nhận";
                const total = calculateTotal(item);

                return (
                  <tr key={index}>
                    <td>{item.id}</td>
                    <td>
                      <div className="customer-info-cell">
                        <div className="customer-avatar">
                          {item.userData?.image ? (
                            <img
                              src={`data:image/jpeg;base64,${item.userData.image}`}
                              alt="Avatar"
                            />
                          ) : (
                            <div className="avatar-placeholder">
                              {item.userData?.firstName?.[0] || ""}
                              {item.userData?.lastName?.[0] || ""}
                            </div>
                          )}
                        </div>
                        <div className="customer-details">
                          <div className="customer-name">
                            {item.userData
                              ? `${item.userData.firstName || ""} ${
                                  item.userData.lastName || ""
                                }`.trim()
                              : "N/A"}
                          </div>
                          <div className="customer-email">
                            {item.userData?.email || "N/A"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{item.userData?.phonenumber || "N/A"}</td>
                    <td>{formatter(total)}</td>
                    <td>
                      <StatusCell order={item} />
                    </td>
                    <td>
                      {isPending ? (
                        <button
                          className="action-btn btn-duyet"
                          onClick={() => handleApproveOrder(item.id)}
                        >
                          Duyệt
                        </button>
                      ) : (
                        <Link
                          to={`/admin/order-detail/${item.id}`}
                          className="action-btn btn-xem-chi-tiet"
                        >
                          Xem chi tiết
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan="6"
                  className="text-center"
                  style={{ padding: "40px" }}
                >
                  Không có dữ liệu
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {count > 1 && (
        <div className="pagination">
          <ReactPaginate
            previousLabel={"Quay lại"}
            nextLabel={"Tiếp"}
            breakLabel={"..."}
            pageCount={count}
            marginPagesDisplayed={3}
            containerClassName={"pagination justify-content-center"}
            pageClassName={"page-item"}
            pageLinkClassName={"page-link"}
            previousLinkClassName={"page-link"}
            nextClassName={"page-item"}
            nextLinkClassName={"page-link"}
            breakLinkClassName={"page-link"}
            breakClassName={"page-item"}
            activeClassName={"active"}
            onPageChange={handleChangePage}
          />
        </div>
      )}

      {/* Create Order Modal */}
      <CreateOrderModal
        isOpen={isCreateOrderModalOpen}
        onClose={handleCloseCreateOrderModal}
        onContinue={handleContinueCreateOrder}
      />
    </div>
  );
};
export default memo(ManageOrder);
