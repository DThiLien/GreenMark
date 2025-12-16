import React, { useEffect, useState } from "react";
import { useHistory, useParams, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  getAllAddressUserByUserIdService,
  createNewAddressUserrService,
  createNewOrderService,
  deleteAddressUserService,
  editAddressUserService,
} from "../../services/userService";
import "./OrderHomePage.scss";
import { getItemCartStart } from "../../action/ShopCartAction";
import { toast } from "react-toastify";
// EXCHANGE_RATES not needed for VNPAY flow (send VND amount)
import ShopCartItem from "../../component/ShopCart/ShopCartItem";
import VoucherModal from "../ShopCart/VoucherModal";
import CommonUtils from "../../utils/CommonUtils";
import AddressUsersModal from "../ShopCart/AdressUserModal";
import { FaPlus, FaTimes, FaTrash } from "react-icons/fa";
import { Modal, ModalBody, ModalFooter } from "reactstrap";
function OrderHomePage(props) {
  const dispatch = useDispatch();
  const location = useLocation();
  const [dataAddressUser, setdataAddressUser] = useState([]);
  const { userId } = useParams();
  let history = useHistory();
  const [addressUserId, setaddressUserId] = useState("");

  let price = 0;
  let total = 0;
  const [stt, setstt] = useState(0);
  let dataCart = useSelector((state) => state.shopcart.listCartItem);
  let dataVoucher = useSelector((state) => state.shopcart.dataVoucher);
  const [isChangeAdress, setisChangeAdress] = useState(false);
  const [isOpenModalAddressUser, setisOpenModalAddressUser] = useState(false);
  const [isOpenModalSelectAddress, setisOpenModalSelectAddress] =
    useState(false);
  const [isOpenModal, setisOpenModal] = useState(false);
  const [activeTypePayment, setactiveTypePayment] = useState(1);
  const [note, setnote] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryTimeFrom, setDeliveryTimeFrom] = useState("");
  const [deliveryTimeTo, setDeliveryTimeTo] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);
  const buyNowPayload = location.state?.buyNow || null;
  const isBuyNowFlow = Boolean(buyNowPayload);
  const cartSource = buyNowPayload
    ? [
        {
          id: "buyNow",
          productId: buyNowPayload.productId,
          quantity: buyNowPayload.quantity || 1,
          productDetail: {
            discountPrice: buyNowPayload.price || 0,
            nameDetail: buyNowPayload.nameDetail || "",
          },
          productData: {
            name: buyNowPayload.name || "",
          },
          productDetailImage: [{ image: buyNowPayload.image || "" }],
          fromBuyNow: true,
        },
      ]
    : dataCart || [];

  useEffect(() => {
    // Lấy selectedItems từ localStorage (chỉ dùng khi không phải Buy Now)
    if (!buyNowPayload) {
      const savedSelectedItems = localStorage.getItem("selectedCartItems");
      if (savedSelectedItems) {
        try {
          setSelectedItems(JSON.parse(savedSelectedItems));
        } catch (error) {
          console.error(
            "Error parsing selectedCartItems from localStorage:",
            error
          );
          setSelectedItems([]);
        }
      }
    } else {
      // Buy now: chỉ chọn 1 item
      setSelectedItems(["buyNow"]);
    }

    // Lấy thông tin thời gian giao hàng từ localStorage
    const deliveryInfo = localStorage.getItem("deliveryInfo");
    if (deliveryInfo) {
      try {
        const info = JSON.parse(deliveryInfo);
        if (info.deliveryDate && info.deliveryTimeFrom && info.deliveryTimeTo) {
          setDeliveryDate(info.deliveryDate);
          setDeliveryTimeFrom(info.deliveryTimeFrom);
          setDeliveryTimeTo(info.deliveryTimeTo);
          if (info.notes) {
            setnote(info.notes);
          }
          // Xóa thông tin sau khi đã lấy
          localStorage.removeItem("deliveryInfo");
        } else {
          // Tính toán mặc định
          calculateDefaultDeliveryTime();
        }
      } catch (error) {
        calculateDefaultDeliveryTime();
      }
    } else {
      // Tính toán mặc định
      calculateDefaultDeliveryTime();
    }
    if (!buyNowPayload) {
      dispatch(getItemCartStart(userId));
    }
    let fetchDataAddress = async () => {
      await loadDataAddress(userId);
    };
    fetchDataAddress();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buyNowPayload, dispatch, userId]);

  // Ưu tiên chọn sản phẩm vừa bấm "Mua ngay" (chỉ dùng khi không phải Buy Now payload)
  useEffect(() => {
    if (buyNowPayload) return;
    if (!dataCart || dataCart.length === 0) return;

    const selectedProductId = localStorage.getItem("selectedProductId");
    if (selectedProductId) {
      const pid = parseInt(selectedProductId);
      const matched = dataCart
        .filter((item) => item.productId === pid)
        .map((item) => item.id);
      if (matched.length > 0) {
        setSelectedItems(matched);
        localStorage.setItem("selectedCartItems", JSON.stringify(matched));
      }
      localStorage.removeItem("selectedProductId");
      return;
    }

    // Nếu chưa có lựa chọn nào, mặc định chọn tất cả
    if ((!selectedItems || selectedItems.length === 0) && dataCart.length > 0) {
      const allIds = dataCart.map((item) => item.id);
      setSelectedItems(allIds);
      localStorage.setItem("selectedCartItems", JSON.stringify(allIds));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataCart, buyNowPayload, selectedItems]);

  // Tính toán thời gian giao hàng mặc định
  let calculateDefaultDeliveryTime = () => {
    const now = new Date();
    // Ngày hiện tại
    const today = now.toISOString().split("T")[0];
    setDeliveryDate(today);

    // Thời gian hiện tại + 1 giờ
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
    const hours = String(oneHourLater.getHours()).padStart(2, "0");
    const minutes = String(oneHourLater.getMinutes()).padStart(2, "0");
    const timeFrom = `${hours}:${minutes}`;

    // Thời gian kết thúc = thời gian bắt đầu + 1 giờ
    const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    const hoursTo = String(twoHoursLater.getHours()).padStart(2, "0");
    const minutesTo = String(twoHoursLater.getMinutes()).padStart(2, "0");
    const timeTo = `${hoursTo}:${minutesTo}`;

    setDeliveryTimeFrom(timeFrom);
    setDeliveryTimeTo(timeTo);
  };

  let loadDataAddress = async (userId) => {
    let res = await getAllAddressUserByUserIdService(userId);
    if (res && res.errCode === 0) {
      setdataAddressUser(res.data);
      // Find default address or use first one
      const defaultAddress =
        res.data.find((addr) => addr.isDefault) || res.data[0];
      if (defaultAddress) {
        setaddressUserId(defaultAddress.id);
        const defaultIndex = res.data.findIndex(
          (addr) => addr.id === defaultAddress.id
        );
        setstt(defaultIndex >= 0 ? defaultIndex : 0);
      }
    }
  };
  let closeModaAddressUser = () => {
    setisOpenModalAddressUser(false);
  };
  let handleOpenAddressUserModal = async () => {
    setisOpenModalAddressUser(true);
  };
  let sendDataFromModalAddress = async (data) => {
    setisOpenModalAddressUser(false);

    if (data.isActionUpdate) {
      // Update existing address
      let res = await editAddressUserService({
        id: data.id,
        shipName: data.shipName,
        shipAdress: data.shipAdress,
        shipEmail: data.shipEmail,
        shipPhonenumber: data.shipPhonenumber,
        userId: userId,
        isDefault: data.isDefault,
      });
      if (res && res.errCode === 0) {
        toast.success("Cập nhật địa chỉ thành công !");
        await loadDataAddress(userId);
      } else {
        toast.error(res.errMessage);
      }
    } else {
      // Create new address
      let res = await createNewAddressUserrService({
        shipName: data.shipName,
        shipAdress: data.shipAdress,
        shipEmail: data.shipEmail,
        shipPhonenumber: data.shipPhonenumber,
        userId: userId,
        isDefault: data.isDefault,
      });
      if (res && res.errCode === 0) {
        toast.success("Thêm địa chỉ thành công !");
        await loadDataAddress(userId);
      } else {
        toast.error(res.errMessage);
      }
    }
  };
  let handleOnChange = (id, index) => {
    setaddressUserId(id);
    setstt(index);
  };

  let handleOpenSelectAddressModal = () => {
    setisOpenModalSelectAddress(true);
  };

  let handleCloseSelectAddressModal = () => {
    setisOpenModalSelectAddress(false);
  };

  let handleSelectAddress = (id, index) => {
    setaddressUserId(id);
    setstt(index);
  };

  let handleConfirmAddress = () => {
    setisOpenModalSelectAddress(false);
  };

  let handleDeleteAddress = async (id) => {
    let res = await deleteAddressUserService({
      data: { id: id },
    });
    if (res && res.errCode === 0) {
      toast.success("Xóa địa chỉ thành công");
      await loadDataAddress(userId);
    } else {
      toast.error(res.errMessage || "Xóa địa chỉ thất bại");
    }
  };

  let handleEditAddress = (id) => {
    setaddressUserId(id);
    setisOpenModalSelectAddress(false);
    setisOpenModalAddressUser(true);
  };
  let handleOpenModal = () => {
    setisOpenModal(true);
  };
  let closeModal = () => {
    setisOpenModal(false);
  };
  let closeModalFromVoucherItem = () => {
    setisOpenModal(false);
  };
  let totalPriceDiscount = (price, discount) => {
    if (
      discount.voucherData.typeVoucherOfVoucherData.typeVoucher === "percent"
    ) {
      if (
        (price * discount.voucherData.typeVoucherOfVoucherData.value) / 100 >
        discount.voucherData.typeVoucherOfVoucherData.maxValue
      ) {
        return price - discount.voucherData.typeVoucherOfVoucherData.maxValue;
      } else {
        return (
          price -
          (price * discount.voucherData.typeVoucherOfVoucherData.value) / 100
        );
      }
    } else {
      return price - discount.voucherData.typeVoucherOfVoucherData.maxValue;
    }
  };

  let handleSaveOrder = async () => {
    let result = [];
    // Chỉ lấy các sản phẩm được chọn
    const filteredCart = cartSource.filter((item) =>
      selectedItems.includes(item.id)
    );

    filteredCart.forEach((item) => {
      let object = {};
      object.productId = item.productId;
      object.quantity = item.quantity;
      object.realPrice = item.productDetail.discountPrice;
      if (item.fromBuyNow) {
        object.fromBuyNow = true;
      }
      result.push(object);
    });

    if (activeTypePayment == 0) {
      let res = await createNewOrderService({
        orderdate: Date.now(),
        addressUserId: addressUserId,
        isPaymentOnlien: activeTypePayment === 1 ? 1 : 0,
        voucherId: dataVoucher.voucherId,
        note: note,
        userId: userId,
        arrDataShopCart: result,
        deliveryDate: deliveryDate,
        deliveryTimeFrom: deliveryTimeFrom,
        deliveryTimeTo: deliveryTimeTo,
        fromBuyNow: isBuyNowFlow,
      });
      if (res && res.errCode === 0) {
        toast.success("Đặt hàng thành công");
        // Xóa selectedItems khỏi localStorage
        localStorage.removeItem("selectedCartItems");
        dispatch(getItemCartStart(userId));
        setTimeout(() => {
          window.location.href = "/user/order/" + userId;
        }, 2000);
      } else {
        toast.error(res.errMessage);
      }
    } else {
      // Online payment via VNPAY only
      // Use selectedPrice if available (fallback to price)
      const basePrice =
        typeof selectedPrice !== "undefined" && selectedPrice !== null
          ? selectedPrice
          : price;
      total =
        dataVoucher && dataVoucher.voucherData
          ? totalPriceDiscount(basePrice, dataVoucher)
          : basePrice;
      // Send amount in VND to VNPay (VNPay expects VND, service multiplies by 100)
      const totalForPaymentVND = Math.round(total);
      history.push({
        pathname: "/payment/vnpay",
        orderData: {
          orderdate: Date.now(),
          addressUserId: addressUserId,
          isPaymentOnlien: activeTypePayment === 1 ? 1 : 0,
          voucherId: dataVoucher && dataVoucher.voucherId,
          note: note,
          userId: userId,
          arrDataShopCart: result,
          total: totalForPaymentVND,
          deliveryDate: deliveryDate,
          deliveryTimeFrom: deliveryTimeFrom,
          deliveryTimeTo: deliveryTimeTo,
          fromBuyNow: isBuyNowFlow,
        },
      });
    }
  };

  // Tính toán giá tiền cho các sản phẩm được chọn
  let selectedPrice = 0;
  if (cartSource && cartSource.length > 0) {
    cartSource.forEach((item) => {
      if (selectedItems.includes(item.id)) {
        selectedPrice += item.quantity * item.productDetail.discountPrice;
      }
    });
  }

  return (
    <>
      <div className="wrap-order">
        <div className="wrap-heading-order">
          <div className="heading-content">
            <span className="heading-title">Thanh toán</span>
            <p className="heading-subtitle">
              Vui lòng kiểm tra và điền thông tin để hoàn tất đơn hàng!
            </p>
          </div>
        </div>
        <div className="wrap-address-order">
          <div className="border-top-address-order"></div>
          <div className="wrap-content-address">
            <div className="content-up">
              <div className="content-left">
                <i className="fas fa-map-marker-alt"></i>
                <span>Địa Chỉ Nhận Hàng</span>
              </div>
              {isChangeAdress === true && (
                <div className="content-right">
                  <div className="wrap-add-address">
                    <i className="fas fa-plus"></i>
                    <span onClick={() => handleOpenAddressUserModal()}>
                      Thêm địa chỉ mới
                    </span>
                  </div>
                </div>
              )}
            </div>
            <div className="content-down">
              {isChangeAdress === false ? (
                <div className="address-info-wrapper">
                  <div className="address-name-phone">
                    <span className="address-name">
                      {dataAddressUser &&
                        dataAddressUser.length > 0 &&
                        dataAddressUser[stt].shipName}
                    </span>
                    <span className="address-phone">
                      (
                      {dataAddressUser &&
                        dataAddressUser.length > 0 &&
                        dataAddressUser[stt].shipPhonenumber}
                      )
                    </span>
                  </div>
                  <div className="address-detail">
                    <span>
                      {dataAddressUser &&
                        dataAddressUser.length > 0 &&
                        dataAddressUser[stt].shipAdress}
                    </span>
                  </div>
                  {dataAddressUser &&
                    dataAddressUser.length > 0 &&
                    dataAddressUser[stt]?.isDefault && (
                      <div className="text-default-address">
                        Địa chỉ mặc định
                      </div>
                    )}
                </div>
              ) : (
                <div>
                  {dataAddressUser &&
                    dataAddressUser.length > 0 &&
                    dataAddressUser.map((item, index) => {
                      return (
                        <div key={index} className="form-check ">
                          <input
                            className="form-check-input"
                            checked={item.id === addressUserId ? true : false}
                            onChange={() => handleOnChange(item.id, index)}
                            type="radio"
                            name="addressRadios"
                            id={`addressRadios${index}`}
                          />
                          <label
                            className="form-check-label wrap-radio-address"
                            for={`addressRadios${index}`}
                          >
                            <div className="content-left">
                              <span>
                                {item.shipName} ({item.shipPhonenumber})
                              </span>
                            </div>
                            <div className="content-center">
                              <span>{item.shipAdress}</span>
                            </div>
                          </label>
                        </div>
                      );
                    })}
                </div>
              )}

              <div className="content-right">
                {isChangeAdress === false && (
                  <button
                    onClick={handleOpenSelectAddressModal}
                    className="btn-change-address"
                  >
                    Thay đổi địa chỉ
                  </button>
                )}
              </div>
            </div>
            {isChangeAdress === true && (
              <div className="box-action">
                <div
                  onClick={() => setisChangeAdress(false)}
                  className="wrap-back"
                >
                  <span>Trở về</span>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="wrap-order-item">
          <div className="container">
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Sản phẩm</th>
                    <th scope="col">Giá tiền</th>
                    <th scope="col">Số lượng</th>
                    <th scope="col">Tổng tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {cartSource &&
                    cartSource.length > 0 &&
                    cartSource
                      .filter((item) => selectedItems.includes(item.id))
                      .map((item, index) => {
                        price +=
                          item.quantity * item.productDetail.discountPrice;

                        let name = `${item.productData.name} - ${item.productDetail.nameDetail}`;
                        return (
                          <ShopCartItem
                            isOrder={true}
                            id={item.id}
                            userId={userId}
                            productId={item.productId}
                            key={index}
                            name={name}
                            price={item.productDetail.discountPrice}
                            quantity={item.quantity}
                            image={item.productDetailImage[0]?.image}
                          />
                        );
                      })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Thông tin đơn hàng */}
        <div className="wrap-order-info">
          <div className="order-info-header">
            <span className="order-info-title">Thông tin đơn hàng</span>
          </div>
          <div className="order-info-content">
            <div className="order-info-row">
              <span className="order-info-label">Ngày nhận hàng:</span>
              <span className="order-info-value">
                {deliveryDate
                  ? (() => {
                      const date = new Date(deliveryDate);
                      const day = String(date.getDate()).padStart(2, "0");
                      const month = String(date.getMonth() + 1).padStart(
                        2,
                        "0"
                      );
                      const year = date.getFullYear();
                      return `${day}-${month}-${year}`;
                    })()
                  : "Chưa chọn"}
              </span>
            </div>
            <div className="order-info-row">
              <span className="order-info-label">Thời gian nhận hàng:</span>
              <span className="order-info-value">
                {deliveryTimeFrom && deliveryTimeTo
                  ? `${deliveryTimeFrom}-${deliveryTimeTo}`
                  : "Chưa chọn"}
              </span>
            </div>
            <div className="order-info-row">
              <span className="order-info-label">Ghi chú:</span>
              <span className="order-info-value">
                {note || "Chưa có ghi chú"}
              </span>
            </div>
          </div>
        </div>

        {/* Thanh toán */}
        <div className="wrap-payment">
          <div className="content-top">
            <div style={{ display: "flex", gap: "10px" }}>
              <span>Phương Thức Thanh Toán: </span>
              <div
                onClick={() => setactiveTypePayment(1)}
                className={
                  activeTypePayment === 1
                    ? "box-type-payment active"
                    : "box-type-payment"
                }
              >
                Thanh toán bằng VNPay
              </div>

              <div
                onClick={() => setactiveTypePayment(0)}
                className={
                  activeTypePayment === 0
                    ? "box-type-payment active"
                    : "box-type-payment"
                }
              >
                Thanh toán khi nhận hàng
              </div>
            </div>
          </div>

          <div className="content-bottom">
            <div className="wrap-bottom">
              <div className="box-flex">
                <div className="order-info-label">Tổng tiền hàng:</div>
                <div className="order-info-value">
                  {CommonUtils.formatter.format(price)}
                </div>
              </div>
              <div className="box-flex">
                <div className="order-info-label">Tổng giảm giá:</div>
                <div className="order-info-value">
                  {dataVoucher && dataVoucher.voucherData
                    ? CommonUtils.formatter.format(
                        price - totalPriceDiscount(price, dataVoucher)
                      )
                    : CommonUtils.formatter.format(0)}
                </div>
              </div>

              <div className="box-flex">
                <div className="order-info-label">Tổng thanh toán:</div>
                <div className="order-info-value total-payments">
                  $
                  {dataVoucher && dataVoucher.voucherData
                    ? CommonUtils.formatter.format(
                        totalPriceDiscount(price, dataVoucher)
                      )
                    : CommonUtils.formatter.format(price)}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="btn-order">
          <button type="button" onClick={() => handleSaveOrder()} className="main_btn" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            Đặt hàng ngay!
          </button>
        </div>
        <VoucherModal
          closeModalFromVoucherItem={closeModalFromVoucherItem}
          price={price}
          isOpenModal={isOpenModal}
          closeModal={closeModal}
          id={userId}
        />
        <AddressUsersModal
          addressUserId={addressUserId}
          sendDataFromModalAddress={sendDataFromModalAddress}
          isOpenModal={isOpenModalAddressUser}
          closeModaAddressUser={closeModaAddressUser}
        />

        {/* Modal chọn địa chỉ giao hàng */}
        <Modal
          isOpen={isOpenModalSelectAddress}
          toggle={handleCloseSelectAddressModal}
          className="select-address-modal"
          size="lg"
          centered
        >
          <div className="select-address-modal-header">
            <h5 className="select-address-modal-title">
              Chọn địa chỉ giao hàng
            </h5>
            <button
              onClick={handleCloseSelectAddressModal}
              type="button"
              className="btn-close-select-address"
              aria-label="Close"
            >
              <FaTimes />
            </button>
          </div>
          <ModalBody>
            <div className="btn-add-new-address-wrapper">
              <button
                onClick={() => {
                  handleCloseSelectAddressModal();
                  handleOpenAddressUserModal();
                }}
                className="btn-add-new-address"
              >
                <FaPlus />
                <span>Thêm địa chỉ mới</span>
              </button>
            </div>

            <div className="address-list-select">
              {dataAddressUser && dataAddressUser.length > 0 ? (
                dataAddressUser.map((item, index) => {
                  const isSelected = item.id === addressUserId;
                  const phoneDisplay = item.shipPhonenumber
                    ? `(84) ${item.shipPhonenumber}`
                    : "";

                  return (
                    <div
                      key={item.id}
                      className={`address-item-select ${
                        isSelected ? "address-item-selected" : ""
                      }`}
                      onClick={() => handleSelectAddress(item.id, index)}
                    >
                      <div className="address-item-content">
                        <div className="address-item-info">
                          <div className="address-item-name-phone">
                            <span className="address-item-name">
                              {item.shipName}
                            </span>
                            <span className="address-item-separator">|</span>
                            <span className="address-item-phone">
                              {phoneDisplay}
                            </span>
                          </div>
                          <div className="address-item-detail">
                            {item.shipAdress}
                          </div>
                          {item.isDefault && (
                            <div className="address-item-default-badge">
                              Địa chỉ mặc định
                            </div>
                          )}
                        </div>
                        <div
                          className="address-item-actions"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => handleEditAddress(item.id)}
                            className="btn-update-address"
                          >
                            Cập nhật
                          </button>
                          {!item.isDefault && (
                            <button
                              onClick={() => handleDeleteAddress(item.id)}
                              className="btn-delete-address"
                            >
                              <FaTrash />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="no-addresses-select">
                  <p>Bạn chưa có địa chỉ nào</p>
                </div>
              )}
            </div>
          </ModalBody>
          <ModalFooter className="select-address-modal-footer">
            <button
              className="btn-confirm-address"
              onClick={handleConfirmAddress}
            >
              Xác nhận
            </button>
          </ModalFooter>
        </Modal>
      </div>
      <div
        style={{ width: "100%", height: "100px", backgroundColor: "#f5f5f5" }}
      ></div>
    </>
  );
}

export default OrderHomePage;
