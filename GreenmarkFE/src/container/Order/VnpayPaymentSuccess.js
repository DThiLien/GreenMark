import React, { useEffect } from "react";
import { NavLink, useHistory, useLocation } from "react-router-dom";

import {
  paymentOrderVnpaySuccessService,
  confirmOrderVnpay,
} from "../../services/userService";
import "./OrderHomePage.scss";

import { toast } from "react-toastify";
function useQuery() {
  const { search } = useLocation();

  return React.useMemo(() => new URLSearchParams(search), [search]);
}
function VnpayPaymentSuccess(props) {
  let query = useQuery();
  const history = useHistory();
  useEffect(() => {
    let objectParam = {
      vnp_Amount: query.get("vnp_Amount"),
      vnp_BankCode: query.get("vnp_BankCode"),
      vnp_BankTranNo: query.get("vnp_BankTranNo"),
      vnp_CardType: query.get("vnp_CardType"),
      vnp_OrderInfo: query.get("vnp_OrderInfo"),
      vnp_PayDate: query.get("vnp_PayDate"),
      vnp_ResponseCode: query.get("vnp_ResponseCode"),
      vnp_TmnCode: query.get("vnp_TmnCode"),
      vnp_TransactionNo: query.get("vnp_TransactionNo"),
      vnp_TransactionStatus: query.get("vnp_TransactionStatus"),
      vnp_TxnRef: query.get("vnp_TxnRef"),
      vnp_SecureHash: query.get("vnp_SecureHash"),
    };
    let confirm = async () => {
      let orderData = JSON.parse(localStorage.getItem("orderData"));
      localStorage.removeItem("orderData");

      if (orderData) {
        let res = await confirmOrderVnpay(objectParam);
        if (res && res.errCode === 0) {
          await createNewOrder(orderData);
          // Điều hướng thẳng đến danh sách đơn hàng của user
          history.replace(`/user/order/${orderData.userId}`);
        } else {
          // Nếu xác nhận thất bại, quay về trang đơn hàng để người dùng kiểm tra
          history.replace(`/order/${orderData.userId}`);
        }
      }
    };
    confirm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history, query]);
  let createNewOrder = async (data) => {
    let res = await paymentOrderVnpaySuccessService(data);
    if (res && res.errCode === 0) {
      toast.success("Thanh toán hóa đơn thành công");
      // Clear any temporary order data and selected cart items
      try {
        localStorage.removeItem("selectedCartItems");
      } catch (e) {}
      // Không redirect nữa vì đã ở trang VnpayPaymentSuccess
      // Người dùng có thể tự điều hướng đến trang danh sách đơn hàng nếu muốn
    } else {
      toast.error(res.errMessgae);
    }
  };
  return (
    <>
      <div className="wrap-order">
        <div className="wrap-heading-order">
          <NavLink to="/" className="navbar-brand logo_h">
            <img src="/resources/img/logo7.png" alt="" />
          </NavLink>
          <span>Thanh Toán VNPAY</span>
        </div>

        <div className="wrap-order-item">
          <section className="cart_area">
            <div className="container">
              <div className="cart_inner">
                <div className="col-md-12">
                  <div className="p-3 py-5">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h4 className="text-right">Thông tin thanh toán</h4>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
      <div
        style={{ width: "100%", height: "100px", backgroundColor: "#f5f5f5" }}
      ></div>
    </>
  );
}

export default VnpayPaymentSuccess;
