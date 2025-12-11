import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

import {
  BrowserRouter as Router,
  Switch,
  Route,
  Link,
  Redirect,
  useParams,
} from "react-router-dom";
import "./OrderUser.scss";
import {
  getAllOrdersByUser,
  updateStatusOrderService,
} from "../../services/userService";
import { concat } from "lodash";
import CommonUtils from "../../utils/CommonUtils";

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
function OrderUser(props) {
  const { id } = useParams();
  const [DataOrder, setDataOrder] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const dataStatusOrder = ORDER_STATUS_LIST; // Sử dụng danh sách trạng thái hardcode
  let price = 0;
  const [searchKeyword, setSearchKeyword] = useState("");
  useEffect(() => {
    loadDataOrder();
  }, []);

  useEffect(() => {
    let filtered = DataOrder;

    // Filter by status
    if (selectedStatus !== "ALL") {
      if (selectedStatus === "PAID") {
        filtered = filtered.filter((order) => order.isPaymentOnlien == 1);
      } else {
        filtered = filtered.filter((order) => {
          return (
            order.isPaymentOnlien == 0 &&
            order.statusOrderData &&
            order.statusOrderData.code === selectedStatus
          );
        });
      }
    }

    // Filter by search keyword (Product Name)
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase();
      filtered = filtered.filter((order) => {
        const details =
          order.orderDetail ||
          order.orderDetails ||
          order.order_details ||
          order.items ||
          order.order ||
          [];

        return details.some((detail) => {
          const productData = detail.productId?.products || detail.product || {};
          const productName =
            productData.name ||
            detail.product?.name ||
            detail.productName ||
            "";
          return productName.toLowerCase().includes(keyword);
        });
      });
    }

    setFilteredOrders(filtered);
  }, [DataOrder, selectedStatus, searchKeyword]);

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
  let loadDataOrder = () => {
    if (id) {
      let fetchOrder = async () => {
        try {
          let order = await getAllOrdersByUser(id);
          console.log("getAllOrdersByUser response:", order);
          if (order && order.errCode == 0 && order.data) {
            let orderArray = [];
            for (let i = 0; i < order.data.length; i++) {
              if (order.data[i].order && order.data[i].order.length > 0) {
                orderArray = concat(orderArray, order.data[i].order);
              }
            }
            console.log("order.data[0] sample:", order.data[0]);
            console.log("orderArray sample:", orderArray[0]);
            setDataOrder(orderArray);
            console.log("Đã load", orderArray.length, "đơn hàng từ database");
          } else {
            console.error(
              "Lỗi khi load đơn hàng:",
              order?.errMessage || "Unknown error"
            );
            setDataOrder([]);
          }
        } catch (error) {
          console.error("Lỗi khi fetch đơn hàng:", error);
          toast.error("Không thể tải danh sách đơn hàng");
          setDataOrder([]);
        }
      };
      fetchOrder();
    }
  };
  let handleCancelOrder = async (data) => {
    let res = await updateStatusOrderService({
      id: data.id,
      statusId: "S7",
      dataOrder: data,
    });
    if (res && res.errCode == 0) {
      toast.success("Hủy đơn hàng thành công");
      loadDataOrder();
    }
  };
  let handleReceivedOrder = async (orderId) => {
    let res = await updateStatusOrderService({
      id: orderId,
      statusId: "S6",
    });
    if (res && res.errCode == 0) {
      toast.success("Đã nhận đơn hàng");
      loadDataOrder();
    }
  };
  let totalPriceDiscount = (price, discount) => {
    if (discount.typeVoucherOfVoucherData.typeVoucher === "percent") {
      if (
        (price * discount.typeVoucherOfVoucherData.value) / 100 >
        discount.typeVoucherOfVoucherData.maxValue
      ) {
        return price - discount.typeVoucherOfVoucherData.maxValue;
      } else {
        return price - (price * discount.typeVoucherOfVoucherData.value) / 100;
      }
    } else {
      return price - discount.typeVoucherOfVoucherData.maxValue;
    }
  };

  const formatOrderDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${hours}:${minutes}, ${day}/${month}/${year}`;
  };

  const formatOrderId = (id) => {
    if (!id) return "";
    return `FH${String(id).padStart(6, "0")}`;
  };


  return (
    <div className="container container-list-order">
      <div className="row_order_user">
        <div className="col-md-12">
          <div className="header-list-order">
            {/* Search Bar */}
            <div className="box-search-order">
              <i className="fas fa-search"></i>
              <input
                autoComplete="off"
                placeholder="Tìm kiếm sản phẩm"
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>

            {/* Status Filter Dropdown */}
            <div className="status-filter-wrapper">
              <div
                className="status-filter-trigger"
                onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
              >
                <span>
                  {selectedStatus === "ALL"
                    ? "Tất cả trạng thái"
                    : dataStatusOrder?.find((s) => s.code === selectedStatus)
                      ?.value || "Tất cả trạng thái"}
                </span>
                <i
                  className={`fas fa-chevron-down ${isStatusDropdownOpen ? "open" : ""
                    }`}
                ></i>
              </div>
              {isStatusDropdownOpen && (
                <div className="status-filter-dropdown">
                  <div
                    className={`status-filter-option ${selectedStatus === "ALL" ? "selected" : ""
                      }`}
                    onClick={() => {
                      setSelectedStatus("ALL");
                      setIsStatusDropdownOpen(false);
                    }}
                  >
                    Tất cả trạng thái
                  </div>
                  {dataStatusOrder &&
                    dataStatusOrder.length > 0 &&
                    dataStatusOrder.map((item, index) => {
                      return (
                        <div
                          key={index}
                          className={`status-filter-option ${selectedStatus === item.code ? "selected" : ""
                            }`}
                          onClick={() => {
                            setSelectedStatus(item.code);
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
          </div>
          {filteredOrders && filteredOrders.length > 0 ? (
            filteredOrders.map((item, index) => {
              let orderPrice = 0;
              let totalQuantity = 0;
              let discountAmount = 0;

              // Calculate order totals
              if (item.orderDetail && item.orderDetail.length > 0) {
                item.orderDetail.forEach((detail) => {
                  const qty = detail.quantity || 0;
                  // Ưu tiên lấy giá từ productId.products nếu có
                  const unitPrice =
                    detail.product?.price ||
                    detail.productId?.products?.price ||
                    detail.productDetail?.discountPrice ||
                    detail.price ||
                    0;
                  orderPrice += qty * unitPrice;
                  totalQuantity += qty;
                });
              }

              // Calculate discount
              if (item.voucherData && item.voucherData.id) {
                discountAmount = totalPriceDiscount(
                  orderPrice,
                  item.voucherData
                );
                discountAmount = orderPrice - discountAmount;
              }

              const finalTotal =
                orderPrice - discountAmount + (item.shippingFee || 0);
              const orderStatus =
                item.isPaymentOnlien == 1
                  ? "Đã thanh toán"
                  : (item.statusOrderData && item.statusOrderData.value) ||
                  "Chờ xác nhận";

              return (
                <div key={index} className="order-card-wrapper">
                  <div className="box-list-order">
                    {/* Order Header */}
                    <div className="order-header">
                      <div className="order-id-date">
                        Đơn hàng #{formatOrderId(item.id)}{" "}
                        {formatOrderDate(item.createdAt)}
                      </div>
                      <div
                        className={`order-status-badge ${orderStatus
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {orderStatus}
                      </div>
                    </div>
                    {/* Products List - Hiển thị ngang (hỗ trợ nhiều tên trường) */}
                    {(() => {
                      const details =
                        item.orderDetail ||
                        item.orderDetails ||
                        item.order_details ||
                        item.items ||
                        item.order ||
                        [];
                      if (!details || details.length === 0) return null;
                      console.log("order item details sample:", details[0]);
                      return (
                        <div
                          className="order-products-row"
                          style={{
                            display: "flex",
                            gap: "16px",
                            flexWrap: "wrap",
                            marginBottom: "16px",
                          }}
                        >
                          {details.map((detail, detailIndex) => {
                            // Lấy thông tin sản phẩm từ nhiều nguồn khả dĩ
                            const productData =
                              detail.productId?.products ||
                              detail.product ||
                              {};
                            const qty = detail.quantity || 0;
                            const unitPrice =
                              productData.price ||
                              detail.productDetail?.discountPrice ||
                              detail.price ||
                              0;
                            let productImage =
                              productData.image ||
                              detail.productImage?.[0]?.image ||
                              detail.displayImage ||
                              "";
                            if (productImage && !productImage.startsWith("data:")) {
                              productImage = `data:image/jpeg;base64,${productImage}`;
                            }
                            const productName =
                              productData.name ||
                              detail.product?.name ||
                              detail.productName ||
                              "Sản phẩm";
                            return (
                              <div
                                className="order-product-card"
                                key={detailIndex}
                                style={{
                                  display: "flex",
                                  flexDirection: "row",
                                  alignItems: "center",
                                  border: "1px solid #eee",
                                  borderRadius: "10px",
                                  padding: "10px 16px",
                                  minWidth: "220px",
                                  background: "#fff",
                                }}
                              >
                                <img
                                  src={productImage}
                                  alt={productName}
                                  style={{
                                    width: "60px",
                                    height: "60px",
                                    objectFit: "cover",
                                    borderRadius: "8px",
                                    marginRight: "12px",
                                  }}
                                  onError={(e) => {
                                    e.target.src =
                                      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23f3f4f6'/%3E%3C/svg%3E";
                                  }}
                                />
                                <div
                                  style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "flex-start",
                                  }}
                                >
                                  <span
                                    className="product-name"
                                    style={{
                                      fontWeight: 600,
                                      fontSize: "15px",
                                      marginBottom: "2px",
                                    }}
                                  >
                                    {productName}
                                  </span>
                                  <span
                                    className="product-qty"
                                    style={{ color: "#666", fontSize: "14px" }}
                                  >
                                    {qty}x
                                  </span>
                                  <span
                                    className="product-price"
                                    style={{
                                      color: "#166534",
                                      fontWeight: 500,
                                      fontSize: "14px",
                                    }}
                                  >
                                    {CommonUtils.formatter.format(unitPrice)}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}

                    {/* Order Summary */}
                    <div className="order-summary">
                      <div className="summary-row">
                        <span>Số lượng sản phẩm:</span>
                        <span className="summary-value">
                          {String(totalQuantity).padStart(1, "0")}
                        </span>
                      </div>
                      <div className="summary-row">
                        <span>Tổng thanh toán:</span>
                        <span className="summary-value">
                          {CommonUtils.formatter.format(orderPrice)}
                        </span>
                      </div>
                      <div className="summary-row">
                        <span>Giảm giá:</span>
                        <span className="summary-value discount">
                          -{CommonUtils.formatter.format(discountAmount)}
                        </span>
                      </div>
                      <div className="summary-row total">
                        <span>Tổng cộng:</span>
                        <span className="summary-value total-value">
                          {CommonUtils.formatter.format(finalTotal)}
                        </span>
                      </div>
                    </div>

                    {/* Shipping Address */}
                    {item.addressUser && (
                      <div className="shipping-address">
                        <strong>Địa chỉ nhận hàng:</strong>{" "}
                        {item.addressUser.shipName || ""},{" "}
                        {item.addressUser.shipAdress ||
                          item.addressUser.shipAddress ||
                          ""}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="order-actions">
                      {(item.statusId == "PENDING" ||
                        item.statusId == "CONFIRMED") &&
                        item.isPaymentOnlien == 0 && (
                          <button
                            className="btn-cancel-order"
                            onClick={() => handleCancelOrder(item)}
                          >
                            Hủy đơn hàng
                          </button>
                        )}
                      <button
                        className="btn-view-details"
                        onClick={() => {
                          // TODO: Navigate to order details page
                          window.location.href = `/user/order/${id}?orderId=${item.id}`;
                        }}
                      >
                        Xem chi tiết
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="empty-state">
              <p>
                {selectedStatus === "ALL"
                  ? "Bạn chưa có đơn hàng nào"
                  : "Không có đơn hàng nào với trạng thái đã chọn"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default OrderUser;
