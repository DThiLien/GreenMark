import React, { memo } from "react";
import { useEffect, useState, useCallback, useMemo } from "react";
import {
  getAllOrder,
  getDetailOrder,
  updateStatusOrderService,
} from "../../../services/userService";
import { toast } from "react-toastify";
import { PAGINATION } from "../../../utils/constant";
import ReactPaginate from "react-paginate";
import "./ManageOrder.scss";
import DetailOrder from "./DetailOrder";
import CreateOrderModal from "./CreateOrderModal";

// =================================================================
// CÁC HẰNG VÀ HÀM TIỆN ÍCH
// =================================================================

// Danh sách trạng thái đơn hàng (Dựa trên hình ảnh DB)
const ORDER_STATUS_LIST = [
  { code: "PAID", value: "Đã thanh toán" }, // id 1
  { code: "COMPLETED", value: "Hoàn thành" }, // id 2
  { code: "CONFIRMED", value: "Đã xác nhận" }, // id 3
  { code: "SHIPPING", value: "Đang vận chuyển" }, // id 4
  { code: "PENDING", value: "Chờ xác nhận" }, // id 5
  { code: "CANCELLED", value: "Đã hủy" }, // id 6
  { code: "REJECTED", value: "Từ chối" }, // id 7
];

// Các trạng thái có thể chỉnh sửa qua dropdown (TRỪ HOÀN THÀNH)
const DROPDOWN_STATUSES = [
  "chờ xác nhận",
  "đã thanh toán",
  "đã xác nhận",
  "đang vận chuyển",
  "đã hủy",
  "từ chối",
];

// Hàm format số tiền
const formatter = (value) => {
  if (value === null || value === undefined) return "0 ₫";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
  }).format(value);
};

// Hàm capitalize
const capitalizeFirstLetter = (string) => {
  if (!string) return "";
  const lower = string.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

// Lấy chữ cái đầu của tên
const getInitials = (fullName) => {
  if (!fullName) return "";
  const parts = fullName
    .split(/\s+/)
    .filter((p) => p && p.length > 0)
    .slice(0, 2);
  return parts.map((p) => p.charAt(0).toUpperCase()).join("");
};

// Normalize image data
const getImageSrc = (image) => {
  if (!image) return "";

  if (typeof image === "string") {
    if (image.startsWith("data:")) return image;
    return `data:image/jpeg;base64,${image}`;
  }

  if (typeof image === "object" && image.data) {
    try {
      const arr = image.data;
      const bytes = new Uint8Array(arr);
      let binary = "";
      const chunkSize = 0x8000;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode.apply(
          null,
          bytes.subarray(i, i + chunkSize)
        );
      }
      return "data:image/jpeg;base64," + window.btoa(binary);
    } catch (err) {
      console.error("getImageSrc error:", err);
      return "";
    }
  }

  return "";
};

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
    case "từ chối":
      return "status-da-tu-choi";
    case "đã thanh toán":
      return "status-da-thanh-toan";
    default:
      return "status-default";
  }
};

// =================================================================
// CÁC SUB-COMPONENT
// =================================================================

// Component Status Badge
const StatusBadge = memo(({ status }) => (
  <span className={`status-badge ${getStatusClassName(status)}`}>
    {capitalizeFirstLetter(status)}
  </span>
));

// Component Status Dropdown
const StatusDropdown = memo(
  ({ currentStatus, orderId, onStatusChange, allStatuses, showPaidBadge }) => {
    const [isOpen, setIsOpen] = useState(false);

    const handleSelectStatus = async (newStatus) => {
      await onStatusChange(orderId, newStatus.code);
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
          <span className="status-label">
            {capitalizeFirstLetter(currentStatus)}
          </span>
          {/* {showPaidBadge && (
            <span className="paid-indicator">Đã thanh toán</span>
          )} */}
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
  }
);

// Component Status Cell (SỬA LỖI: Wrap bằng memo thay vì useCallback/useMemo)
const StatusCellComponent = ({ order, handleStatusUpdate, allStatuses }) => {
  // Lấy trạng thái từ DB
  const dbStatusValue = order.statusOrderData?.value || "Chờ xác nhận";
  const dbCode = order.statusOrderData?.code || order.statusId;

  // Hiển thị chỉ báo 'Đã thanh toán' nếu thanh toán online và chưa kết thúc
  const showPaidBadge =
    order.isPaymentOnlien === 1 &&
    !["COMPLETED", "CANCELLED", "REJECTED"].includes(dbCode);

  // Quyết định có dùng dropdown hay không:
  // - chỉ dùng dropdown khi label nằm trong DROPDOWN_STATUSES
  // - nhưng nếu DB code là PENDING và đã thanh toán online (isPaymentOnlien===1),
  //   thì *không* hiển thị dropdown theo yêu cầu
  const isDropdownCandidate = DROPDOWN_STATUSES.includes(
    dbStatusValue.toLowerCase()
  );
  const hideDropdownWhenPaidPending =
    dbCode === "PENDING" && order.isPaymentOnlien === 1;
  const isDropdown = isDropdownCandidate && !hideDropdownWhenPaidPending;

  // Lọc danh sách trạng thái cho Dropdown
  const dropdownStatuses = allStatuses.filter((s) =>
    DROPDOWN_STATUSES.includes(s.value.toLowerCase())
  );

  if (isDropdown) {
    return (
      <StatusDropdown
        currentStatus={dbStatusValue}
        orderId={order.id}
        onStatusChange={handleStatusUpdate}
        allStatuses={dropdownStatuses}
        showPaidBadge={showPaidBadge}
      />
    );
  }

  // Nếu không hiển thị dropdown, show StatusBadge và badge 'Đã thanh toán' nếu cần
  return (
    <>
      <StatusBadge status={dbStatusValue} />
      {showPaidBadge && <span className="paid-indicator">Đã thanh toán</span>}
    </>
  );
};

const StatusCell = memo(StatusCellComponent);

// =================================================================
// MAIN COMPONENT: ManageOrder
// =================================================================

const ManageOrder = () => {
  const [dataOrder, setdataOrder] = useState([]);
  const [count, setCount] = useState(0);
  const [numberPage, setnumberPage] = useState(0);
  const dataStatusOrder = ORDER_STATUS_LIST;
  const [StatusId, setStatusId] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [isCreateOrderModalOpen, setIsCreateOrderModalOpen] = useState(false);

  // === LOGIC MODAL CHI TIẾT ===
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedOrderData, setSelectedOrderData] = useState(null);

  // Hàm tải dữ liệu đơn hàng
  const loadOrderData = useCallback(
    async (pageOffset) => {
      try {
        const arrData = await getAllOrder({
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
      } catch (error) {
        console.log(error);
      }
    },
    [StatusId, searchTerm, fromDate, toDate]
  );

  useEffect(() => {
    loadOrderData(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Xử lý thay đổi ngày tháng
  let handleDateChange = () => {
    setnumberPage(0);
    loadOrderData(0);
  };

  // Đóng dropdown lọc trạng thái khi click bên ngoài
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

  // Xử lý thay đổi trạng thái lọc
  let handleOnchangeStatus = (code) => {
    setStatusId(code);
    setnumberPage(0);
    loadOrderData(0);
  };

  // Xử lý tìm kiếm
  let handleSearch = () => {
    setnumberPage(0);
    loadOrderData(0);
  };

  // Xử lý phân trang
  let handleChangePage = async (number) => {
    const newPage = number.selected;
    setnumberPage(newPage);
    loadOrderData(newPage * PAGINATION.pagerow);
  };

  // Tính toán tổng tiền
  const calculateTotal = (order) => {
    if (typeof order.totalPayment === "number") {
      return order.totalPayment;
    }

    if (order.orderDetail && order.orderDetail.length > 0) {
      let total = 0;
      order.orderDetail.forEach((item) => {
        const price = item.realPrice || item.price || 0;
        total += price * (item.quantity || 0);
      });
      const discount = order.voucher || order.voucherData?.value || 0;
      const shippingFee = order.shippingFee || 0;

      return Math.max(0, total - discount + shippingFee);
    }
    return order.total || 0;
  };

  // Cập nhật trạng thái đơn hàng (SỬA LỖI: Cập nhật state ngay lập tức)
  const handleStatusUpdate = useCallback(
    async (orderId, newStatus) => {
      try {
        const statusObj = ORDER_STATUS_LIST.find(
          (s) =>
            s.code === newStatus ||
            s.value.toLowerCase() === (newStatus?.toLowerCase() || "")
        );

        if (!statusObj || !statusObj.code) {
          toast.error("Trạng thái không hợp lệ");
          return;
        }

        const res = await updateStatusOrderService({
          id: orderId,
          statusId: statusObj.code,
        });

        if (res && res.errCode === 0) {
          toast.success("Cập nhật trạng thái thành công");

          // ✨ CẬP NHẬT TRẠNG THÁI NGAY LẬP TỨC TRONG STATE dataOrder
          setdataOrder((prevData) =>
            prevData.map((order) => {
              if (order.id === orderId) {
                return {
                  ...order,
                  statusId: statusObj.code,
                  // Cập nhật statusOrderData để StatusCell hiển thị đúng giá trị tiếng Việt
                  statusOrderData: {
                    code: statusObj.code,
                    value: statusObj.value,
                  },
                  // Xử lý logic thanh toán online/PAID
                  isPaymentOnlien:
                    statusObj.code === "PAID" ? 1 : order.isPaymentOnlien,
                };
              }
              return order;
            })
          );

          // Tải lại dữ liệu trang hiện tại (để đồng bộ hóa)
          loadOrderData(numberPage * PAGINATION.pagerow);
        } else {
          toast.error(res?.errMessage || "Cập nhật trạng thái thất bại");
        }
      } catch (error) {
        console.error(error);
        toast.error("Có lỗi xảy ra khi cập nhật trạng thái");
      }
    },
    // numberPage là dependency cần thiết vì nó quyết định loadOrderData tải trang nào
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [loadOrderData, numberPage]
  );

  // Xử lý duyệt đơn hàng (chuyển PENDING/PAID -> CONFIRMED)
  const handleApproveOrder = async (orderId) => {
    await handleStatusUpdate(orderId, "CONFIRMED");
  };

  // Xử lý Modal tạo đơn hàng
  const handleCreateNewOrder = () => {
    setIsCreateOrderModalOpen(true);
  };
  const handleCloseCreateOrderModal = () => {
    setIsCreateOrderModalOpen(false);
    loadOrderData(numberPage * PAGINATION.pagerow); // Tải lại sau khi tạo
  };
  const handleContinueCreateOrder = (data) => {
    console.log("Order data:", data);
    toast.info("Chức năng chọn sản phẩm đang được phát triển");
  };

  // === LOGIC XỬ LÝ MODAL CHI TIẾT ===
  const handleOpenDetailModal = async (orderId) => {
    try {
      // Try to fetch full order detail from server to ensure product names/images are present
      const res = await getDetailOrder(orderId);
      if (res && res.data && res.data.errCode === 0) {
        setSelectedOrderData(res.data.data);
      } else if (res && res.data) {
        // fallback: use list item if API didn't return enriched data
        const order = dataOrder.find((item) => item.id === orderId);
        setSelectedOrderData(order || null);
      } else {
        const order = dataOrder.find((item) => item.id === orderId);
        setSelectedOrderData(order || null);
      }
    } catch (err) {
      console.error("Failed to load order detail:", err);
      const order = dataOrder.find((item) => item.id === orderId);
      setSelectedOrderData(order || null);
    } finally {
      setIsDetailModalOpen(true);
    }
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedOrderData(null);
    // Tải lại dữ liệu trang quản lý để cập nhật trạng thái
    loadOrderData(numberPage * PAGINATION.pagerow);
  };

  // Lấy dữ liệu đơn hàng được chọn để truyền vào DetailOrder
  const selectedOrder = useMemo(() => {
    if (selectedOrderData) {
      return {
        ...selectedOrderData,
        OrderStatus:
          selectedOrderData.statusOrderData?.code || selectedOrderData.statusId,
      };
    }
    return null;
  }, [selectedOrderData]);

  return (
    <div className="order-management-page">
      {/* ================================================= */}
      {/* Filter Bar */}
      {/* ================================================= */}
      <div className="filter-bar">
        {/* Search Box */}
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

        {/* Custom Status Dropdown Filter */}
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
                  handleOnchangeStatus("ALL");
                  setIsStatusDropdownOpen(false);
                }}
              >
                Tất cả
              </div>
              {dataStatusOrder &&
                dataStatusOrder.length > 0 &&
                dataStatusOrder.map((item, index) => {
                  return (
                    <div
                      key={item.code || index}
                      className={`status-filter-option ${
                        StatusId === item.code ? "selected" : ""
                      }`}
                      onClick={() => {
                        handleOnchangeStatus(item.code);
                        setIsStatusDropdownOpen(false);
                      }}
                    >
                      {item.value}
                    </div>
                  );
                })}
            </div>
          )}
        </div>

        {/* Date Picker */}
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

        {/* Create Order Button */}
        <button onClick={handleCreateNewOrder} className="button_submit">
          <i className="fas fa-plus icon_button"></i>
          Tạo đơn hàng mới
        </button>
      </div>

      {/* ------------------------------------------------------------------ */}

      {/* ================================================= */}
      {/* Order Table */}
      {/* ================================================= */}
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
                // Tính trạng thái để hiển thị nút Thao tác: chỉ 'Duyệt' khi DB code là PENDING hoặc PAID
                const dbCode = item.statusOrderData?.code || item.statusId;
                const isPending = dbCode === "PENDING" || dbCode === "PAID";

                const total = calculateTotal(item);
                const customerName = item.userData
                  ? `${item.userData.firstName || ""} ${
                      item.userData.lastName || ""
                    }`.trim()
                  : "";
                const rawAvatar =
                  item.userData?.image ||
                  item.addressUser?.image ||
                  item.addressUser?.user?.image ||
                  "";
                const customerAvatar = rawAvatar ? getImageSrc(rawAvatar) : "";
                const customerInitials =
                  getInitials(customerName) ||
                  getInitials(item.userData?.email) ||
                  getInitials(item.addressUser?.shipName) ||
                  "N/A";

                return (
                  <tr key={item.id || index}>
                    <td>{item.id}</td>
                    <td>
                      <div className="customer-info-cell">
                        <div className="customer-detail-avatar">
                          {customerAvatar ? (
                            <img
                              src={customerAvatar}
                              alt={customerName || "Avatar"}
                            />
                          ) : (
                            <div className="avatar-placeholder">
                              {customerInitials}
                            </div>
                          )}
                        </div>
                        <div className="customer-details">
                          <div className="customer-name">
                            {customerName || "N/A"}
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
                      {/* SỬ DỤNG StatusCell đã được memo */}
                      <StatusCell
                        order={item}
                        handleStatusUpdate={handleStatusUpdate}
                        allStatuses={dataStatusOrder}
                      />
                    </td>
                    <td>
                      {/* Logic nút Thao tác */}
                      {isPending ? (
                        <button
                          className="action-btn btn-duyet"
                          onClick={() => handleApproveOrder(item.id)}
                        >
                          Duyệt
                        </button>
                      ) : (
                        <button
                          className="action-btn btn-xem-chi-tiet"
                          onClick={() => handleOpenDetailModal(item.id)}
                        >
                          Xem chi tiết
                        </button>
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
                  style={{
                    padding: "40px",
                    textAlign: "center",
                    color: "#6b7280",
                  }}
                >
                  Không có dữ liệu
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ------------------------------------------------------------------ */}

      {/* ================================================= */}
      {/* Pagination */}
      {/* ================================================= */}
      {count > 1 && (
        <div className="pagination">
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

      {/* ================================================= */}
      {/* MODALS */}
      {/* ================================================= */}

      {/* Modal Tạo đơn hàng */}
      <CreateOrderModal
        isOpen={isCreateOrderModalOpen}
        onClose={handleCloseCreateOrderModal}
        onContinue={handleContinueCreateOrder}
      />

      {/* Modal Chi tiết Đơn hàng (Popup) */}
      {isDetailModalOpen && (
        <DetailOrder
          isOpen={isDetailModalOpen}
          orderId={selectedOrderData?.id}
          onClose={handleCloseDetailModal}
        />
      )}
    </div>
  );
};

export default memo(ManageOrder);
