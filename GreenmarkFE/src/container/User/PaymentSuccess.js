import React, { useEffect } from 'react';
import { toast } from 'react-toastify';
import {paymentOrderSuccessService} from '../../services/userService'
import {
    useLocation
} from "react-router-dom";


function useQuery() {
    const { search } = useLocation();
  
    return React.useMemo(() => new URLSearchParams(search), [search]);
  }

function PaymentSuccess(props) {
    let query = useQuery();
    
    let createNewOrder = async (data) =>{
        let res = await paymentOrderSuccessService(data)
        if(res && res.errCode === 0){
            toast.success("Thanh toán hóa đơn thành công")
            // Không redirect nữa vì đã ở trang PaymentSuccess
            // Người dùng có thể tự điều hướng đến trang danh sách đơn hàng nếu muốn
        }else{
            toast.error(res.errMessgae)
        }
    }
    useEffect(() => {
        let orderData =  JSON.parse(localStorage.getItem("orderData"))
        localStorage.removeItem("orderData")
        if(orderData){
            orderData.paymentId = query.get("paymentId")
            orderData.token = query.get("token")
            orderData.PayerID = query.get("PayerID")
    
            createNewOrder(orderData)
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [query])
    return (

        <div style={{height:'50vh',textAlign:'center'}}> 
          
        </div>

    );
}

export default PaymentSuccess;

