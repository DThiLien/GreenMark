import React, { memo, useState, useEffect, useCallback } from "react";
import { getAllUsers, DeleteUserService } from "../../../services/userService";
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
  { code: "S1", value: "Đang hoạt động" },
  { code: "S2", value: "Không hoạt động" },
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
    // If already has data: prefix, return as is
    if (image.startsWith("data:")) return image;
    // Backend sends base64 string, add the prefix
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
const getStatusClassName = (statusCode) => {
  if (!statusCode) return "status-default";
  switch (statusCode) {
    case "S1":
      return "status-active";
    case "S2":
      return "status-inactive";
    default:
      return "status-default";
  }
};

// Component Status Badge
const StatusBadge = memo(({ statusCode, statusValue }) => (
  <span className={`status-badge ${getStatusClassName(statusCode)}`}>
    {statusValue || "N/A"}
  </span>
));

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

  // Hàm tải dữ liệu khách hàng
  const loadUserData = useCallback(
    async (pageOffset) => {
      try {
        // Note: Backend currently only supports S1 (active) users
        // We'll filter on frontend for now
        const arrData = await getAllUsers({
          limit: PAGINATION.pagerow,
          offset: pageOffset,
          keyword: searchTerm,
        });
        if (arrData && arrData.errCode === 0) {
          let filteredData = arrData.data;
          
          // Filter by status on frontend (since backend hardcodes S1)
          if (StatusId !== "ALL") {
            filteredData = arrData.data.filter(
              (user) => user.statusId === StatusId
            );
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
                        statusCode={item.statusId || "S1"}
                        statusValue={
                          USER_STATUS_LIST.find(
                            (s) => s.code === item.statusId
                          )?.value || "Đang hoạt động"
                        }
                      />
                    </td>
                    <td>
                      <div className="action-buttons">
                        <Link
                          to={`/admin/edit-user/${item.id}`}
                          className="action-btn btn-view"
                          title="Xem chi tiết"
                        >
                          <i className="fas fa-eye"></i>
                        </Link>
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
    </div>
  );
};

export default memo(ManageUser);
