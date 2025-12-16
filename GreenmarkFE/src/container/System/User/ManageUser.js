import React, { memo, useState, useEffect, useCallback } from "react";
import {
  getAllUsers,
  DeleteUserService,
  UpdateUserService,
  getAllOrdersByUser,
} from "../../../services/userService";
import { toast } from "react-toastify";
import { PAGINATION } from "../../../utils/constant";
import ReactPaginate from "react-paginate";
import "./ManageUser.scss";
import AddCustomerModal from "./AddCustomerModal";
import { Link } from "react-router-dom";

// =================================================================
// CÁC HÀM TIỆN ÍCH
// =================================================================

// Danh sách trạng thái khách hàng
const USER_STATUS_LIST = [
  { code: "ACTIVE", value: "Hoạt động", isActive: 1 },
  { code: "INACTIVE", value: "Không hoạt động", isActive: 0 },
];

// Hàm lấy chữ cái đầu của tên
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
    // Remove whitespace/newlines that may break base64
    image = image.trim().replace(/\s/g, "");

    // If backend now returns a full URL, use it directly
    if (image.startsWith("http://") || image.startsWith("https://")) {
      return image;
    }

    // If already has data: prefix, return as is
    if (image.startsWith("data:")) return image;

    // Check if the base64 string itself contains the data URL prefix (double encoded)
    // This happens when image is stored as base64(data:image/jpeg;base64,...)
    try {
      // Try to decode a portion to check if it starts with "data:image"
      const testLength = Math.min(100, image.length);
      const decoded = atob(image.substring(0, testLength));
      if (decoded.startsWith("data:image")) {
        // Image is already a data URL encoded in base64, decode the whole thing
        return atob(image);
      }
    } catch (e) {
      // Not a double-encoded data URL or invalid base64, proceed normally
    }
    
    // If string is not valid base64 charset, assume binary string and convert
    const base64Regex = /^[A-Za-z0-9+/=]+$/;
    if (!base64Regex.test(image)) {
      try {
        image = window.btoa(unescape(encodeURIComponent(image)));
      } catch (err) {
        console.error("Could not convert binary image string:", err);
        return "";
      }
    }

    // Ensure padding for base64 length % 4
    const paddingNeeded = image.length % 4;
    if (paddingNeeded !== 0) {
      image = image.padEnd(image.length + (4 - paddingNeeded), "=");
    }

    // Detect mime type from base64 signature (fallback to jpeg)
    let mime = "image/jpeg";
    const signature = image.substring(0, 10);
    if (signature.startsWith("iVBORw0KG")) mime = "image/png"; // PNG
    else if (signature.startsWith("R0lGODdh") || signature.startsWith("R0lGODlh"))
      mime = "image/gif";
    else if (signature.startsWith("UklGR")) mime = "image/webp";

    // Backend sends base64 string (pure base64 without prefix), add the prefix
    return `data:${mime};base64,${image}`;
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

// Lấy ảnh sản phẩm từ nhiều nguồn trong order detail rồi chuẩn hóa
const getProductImageFromDetail = (detail) => {
  if (!detail) return "";

  const sources = [
    detail.image,
    detail.product?.mainImage,
    detail.product?.image,
    detail.product?.thumbnail,
    Array.isArray(detail.product?.productImage) &&
      detail.product.productImage[0]?.image,
    detail.productDetail?.image,
    detail.productDetail?.mainImage,
    Array.isArray(detail.productDetail?.productImage) &&
      detail.productDetail.productImage[0]?.image,
    Array.isArray(detail.productImage) && detail.productImage[0]?.image,
  ].filter(Boolean);

  for (const src of sources) {
    const normalized = getImageSrc(src);
    if (normalized) return normalized;
  }

  return "";
};

// Định dạng tiền tệ VND
const formatCurrency = (value) => {
  if (!value || isNaN(value)) return "0đ";
  try {
    return `${Number(value).toLocaleString("vi-VN")}đ`;
  } catch (e) {
    return "0đ";
  }
};

// Bản đồ trạng thái đơn hàng cho mục "Đơn hàng gần đây"
const ORDER_STATUS_MAP = {
  PENDING: { label: "Chờ xác nhận", className: "status-cho-xac-nhan" },
  CONFIRMED: { label: "Đã xác nhận", className: "status-da-xac-nhan" },
  SHIPPING: { label: "Đang vận chuyển", className: "status-dang-van-chuyen" },
  COMPLETED: { label: "Hoàn thành", className: "status-hoan-thanh" },
  CANCELLED: { label: "Đã hủy", className: "status-da-huy" },
};

const getOrderStatusInfo = (statusCode) => {
  if (!statusCode) {
    return { label: "--", className: "status-default-pill" };
  }
  const info = ORDER_STATUS_MAP[statusCode];
  if (info) return info;
  return { label: statusCode, className: "status-default-pill" };
};

// Định dạng ngày (dd/MM/yyyy)
const formatDate = (value) => {
  if (!value) return "--";

  let dateValue = value;

  // Convert seconds-based timestamp to milliseconds
  if (typeof value === "number" && value < 1e12) {
    dateValue = value * 1000;
  }
  if (typeof value === "string") {
    const numeric = Number(value);
    if (!Number.isNaN(numeric)) {
      dateValue = numeric < 1e12 ? numeric * 1000 : numeric;
    }
  }

  const date = new Date(dateValue);
  if (isNaN(date.getTime())) return "--";
  return date.toLocaleDateString("vi-VN");
};

const getGenderLabel = (customer) => {
  if (!customer) return "--";
  const code = customer.genderId || customer.gender;
  if (!code) return "--";
  switch (code) {
    case "M":
    case "G1":
      return "Nam";
    case "F":
    case "FE":
    case "G2":
      return "Nữ";
    case "O":
    case "G3":
      return "Khác";
    default:
      return typeof code === "string" ? code : "--";
  }
};

// Hàm ánh xạ trạng thái sang class CSS
const getStatusClassName = (isActive) => {
  if (isActive === undefined || isActive === null) return "status-default";
  return isActive ? "status-active" : "status-inactive";
};

// Component Status Badge
const StatusBadge = memo(({ isActive, statusValue }) => (
  <span className={`status-badge ${getStatusClassName(isActive)}`}>
    {statusValue || "N/A"}
  </span>
));

// =================================================================
// MODAL: Customer Detail
// =================================================================
const CustomerDetailModal = memo(
  ({
    isOpen,
    onClose,
    customer,
    onResetPassword,
    onLockAccount,
    onEdit,
    orderHistory = [],
  }) => {
  const [activeTab, setActiveTab] = useState("info");

  if (!isOpen || !customer) return null;

  const customerName = `${customer.firstName || ""} ${
    customer.lastName || ""
  }`.trim();
  const customerAvatar = customer.image ? getImageSrc(customer.image) : "";
  const customerInitials =
    getInitials(customerName) || getInitials(customer.email) || "N/A";
  const customerId = `FH${String(customer.id || "").padStart(6, "0")}`;

  const stats = {
    totalOrders: customer.orderCount || 0,
    totalSpend: customer.totalSpend || 0,
    averageValue:
      customer.orderCount && customer.totalSpend
        ? Math.round(customer.totalSpend / customer.orderCount)
        : 0,
    lastOrderDate: customer.lastOrderDate || customer.updatedAt,
  };

  const recentOrders = customer.recentOrders || [];

  return (
    <div className="customer-detail-modal">
      <div className="customer-detail-dialog">
        <div className="modal-header">
          <div className="modal-title">
            <span>Chi tiết khách hàng</span>
          </div>
          <button className="modal-close" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="modal-body">
          <div className="customer-summary">
            <div className="avatar-wrapper large">
              {customerAvatar ? (
                <img src={customerAvatar} alt={customerName || "Avatar"} />
              ) : (
                <div className="avatar-placeholder">{customerInitials}</div>
              )}
            </div>
            <div className="customer-meta">
              <div className="customer-name">{customerName || "N/A"}</div>
              <div className="customer-email">{customer.email || "N/A"}</div>
              <div className="customer-phone">{customer.phonenumber || "N/A"}</div>
            </div>
          </div>

          <div className="customer-tabs">
            <button
              className={activeTab === "info" ? "active" : ""}
              onClick={() => setActiveTab("info")}
            >
              Chi tiết khách hàng
            </button>
            <button
              className={activeTab === "statistic" ? "active" : ""}
              onClick={() => setActiveTab("statistic")}
            >
              Thống kê đặt hàng
            </button>
            <button
              className={activeTab === "history" ? "active" : ""}
              onClick={() => setActiveTab("history")}
            >
              Lịch sử đặt hàng
            </button>
          </div>

          <div className="tab-panels">
            {/* Chi tiết khách hàng */}
            {activeTab === "info" && (
              <div className="tab-panel info-tab">
                <div className="info-grid">
                  <div className="info-row">
                    <span className="label">Mã khách hàng</span>
                    <span className="value">{customerId}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Họ và tên</span>
                    <span className="value">{customerName || "N/A"}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Email</span>
                    <span className="value">{customer.email || "N/A"}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Số điện thoại</span>
                    <span className="value">{customer.phonenumber || "N/A"}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Quốc gia</span>
                    <span className="value">{customer.country || "Việt Nam"}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Ngày sinh</span>
                    <span className="value">
                      {formatDate(customer.birthday || customer.dob)}
                    </span>
                  </div>
                  <div className="info-row">
                    <span className="label">Giới tính</span>
                    <span className="value">{getGenderLabel(customer)}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Địa chỉ</span>
                    <span className="value">{customer.address || "--"}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Số lần đặt hàng</span>
                    <span className="value">{stats.totalOrders}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Lần mua cuối cùng</span>
                    <span className="value">{formatDate(stats.lastOrderDate)}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Ngày tham gia</span>
                    <span className="value">{formatDate(customer.createdAt)}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Trạng thái</span>
                    <span className="value">
                      <StatusBadge
                        isActive={customer.isActive ?? true}
                        statusValue={
                          (customer.isActive ?? true)
                            ? "Hoạt động"
                            : "Không hoạt động"
                        }
                      />
                    </span>
                  </div>
                </div>

                <div className="info-actions">
                  <button className="btn outline" onClick={onResetPassword}>
                    <i className="fas fa-undo-alt"></i>
                    Đặt lại mật khẩu
                  </button>
                  <button className="btn danger" onClick={onLockAccount}>
                    <i className="fas fa-lock"></i>
                    {customer.isActive ? "Khóa tài khoản" : "Mở khóa tài khoản"}
                  </button>
                  <button className="btn primary" onClick={onEdit}>
                    <i className="fas fa-edit"></i>
                    Chỉnh sửa
                  </button>
                </div>
              </div>
            )}
          {/* Thống kê đặt hàng */}
            {activeTab === "statistic" && (
              <div className="tab-panel statistic-tab">
                <div className="stat-cards">
                  <div className="stat-card success">
                    <div className="stat-icon">
                      <i className="fas fa-shopping-bag"></i>
                    </div>
                    <div className="stat-content">
                      <div className="stat-label">Tổng số đơn hàng đã đặt</div>
                      <div className="stat-value">{stats.totalOrders}</div>
                    </div>
                  </div>
                  <div className="stat-card primary">
                    <div className="stat-icon">
                      <i className="fas fa-sack-dollar"></i>
                    </div>
                    <div className="stat-content">
                      <div className="stat-label">Tổng chi tiêu</div>
                      <div className="stat-value">{formatCurrency(stats.totalSpend)}</div>
                    </div>
                  </div>
                  <div className="stat-card warning">
                    <div className="stat-icon">
                      <i className="fas fa-cube"></i>
                    </div>
                    <div className="stat-content">
                      <div className="stat-label">Giá trị trung bình</div>
                      <div className="stat-value">
                        {formatCurrency(stats.averageValue)}
                      </div>
                    </div>
                  </div>
                  <div className="stat-card info">
                    <div className="stat-icon">
                      <i className="fas fa-clock"></i>
                    </div>
                    <div className="stat-content">
                      <div className="stat-label">Đơn hàng gần nhất</div>
                      <div className="stat-value">
                        {formatDate(stats.lastOrderDate)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="recent-orders">
                  <div className="section-title">Đơn hàng gần đây</div>
                  {recentOrders.length === 0 && (
                    <div className="empty-state">Chưa có dữ liệu đơn hàng</div>
                  )}
                  {recentOrders.map((order, idx) => {
                    const statusInfo = getOrderStatusInfo(order.status);
                    return (
                      <div key={idx} className="recent-order-row">
                        <div className="order-info">
                          <div className="order-code">
                            {order.code || "N/A"}
                          </div>
                          <div className="order-date">
                            {formatDate(order.date)}
                          </div>
                        </div>
                        <div className="order-status">
                          <span
                            className={`order-status-pill ${statusInfo.className}`}
                          >
                            {statusInfo.label}
                          </span>
                        </div>
                        <div className="order-amount">
                          {formatCurrency(order.total || 0)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "history" && (
              <div className="tab-panel history-tab">
                <div className="history-controls">
                  <div className="search-field">
                    <i className="fas fa-search"></i>
                    <input placeholder="Tìm kiếm tên/ Mã sản phẩm" />
                  </div>
                  <div className="status-field">
                    <span>Trạng thái</span>
                    <i className="fas fa-chevron-down"></i>
                  </div>
                </div>

                {orderHistory.length === 0 && (
                  <div className="empty-state">Chưa có lịch sử đặt hàng</div>
                )}

                {orderHistory.map((order, idx) => {
                  const statusInfo = getOrderStatusInfo(order.status);
                  return (
                    <div key={idx} className="history-card">
                      <div className="history-header">
                        <div className="history-code">
                          Đơn hàng <span>{order.code || "N/A"}</span>
                        </div>
                        <div className="history-time">
                          {formatDate(order.date)}
                        </div>
                      </div>
                      <div className="history-products">
                        {order.products?.map((p, index) => {
                          const productImage = p.image || "";
                          const shouldShowPlaceholder = !productImage;
                          const productInitials =
                            getInitials(p.name) || "SP";

                          return (
                            <div key={index} className="product-chip">
                              <div
                                className={`product-thumb ${
                                  shouldShowPlaceholder ? "placeholder" : ""
                                }`}
                              >
                                {productImage ? (
                                  <img src={productImage} alt={p.name || ""} />
                                ) : (
                                  <span>{productInitials}</span>
                                )}
                              </div>
                              <div className="product-info">
                                <div className="product-name">{p.name}</div>
                                <div className="product-price">
                                  {p.quantity || 1}x {formatCurrency(p.price)}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="history-footer">
                        <div
                          className={`history-status status-pill ${statusInfo.className}`}
                        >
                          {statusInfo.label}
                        </div>
                        <div className="history-total">
                          Tổng thanh toán{" "}
                          <span>{formatCurrency(order.total || 0)}</span>
                        </div>
                        <button className="btn outline small">
                          Xem chi tiết
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
  }
);

// =================================================================
// MAIN COMPONENT: ManageUser
// =================================================================

const ManageUser = () => {
  const [dataUser, setdataUser] = useState([]);
  const [count, setCount] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0); // Total count of users
  const [numberPage, setnumberPage] = useState(0);
  const [StatusId, setStatusId] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [isAddCustomerModalOpen, setIsAddCustomerModalOpen] = useState(false);
  const [orderCounts, setOrderCounts] = useState({}); // Store order counts for each user
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isEditCustomerModalOpen, setIsEditCustomerModalOpen] = useState(false);
  const [editCustomerData, setEditCustomerData] = useState(null);
  const [orderHistory, setOrderHistory] = useState([]);

  // Hàm tải dữ liệu khách hàng
  const loadUserData = useCallback(
    async (pageOffset) => {
      try {
        const arrData = await getAllUsers({
          limit: PAGINATION.pagerow,
          offset: pageOffset,
          keyword: searchTerm,
        });
        if (arrData && arrData.errCode === 0) {
          let filteredData = arrData.data;

          // Filter by status on frontend (since backend hardcodes S1)
          if (StatusId !== "ALL") {
            filteredData = arrData.data.filter((user) => {
              const activeFlag = user.isActive === 1 || user.isActive === true;
              if (StatusId === "ACTIVE") return activeFlag;
              if (StatusId === "INACTIVE") return !activeFlag;
              return true;
            });
          }

          setdataUser(filteredData);
          // Use filtered count for pagination calculation
          const filteredCount = filteredData.length;
          setTotalUsers(filteredCount); // Store total count of filtered users
          setCount(Math.ceil(filteredCount / PAGINATION.pagerow));

          // Store order counts from API response
          const counts = {};
          filteredData.forEach((user) => {
            counts[user.id] = user.orderCount || 0;
          });
          setOrderCounts(counts);
        }
      } catch (error) {
        console.log(error);
      }
    },
    [StatusId, searchTerm]
  );

  useEffect(() => {
    loadUserData(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    loadUserData(0);
  };

  // Xử lý tìm kiếm
  let handleSearch = () => {
    setnumberPage(0);
    loadUserData(0);
  };

  // Xử lý phân trang
  let handleChangePage = async (number) => {
    const newPage = number.selected;
    setnumberPage(newPage);
    loadUserData(newPage * PAGINATION.pagerow);
  };

  // Xử lý xóa khách hàng
  let handleDeleteUser = async (event, id) => {
    event.preventDefault();
    if (window.confirm("Bạn có chắc chắn muốn xóa khách hàng này?")) {
      let res = await DeleteUserService(id);
      if (res && res.errCode === 0) {
        toast.success("Xóa khách hàng thành công");
        loadUserData(numberPage * PAGINATION.pagerow);
      } else {
        toast.error("Xóa khách hàng thất bại");
      }
    }
  };

  // Xử lý Modal thêm khách hàng
  const handleOpenAddCustomerModal = () => {
    setIsAddCustomerModalOpen(true);
  };

  const handleCloseAddCustomerModal = () => {
    setIsAddCustomerModalOpen(false);
    loadUserData(numberPage * PAGINATION.pagerow); // Tải lại sau khi thêm
  };

  // Generate customer ID (you may want to use actual ID from backend)
  const generateCustomerId = (userId) => {
    // Simple hash-based ID generation
    return `FH${String(userId).padStart(6, "0")}`;
  };

  // ------------------------------------------------------------------
  // Modal handlers
  const openDetailModal = (customer) => {
    setSelectedCustomer(customer);
    setIsViewModalOpen(true);
    loadOrderHistory(customer?.id);
  };

  const closeDetailModal = () => {
    setIsViewModalOpen(false);
    setSelectedCustomer(null);
    setOrderHistory([]);
  };

  const openEditCustomerModal = () => {
    if (!selectedCustomer) return;
    setEditCustomerData(selectedCustomer);
    setIsEditCustomerModalOpen(true);
  };

  const closeEditCustomerModal = () => {
    setIsEditCustomerModalOpen(false);
    setEditCustomerData(null);
  };

  const refreshAfterSave = () => {
    loadUserData(numberPage * PAGINATION.pagerow);
  };

  // Load order history for selected customer
  const loadOrderHistory = useCallback(
    async (userId) => {
      if (!userId) {
        setOrderHistory([]);
        return;
      }
      try {
        const res = await getAllOrdersByUser(userId);
        if (res && res.errCode === 0 && Array.isArray(res.data)) {
          // Some APIs return nested orders inside data[i].order; flatten if needed
          let orders = [];
          res.data.forEach((item) => {
            if (Array.isArray(item?.order)) {
              orders = orders.concat(item.order);
            } else if (item) {
              orders.push(item);
            }
          });

          const mapped = orders.map((o) => {
            // Normalize products list from orderDetail
            const products = Array.isArray(o.orderDetail)
              ? o.orderDetail.map((d) => ({
                  name:
                    d.product?.name ||
                    d.productDetail?.name ||
                    d.productName ||
                    "Sản phẩm",
                  quantity: d.quantity || 0,
                  price:
                    d.realPrice ||
                    d.product?.price ||
                    d.productDetail?.price ||
                    d.price ||
                    0,
                  image: getProductImageFromDetail(d),
                }))
              : [];
            const totalQuantity = products.reduce(
              (sum, p) => sum + (Number(p.quantity) || 0),
              0
            );
            const total =
              products.reduce(
                (sum, p) =>
                  sum + (Number(p.quantity) || 0) * (Number(p.price) || 0),
                0
              ) || o.totalPrice || o.total || 0;

            return {
              code: o.code || `FH${String(o.id || "").padStart(6, "0")}`,
              date: o.createdAt || o.date,
              status:
                o.orderstatus ||
                o.statusId ||
                o.status ||
                o.statusOrderData?.code,
              statusLabel:
                o.statusOrderData?.value ||
                o.statusLabel ||
                o.orderstatus ||
                o.status,
              products,
              quantity: totalQuantity,
              total,
            };
          });

          setOrderHistory(mapped);
        } else {
          setOrderHistory([]);
        }
      } catch (error) {
        console.error("Error load order history:", error);
        setOrderHistory([]);
      }
    },
    []
  );

  // Reset password to default
  const handleResetPassword = async () => {
    if (!selectedCustomer) return;
    try {
      const res = await UpdateUserService({
        id: selectedCustomer.id,
        password: "Greentech123@",
      });
      if (res && res.errCode === 0) {
        toast.success("Đặt lại mật khẩu thành công");
      } else {
        toast.error(res?.errMessage || "Không thể đặt lại mật khẩu");
      }
    } catch (error) {
      console.error(error);
      toast.error("Lỗi khi đặt lại mật khẩu");
    }
  };

  // Lock account -> status S2
  const handleLockAccount = async () => {
    if (!selectedCustomer) return;
    try {
      const newStatus = selectedCustomer.isActive ? 0 : 1;
      const res = await UpdateUserService({
        id: selectedCustomer.id,
        isActive: newStatus,
      });
      if (res && res.errCode === 0) {
        toast.success(
          newStatus === 0
            ? "Khóa tài khoản thành công"
            : "Mở khóa tài khoản thành công"
        );
        setSelectedCustomer({ ...selectedCustomer, isActive: newStatus });
        refreshAfterSave();
      } else {
        toast.error(res?.errMessage || "Không thể khóa tài khoản");
      }
    } catch (error) {
      console.error(error);
      toast.error("Lỗi khi khóa tài khoản");
    }
  };

  return (
    <div className="customer-management-page">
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
            placeholder="Tìm kiếm mã khách hàng, tên, email, số điện thoại"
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
                : USER_STATUS_LIST.find((s) => s.code === StatusId)?.value ||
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
              {USER_STATUS_LIST.map((item, index) => {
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

        {/* Add Customer Button */}
        <button onClick={handleOpenAddCustomerModal} className="button_submit">
          <i className="fas fa-plus icon_button"></i>
          Thêm khách hàng
        </button>
      </div>

      {/* ------------------------------------------------------------------ */}

      {/* ================================================= */}
      {/* Customer Table */}
      {/* ================================================= */}
      <div className="customer-table-container">
        <table className="customer-table">
          <thead>
            <tr>
              <th>Mã khách hàng</th>
              <th>Tên khách hàng</th>
              <th>Số điện thoại</th>
              <th>Số lần đặt hàng</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {dataUser && dataUser.length > 0 ? (
              dataUser.map((item, index) => {
                const customerName = `${item.firstName || ""} ${
                  item.lastName || ""
                }`.trim();
                const rawAvatar = item.image || "";
                const customerAvatar = rawAvatar ? getImageSrc(rawAvatar) : "";
                const customerInitials =
                  getInitials(customerName) ||
                  getInitials(item.email) ||
                  "N/A";
                const customerId = generateCustomerId(item.id);
                const orderCount = orderCounts[item.id] || 0;
                
                // Debug: log image data
                if (rawAvatar) {
                  console.log('User image data:', {
                    userId: item.id,
                    hasImage: !!rawAvatar,
                    imageType: typeof rawAvatar,
                    imageLength: rawAvatar.length,
                    imagePreview: rawAvatar.substring(0, 50)
                  });
                }

                return (
                  <tr key={item.id || index}>
                    <td>{customerId}</td>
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
                            {item.email || "N/A"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{item.phonenumber || "N/A"}</td>
                    <td style={{ textAlign: "center" }}>{orderCount}</td>
                    <td style={{ textAlign: "center" }}>
                      <StatusBadge
                        isActive={item.isActive ?? true}
                        statusValue={
                          (item.isActive ?? true)
                            ? "Hoạt động"
                            : "Không hoạt động"
                        }
                      />
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="action-btn btn-view"
                          title="Xem chi tiết"
                          onClick={() => openDetailModal(item)}
                        >
                          <i className="fas fa-eye"></i>
                        </button>
                        <Link
                          to={`/admin/edit-user/${item.id}`}
                          className="action-btn btn-edit"
                          title="Chỉnh sửa"
                        >
                          <i className="fas fa-edit"></i>
                        </Link>
                        <button
                          className="action-btn btn-delete"
                          onClick={(event) => handleDeleteUser(event, item.id)}
                          title="Xóa"
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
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
      {totalUsers > 10 && (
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

      {/* Modal Thêm khách hàng */}
      <AddCustomerModal
        isOpen={isAddCustomerModalOpen}
        onClose={handleCloseAddCustomerModal}
      />

      {/* Modal Chỉnh sửa khách hàng */}
      <AddCustomerModal
        isOpen={isEditCustomerModalOpen}
        onClose={closeEditCustomerModal}
        mode="edit"
        initialData={editCustomerData}
        onAfterSave={() => {
          closeEditCustomerModal();
          refreshAfterSave();
        }}
      />

      {/* Modal Xem chi tiết khách hàng */}
      <CustomerDetailModal
        isOpen={isViewModalOpen}
        onClose={closeDetailModal}
        customer={selectedCustomer}
        orderHistory={orderHistory}
        onResetPassword={handleResetPassword}
        onLockAccount={handleLockAccount}
        onEdit={openEditCustomerModal}
      />
    </div>
  );
};

export default memo(ManageUser);
