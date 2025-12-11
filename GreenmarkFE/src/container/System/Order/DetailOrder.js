import React, { useEffect, useState, useMemo, useCallback, memo } from "react";
import {
  getDetailOrder,
  updateStatusOrderService,
} from "../../../services/userService";
import { toast } from "react-toastify";
import Lightbox from "react-image-lightbox";
import "react-image-lightbox/style.css";
import "./DetailOrder.scss";

// =================================================================
// 1. CẤU HÌNH & HÀM TIỆN ÍCH
// =================================================================

const STATUS_MAP = {
  PENDING: { value: "Chờ xác nhận", index: 1, class: "status-cho-xac-nhan" },
  CONFIRMED: { value: "Đã xác nhận", index: 2, class: "status-da-xac-nhan" },
  SHIPPING: {
    value: "Đang vận chuyển",
    index: 3,
    class: "status-dang-van-chuyen",
  },
  COMPLETED: { value: "Hoàn thành", index: 4, class: "status-hoan-thanh" },
  PAID: { value: "Đã thanh toán", index: 1, class: "status-da-thanh-toan" },
  CANCELLED: {
    value: "Đã hủy",
    index: 0,
    isFinal: true,
    class: "status-da-huy",
  },
  REJECTED: {
    value: "Từ chối",
    index: 0,
    isFinal: true,
    class: "status-da-tu-choi",
  },
};

const formatter = (value) => {
  if (value === undefined || value === null) return "0 ₫";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value);
};

const formatDate = (value) => {
  if (!value) return "N/A";
  const date = new Date(value);
  return isNaN(date.getTime())
    ? "N/A"
    : date.toLocaleDateString("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
};

// --- HÀM CHUẨN HÓA ẢNH (Không thay đổi) ---
const normalizeImage = (image) => {
  if (!image) return "";

  // Trường hợp 1: Chuỗi (Base64 hoặc URL)
  if (typeof image === "string") {
    // Nếu là URL http hoặc đã có prefix data:image...
    if (image.startsWith("data:") || image.startsWith("http")) return image;
    // Nếu là chuỗi base64 thô -> thêm prefix
    return `data:image/jpeg;base64,${image}`;
  }

  // Trường hợp 2: Buffer/Binary data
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
      console.error("Error converting image buffer:", err);
      return "";
    }
  }

  return "";
};

// Placeholder images
const PLACEHOLDER_PRODUCT_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'%3E%3Crect width='60' height='60' fill='%23f3f4f6'/%3E%3Cpath d='M30 20L25 25H20V35H25L30 40L35 35H40V25H35L30 20ZM30 22.83L33.17 26H38V34H33.17L30 37.17L26.83 34H22V26H26.83L30 22.83ZM28 28V32H32V28H28Z' fill='%239ca3af'/%3E%3C/svg%3E";
// const PLACEHOLDER_AVATAR_IMAGE = "..."; // Không cần dùng nếu dùng placeholder icon

// =================================================================
// 2. COMPONENT TIMELINE
// =================================================================

const OrderTimeline = memo(({ currentStatusId, isOnlinePayment }) => {
  const steps = [
    { id: "PENDING", name: "Chờ xác nhận" },
    { id: "CONFIRMED", name: "Đã xác nhận" },
    { id: "SHIPPING", name: "Đang vận chuyển" },
    { id: "COMPLETED", name: "Hoàn thành" },
  ];

  let activeStatus = currentStatusId;
  // Điều chỉnh trạng thái cho thanh toán online
  if (isOnlinePayment && currentStatusId === "PAID") {
    activeStatus = "PENDING";
  }

  const currentStepIndex = STATUS_MAP[activeStatus]?.index || 1;
  const isFailedStatus = ["CANCELLED", "REJECTED"].includes(currentStatusId);

  return (
    <div className="order-timeline">
      {steps.map((step, index) => {
        const stepIndex = STATUS_MAP[step.id]?.index || 0;
        const isCompleted = !isFailedStatus && stepIndex <= currentStepIndex;
        const isActive = !isFailedStatus && activeStatus === step.id;

        return (
          <div
            key={step.id}
            className={`timeline-step ${isCompleted ? "completed" : ""} ${
              isActive ? "active" : ""
            }`}
          >
            <div className="step-icon">
              {isCompleted && !isActive ? (
                <i className="fas fa-check"></i>
              ) : (
                index + 1
              )}
            </div>
            <div className="step-label">
              {isOnlinePayment &&
              step.id === "PENDING" &&
              currentStatusId === "PAID"
                ? "Đã thanh toán"
                : step.name}
            </div>
            {index < steps.length - 1 && <div className="step-line"></div>}
          </div>
        );
      })}

      {isFailedStatus && (
        <div className={`timeline-step active completed failed`}>
          <div className="step-icon">
            <i className="fas fa-times"></i>
          </div>
          <div className="step-label">{STATUS_MAP[currentStatusId]?.value}</div>
        </div>
      )}
    </div>
  );
});

// =================================================================
// 3. MAIN COMPONENT: DetailOrder
// =================================================================

function DetailOrder({ isOpen, orderId, onClose }) {
  const [DataOrder, setDataOrder] = useState({});
  const [imgPreview, setimgPreview] = useState("");
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  useEffect(() => {
    if (DataOrder && DataOrder.orderDetail) {
      console.log(
        "DetailOrder - orderDetail sample:",
        DataOrder.orderDetail.slice(0, 5)
      );
    }
  }, [DataOrder]);

  const loadDataOrder = useCallback(async () => {
    if (!orderId) return;
    try {
      const res = await getDetailOrder(orderId);
      if (res && res.errCode === 0 && res.data) {
        setDataOrder(res.data);
      } else {
        toast.error("Không tìm thấy chi tiết đơn hàng");
      }
    } catch (error) {
      console.error(error);
      toast.error("Lỗi tải dữ liệu");
    }
  }, [orderId]);

  useEffect(() => {
    if (isOpen) {
      loadDataOrder();
    } else {
      setDataOrder({});
    }
  }, [isOpen, loadDataOrder]);

  // --- LOGIC TÍNH TOÁN (Không thay đổi) ---
  const { subTotal, totalDiscount, finalTotal } = useMemo(() => {
    const list = DataOrder.orderDetail || [];
    const subT = list.reduce((acc, item) => {
      // Ưu tiên realPrice, sau đó đến price trong item, rồi mới đến price từ product
      const price = item.realPrice || item.price || item.product?.price || 0;
      return acc + price * (item.quantity || 0);
    }, 0);

    let discount = DataOrder.voucherData?.amount || DataOrder.voucher || 0;
    const shipFee = DataOrder.shippingFee || 0;
    const final = Math.max(0, subT + shipFee - discount);

    return { subTotal: subT, totalDiscount: discount, finalTotal: final };
  }, [DataOrder]);

  // --- LOGIC TRẠNG THÁI & KHÁCH HÀNG (Không thay đổi) ---
  let currentStatusId =
    DataOrder.statusId ||
    DataOrder.orderstatus ||
    DataOrder.OrderStatus ||
    "PENDING";

  const customerName =
    DataOrder.addressUser?.shipName ||
    (DataOrder.userData
      ? `${DataOrder.userData.lastName} ${DataOrder.userData.firstName}`
      : "Khách lẻ");

  const isOnline = DataOrder.isPaymentOnlien === 1;
  if (isOnline && currentStatusId === "PENDING") {
    currentStatusId = "PAID";
  }

  // --- HÀM CẬP NHẬT TRẠNG THÁI ---
  const handleUpdateStatus = async (newStatus, successMsg) => {
    if (
      !window.confirm(
        `Xác nhận chuyển trạng thái: ${STATUS_MAP[newStatus]?.value}?`
      )
    )
      return;

    try {
      const res = await updateStatusOrderService({
        id: DataOrder.id,
        statusId: newStatus,
      });
      if (res && res.errCode === 0) {
        toast.success(successMsg);
        loadDataOrder();
      } else {
        toast.error(res.errMessage || "Cập nhật thất bại");
      }
    } catch (error) {
      toast.error("Lỗi hệ thống");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="detail-order-modal">
        {/* HEADER */}
        <div className="modal-header">
          <div className="order-title">Chi tiết đơn hàng #{DataOrder.id}</div>
          <button className="btn-close" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        {/* BODY */}
        <div className="modal-body-content">
          <div className="order-status-header">
            Trạng thái:
            <span
              className={`status-badge ${
                STATUS_MAP[currentStatusId]?.class || "status-default"
              }`}
            >
              {STATUS_MAP[currentStatusId]?.value || currentStatusId}
            </span>
            {isOnline && (
              <span
                className="status-badge status-da-thanh-toan"
                style={{ marginLeft: 10 }}
              >
                Thanh toán Online
              </span>
            )}
          </div>

          <div className="order-content-layout">
            {/* CỘT TRÁI */}
            <div className="order-content-layout-left">
              <div className="section-box product-list-box">
                <h3 className="section-title">Danh sách sản phẩm</h3>
                <table className="product-table">
                  <thead>
                    <tr>
                      <th>Sản phẩm</th>
                      <th>Phân loại</th>
                      <th>Đơn giá</th>
                      <th>SL</th>
                      <th>Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(DataOrder.orderDetail || []).map((item, index) => {
                      // =========================================================
                      // *** ĐIỂM CHỈNH SỬA QUAN TRỌNG: Tối ưu hóa việc lấy dữ liệu ***
                      // =========================================================

                      // 1. Lấy Tên sản phẩm - Ưu tiên productName từ backend, nếu không có thì lấy từ product object liên quan.
                      const name =
                        item.productName ||
                        item.product?.name ||
                        item.productId?.products?.name || // Thử lấy từ productId.products
                        item.products?.name || // Trường hợp cấu trúc DB cũ
                        item.productDetail?.nameDetail ||
                        "Sản phẩm không rõ";

                      // 2. Lấy Giá - Ưu tiên realPrice/price trực tiếp, sau đó đến product object
                      const price =
                        item.realPrice ||
                        item.price ||
                        item.productId?.products?.price || // Thử từ productId.products
                        item.product?.price ||
                        0;

                      // 3. Lấy Hình ảnh - Ưu tiên displayImage, sau đó đến product object, sau đó là product image array
                      const rawImg =
                        item.displayImage ||
                        item.productId?.products?.image || // Thử từ productId.products
                        item.product?.image ||
                        item.products?.image ||
                        item.image ||
                        item.productImage?.[0]?.image || // Lấy ảnh đầu tiên nếu là array
                        item.productImage;

                      const imgUrl = normalizeImage(rawImg);

                      // 4. Phân loại (Size)
                      const sizeName =
                        item.productDetailSize?.sizeData?.value || "Tiêu chuẩn";

                      return (
                        <tr key={index}>
                          <td>
                            <div className="product-item-cell">
                              <img
                                src={imgUrl || PLACEHOLDER_PRODUCT_IMAGE}
                                alt={name}
                                className="product-thumb"
                                onClick={() => {
                                  if (imgUrl) {
                                    setimgPreview(imgUrl);
                                    setIsLightboxOpen(true);
                                  }
                                }}
                                onError={(e) => {
                                  // Xử lý khi ảnh lỗi, dùng placeholder
                                  if (
                                    e.target.src !== PLACEHOLDER_PRODUCT_IMAGE
                                  ) {
                                    e.target.src = PLACEHOLDER_PRODUCT_IMAGE;
                                  }
                                }}
                              />
                              <div className="product-text">
                                <span className="p-name" title={name}>
                                  {name}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="badge-size">{sizeName}</span>
                          </td>
                          <td className="text-right">{formatter(price)}</td>
                          <td className="text-right">{item.quantity}</td>
                          <td className="text-bold text-right">
                            {formatter(price * (item.quantity || 0))}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="section-box price-summary-box">
                <div className="price-row">
                  <span>Tổng tiền hàng:</span>
                  <span className="value">{formatter(subTotal)}</span>
                </div>
                <div className="price-row">
                  <span>Phí vận chuyển:</span>
                  <span className="value">
                    {formatter(DataOrder.shippingFee || 0)}
                  </span>
                </div>
                <div className="price-row">
                  <span>Voucher:</span>
                  <span className="value discount">
                    - {formatter(totalDiscount)}
                  </span>
                </div>
                <div className="price-row total-final">
                  <span>Tổng thanh toán:</span>
                  <span className="value final-total">
                    {formatter(finalTotal)}
                  </span>
                </div>
              </div>

              <div className="order-footer-section">
                <h3 className="section-title">Tiến trình xử lý</h3>
                <OrderTimeline
                  currentStatusId={currentStatusId}
                  isOnlinePayment={isOnline}
                />

                <div className="action-buttons-group">
                  {(currentStatusId === "PENDING" ||
                    currentStatusId === "PAID") && (
                    <>
                      <button
                        className="btn-action btn-reject"
                        onClick={() =>
                          handleUpdateStatus("REJECTED", "Đã từ chối đơn hàng")
                        }
                      >
                        <i className="fas fa-times"></i> Từ chối
                      </button>
                      <button
                        className="btn-action btn-approve"
                        onClick={() =>
                          handleUpdateStatus("CONFIRMED", "Đã duyệt đơn hàng")
                        }
                      >
                        <i className="fas fa-check"></i> Duyệt đơn
                      </button>
                    </>
                  )}

                  {currentStatusId === "CONFIRMED" && (
                    <button
                      className="btn-action btn-send"
                      onClick={() =>
                        handleUpdateStatus("SHIPPING", "Đã giao hàng")
                      }
                    >
                      <i className="fas fa-truck"></i> Gửi hàng
                    </button>
                  )}

                  {currentStatusId === "SHIPPING" && (
                    <button
                      className="btn-action btn-complete"
                      onClick={() =>
                        handleUpdateStatus("COMPLETED", "Đơn hàng hoàn tất")
                      }
                    >
                      <i className="fas fa-box-open"></i> Hoàn thành
                    </button>
                  )}

                  {STATUS_MAP[currentStatusId]?.isFinal && (
                    <span className="final-status-text">
                      Đơn hàng đã kết thúc ({STATUS_MAP[currentStatusId]?.value}
                      )
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* CỘT PHẢI */}
            <div className="order-content-layout-right">
              <div className="section-box customer-info-box">
                <h3 className="section-title">Người đặt hàng</h3>
                <div className="customer-detail-avatar">
                  {/* Lấy và chuẩn hóa Avatar */}
                  {normalizeImage(DataOrder.userData?.image) ? (
                    <>
                      <img
                        src={normalizeImage(DataOrder.userData?.image)}
                        alt="Avatar khách hàng"
                        onError={(e) => {
                          e.target.style.display = "none";
                          const placeholder = e.target.nextElementSibling;
                          if (placeholder) {
                            placeholder.style.display = "flex";
                          }
                        }}
                      />
                      <div
                        className="avatar-placeholder"
                        style={{ display: "none" }}
                      >
                        <i className="fas fa-user"></i>
                      </div>
                    </>
                  ) : (
                    <div className="avatar-placeholder">
                      <i className="fas fa-user"></i>
                    </div>
                  )}
                </div>
                <p>
                  <strong>Họ tên:</strong> {customerName}
                </p>
                <p>
                  <strong>Email:</strong> {DataOrder.userData?.email || "N/A"}
                </p>
                <p>
                  <strong>SĐT:</strong>{" "}
                  {DataOrder.userData?.phonenumber || "N/A"}
                </p>
              </div>

              <div className="section-box shipping-info-box">
                <h3 className="section-title">Thông tin giao hàng</h3>
                <p>
                  <strong>Người nhận:</strong> {DataOrder.addressUser?.shipName}
                </p>
                <p>
                  <strong>SĐT nhận:</strong>{" "}
                  {DataOrder.addressUser?.shipPhonenumber}
                </p>
                <p>
                  <strong>Địa chỉ:</strong>{" "}
                  {DataOrder.addressUser?.shipAddress ||
                    DataOrder.addressUser?.shipAdress}
                </p>
                <hr
                  style={{ borderTop: "1px dashed #eee", margin: "10px 0" }}
                />
                <p>
                  <strong>Ngày đặt:</strong> {formatDate(DataOrder.createdAt)}
                </p>
                <p>
                  <strong>PTTT:</strong>{" "}
                  {DataOrder.isPaymentOnlien === 1
                    ? "Thanh toán Online"
                    : "Thanh toán khi nhận hàng (COD)"}
                </p>
                <p>
                  <strong>Ghi chú:</strong> {DataOrder.note || "Không có"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {isLightboxOpen && (
          <Lightbox
            mainSrc={imgPreview}
            onCloseRequest={() => setIsLightboxOpen(false)}
          />
        )}
      </div>
    </div>
  );
}

export default DetailOrder;
