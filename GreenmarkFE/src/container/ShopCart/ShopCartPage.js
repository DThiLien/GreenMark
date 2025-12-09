import React, { useEffect, useState } from "react";
import ShopCartItem from "../../component/ShopCart/ShopCartItem";
import { useSelector, useDispatch } from "react-redux";
import {
  ChooseTypeShipStart,
  getItemCartStart,
} from "../../action/ShopCartAction";
import storeVoucherLogo from "../../../src/resources/img/storeVoucher.png";
import {
  getAllTypeShip,
  getAllAddressUserByUserIdService,
  createNewAddressUserrService,
} from "../../services/userService";
import "./ShopCartPage.scss";
import VoucherModal from "./VoucherModal";
import { Link, useHistory } from "react-router-dom";
import AddressUsersModal from "./AdressUserModal";
import { toast } from "react-toastify";
import CommonUtils from "../../utils/CommonUtils";
import { FaEdit, FaTrash } from "react-icons/fa";

function ShopCartPage(props) {
  const dispatch = useDispatch();
  let history = useHistory();
  const [isOpenModal, setisOpenModal] = useState(false);
  const [isOpenModalAddressUser, setisOpenModalAddressUser] = useState(false);
  const [user, setuser] = useState();
  const [typeShip, settypeShip] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]); // Track selected items
  const [deliveryTimeEnabled, setDeliveryTimeEnabled] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryTimeFrom, setDeliveryTimeFrom] = useState("");
  const [deliveryTimeTo, setDeliveryTimeTo] = useState("");
  const [notes, setNotes] = useState("");
  let dataTypeShip = useSelector((state) => state.shopcart.dataTypeShip);
  let dataCart = useSelector((state) => state.shopcart.listCartItem);
  let dataVoucher = useSelector((state) => state.shopcart.dataVoucher);
  const [priceShip, setpriceShip] = useState(0);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData"));
    setuser(userData);
    if (userData) {
      dispatch(getItemCartStart(userData.id));
    } else {
      toast.error("Hãy đăng nhập để mua hàng");
      return;
    }

    let fetchTypeShip = async () => {
      let res = await getAllTypeShip({
        limit: "",
        offset: "",
        keyword: "",
      });
      if (res && res.errCode === 0) {
        settypeShip(res.data);
      }
    };
    fetchTypeShip();
    if (dataTypeShip && dataTypeShip.price) {
      setpriceShip(dataTypeShip.price);
    }
  }, []);

  useEffect(() => {
    // Cart data updated
  }, [dataCart]);

  // Initialize selected items when cart loads
  useEffect(() => {
    if (dataCart && dataCart.length > 0) {
      setSelectedItems(dataCart.map((item) => item.id));
    }
  }, [dataCart]);

  let price = 0;
  let selectedPrice = 0;

  // Calculate total price for selected items
  if (dataCart && dataCart.length > 0) {
    dataCart.forEach((item) => {
      const itemPrice =
        item.productData?.discountPrice ||
        item.productDetail?.discountPrice ||
        0;
      price += item.quantity * itemPrice;
      if (selectedItems.includes(item.id)) {
        selectedPrice += item.quantity * itemPrice;
      }
    });
  }

  let closeModal = () => {
    setisOpenModal(false);
  };

  let closeModaAddressUser = () => {
    setisOpenModalAddressUser(false);
  };

  let handleOpenModal = () => {
    setisOpenModal(true);
  };

  let handleSelectItem = (itemId) => {
    setSelectedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  let handleSelectAll = () => {
    if (selectedItems.length === dataCart.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(dataCart.map((item) => item.id));
    }
  };

  let handleOpenAddressUserModal = async () => {
    if (user && user.id) {
      let res = await getAllAddressUserByUserIdService(user.id);
      if (res && res.errCode === 0 && res.data.length > 0) {
        // Lưu selectedItems vào localStorage trước khi chuyển đến trang thanh toán
        localStorage.setItem(
          "selectedCartItems",
          JSON.stringify(selectedItems)
        );
        history.push(`/order/${user.id}`);
      } else {
        setisOpenModalAddressUser(true);
      }
    } else {
      toast.error("Hãy đăng nhập để mua hàng");
    }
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

  let sendDataFromModalAddress = async (data) => {
    setisOpenModalAddressUser(false);

    let res = await createNewAddressUserrService({
      shipName: data.shipName,
      shipAdress: data.shipAdress,
      shipEmail: data.shipEmail,
      shipPhonenumber: data.shipPhonenumber,
      userId: user.id,
    });
    if (res && res.errCode === 0) {
      // Lưu thông tin thời gian giao hàng vào localStorage
      if (
        deliveryTimeEnabled &&
        deliveryDate &&
        deliveryTimeFrom &&
        deliveryTimeTo
      ) {
        localStorage.setItem(
          "deliveryInfo",
          JSON.stringify({
            deliveryDate: deliveryDate,
            deliveryTimeFrom: deliveryTimeFrom,
            deliveryTimeTo: deliveryTimeTo,
            notes: notes,
          })
        );
      }
      toast.success("Thêm địa chỉ thành công !");
      history.push(`/order/${user.id}`);
    } else {
      toast.error(res.errMessage);
    }
  };

  let closeModalFromVoucherItem = () => {
    setisOpenModal(false);
  };

  let hanldeOnChangeTypeShip = (item) => {
    setpriceShip(item.price);
    dispatch(ChooseTypeShipStart(item));
  };

  const discountAmount =
    dataVoucher && dataVoucher.voucherData
      ? selectedPrice - totalPriceDiscount(selectedPrice, dataVoucher)
      : 0;
  const finalTotal = selectedPrice - discountAmount + priceShip;

  return (
    <div className="shopcart-page">
      <div className="container">
        <div className="shopcart-layout">
          {/* Giỏ hàng của bạn Section */}
          <div className="cart-section">
            <h1 className="cart-title">Giỏ hàng của bạn</h1>
            <p className="cart-summary">
              Bạn đang có{" "}
              {dataCart && dataCart.length > 0 ? dataCart.length : 0} sản phẩm
              trong giỏ hàng!
            </p>

            {dataCart && dataCart.length > 0 ? (
              <div className="cart-table-container">
                <table className="cart-table">
                  <thead>
                    <tr>
                      <th style={{ width: "40px" }}>
                        <input
                          type="checkbox"
                          checked={
                            selectedItems.length === dataCart.length &&
                            dataCart.length > 0
                          }
                          onChange={handleSelectAll}
                          className="cart-checkbox"
                        />
                      </th>
                      <th>Sản phẩm</th>
                      <th>Giá tiền</th>
                      <th style={{ textAlign: "center" }}>Số lượng</th>
                      <th style={{ textAlign: "center" }}>Tổng tiền</th>
                      <th style={{ textAlign: "center" }}>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dataCart.map((item, index) => {
                      const itemPrice =
                        item.productData?.discountPrice ||
                        item.productDetail?.discountPrice ||
                        0;
                      let name = item.productData?.name || "Sản phẩm";
                      if (item.productDetail?.nameDetail) {
                        name += ` - ${item.productDetail.nameDetail}`;
                      }

                      let productImage = "";
                      if (item.productData?.image) {
                        productImage = `data:image/jpeg;base64,${item.productData.image}`;
                      } else if (
                        item.productDetailImage &&
                        item.productDetailImage.length > 0
                      ) {
                        productImage = item.productDetailImage[0].image;
                      }

                      return (
                        <ShopCartItem
                          isOrder={false}
                          id={item.id}
                          userId={user && user.id}
                          productId={item.productId || item.productData?.id}
                          productdetailsizeId={item.productdetailsizeId}
                          key={index}
                          name={name}
                          price={itemPrice}
                          quantity={item.quantity}
                          image={productImage}
                          isSelected={selectedItems.includes(item.id)}
                          onSelect={() => handleSelectItem(item.id)}
                        />
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-cart">
                <p>Giỏ hàng của bạn đang trống</p>
              </div>
            )}
          </div>

          {/* Thanh toán Section */}
          <div className="checkout-section">
            <h2 className="checkout-title">Thanh toán</h2>

            <div className="checkout-content">
              <div className="checkout-row">
                <span className="checkout-label">Tổng thanh toán</span>
                <span className="checkout-value">
                  {CommonUtils.formatter.format(selectedPrice)}
                </span>
              </div>

              <div className="checkout-row">
                <label className="checkout-label">Mã giảm giá</label>
                <div className="voucher-select-wrapper">
                  <select
                    className="voucher-select"
                    onClick={() => handleOpenModal()}
                    value={dataVoucher?.voucherData?.codeVoucher || ""}
                    readOnly
                  >
                    <option value="">Chọn mã giảm giá</option>
                    {dataVoucher && dataVoucher.voucherData && (
                      <option value={dataVoucher.voucherData.codeVoucher}>
                        {dataVoucher.voucherData.codeVoucher}
                      </option>
                    )}
                  </select>
                </div>
              </div>

              <div className="checkout-row">
                <label className="checkout-label">
                  Chọn thời gian giao hàng
                </label>
                <div className="toggle-wrapper">
                  <input
                    type="checkbox"
                    id="deliveryTimeToggle"
                    checked={deliveryTimeEnabled}
                    onChange={(e) => setDeliveryTimeEnabled(e.target.checked)}
                    className="toggle-switch"
                  />
                  <label
                    htmlFor="deliveryTimeToggle"
                    className="toggle-label"
                  ></label>
                </div>
              </div>

              {deliveryTimeEnabled && (
                <div className="checkout-row delivery-row">
                  <label className="checkout-label">
                    Chọn ngày & giờ giao hàng
                  </label>
                  <div className="delivery-inputs-wrapper">
                    <div className="delivery-date-group">
                      <label className="delivery-sub-label">
                        Chọn ngày nhận hàng*
                      </label>
                      <input
                        type="date"
                        className="delivery-date-input"
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        min={new Date().toISOString().split("T")[0]}
                      />
                    </div>
                    <div className="time-input-group">
                      <label className="delivery-sub-label">Từ giờ</label>
                      <input
                        type="time"
                        className="time-input"
                        value={deliveryTimeFrom}
                        onChange={(e) => setDeliveryTimeFrom(e.target.value)}
                      />
                    </div>
                    <div className="time-input-group">
                      <label className="delivery-sub-label">Đến giờ</label>
                      <input
                        type="time"
                        className="time-input"
                        value={deliveryTimeTo}
                        onChange={(e) => setDeliveryTimeTo(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="checkout-row">
                <label className="checkout-label">Ghi chú</label>
                <textarea
                  className="notes-input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Nhập ghi chú cho đơn hàng..."
                  rows={4}
                />
              </div>

              <div className="checkout-row">
                <span className="checkout-label">Giảm giá</span>
                <span className="checkout-value discount">
                  {CommonUtils.formatter.format(discountAmount)}
                </span>
              </div>

              <div className="checkout-row total-row">
                <span className="checkout-label">Tổng cộng</span>
                <span className="checkout-value total">
                  {CommonUtils.formatter.format(finalTotal)}
                </span>
              </div>

              <button
                className="order-button"
                onClick={() => handleOpenAddressUserModal()}
                disabled={selectedItems.length === 0}
              >
                Đặt hàng ngay!
              </button>
            </div>
          </div>
        </div>
      </div>

      <VoucherModal
        closeModalFromVoucherItem={closeModalFromVoucherItem}
        price={selectedPrice + +priceShip}
        isOpenModal={isOpenModal}
        closeModal={closeModal}
        id={user && user.id}
      />
      <AddressUsersModal
        sendDataFromModalAddress={sendDataFromModalAddress}
        isOpenModal={isOpenModalAddressUser}
        closeModaAddressUser={closeModaAddressUser}
      />
    </div>
  );
}

export default ShopCartPage;
