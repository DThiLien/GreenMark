import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './StoreVoucher.scss';
import VoucherCard from './VoucherCard';
import { getAllVoucherByUserIdService } from '../../services/userService';
import moment from 'moment';
import { toast } from 'react-toastify';
import { PAGINATION } from '../../utils/constant';
import CommonUtils from '../../utils/CommonUtils';
function StoreVoucher(props) {
    const [inputValues, setInputValues] = useState({
        codeVoucher: '', activeBtn: false
    });
    const [dataVoucher, setdataVoucher] = useState([])
    const [count, setCount] = useState('')
    const [numberPage, setnumberPage] = useState('')
    function compareDates(d1, d2) {
        var parts = d1.split('/');
        var d1 = Number(parts[2] + parts[1] + parts[0]);
        parts = d2.split('/');
        var d2 = Number(parts[2] + parts[1] + parts[0]);
        if (d1 <= d2) return true
        if (d1 >= d2) return false

    }
    useEffect(() => {
        let id = props.id
        if (id) {
            let fetchData = async () => {
                let arrData = await getAllVoucherByUserIdService({

                    limit: PAGINATION.pagerow,
                    offset: 0,
                    id: props.id
                })
                let arrTemp = []
                if (arrData && arrData.errCode === 0) {
                    let nowDate = moment.unix(Date.now() / 1000).format('DD/MM/YYYY')

                    for (let i = 0; i < arrData.data.length; i++) {
                        let fromDate = moment.unix(arrData.data[i].voucherData.fromDate / 1000).format('DD/MM/YYYY')
                        let toDate = moment.unix(arrData.data[i].voucherData.toDate / 1000).format('DD/MM/YYYY')
                        let amount = arrData.data[i].voucherData.amount
                        let usedAmount = arrData.data[i].voucherData.usedAmount
                        if (amount !== usedAmount && compareDates(toDate, nowDate) === false && compareDates(fromDate, nowDate) === true) {
                            arrTemp[i] = arrData.data[i]

                        }
                    }
                    setdataVoucher(arrTemp)
                    setCount(Math.ceil(arrData.count / PAGINATION.pagerow))
                }
            }
            fetchData()
        }

    }, [props.id])

   
 
    const handleUseVoucher = (voucher) => {
        // Handle voucher usage
        toast.success('Voucher đã được áp dụng!');
    };

    return (
        <div className="col-md-9">
            <div className="voucher-page-container">
                <div className="voucher-header">
                    <h2 className="voucher-title-header">Voucher của tôi</h2>
                    <Link to="#" className="voucher-history-link">Lịch sử voucher</Link>
                </div>
                
                <div className="voucher-grid">
                    {dataVoucher && dataVoucher.length > 0 ? (
                        dataVoucher.map((item, index) => {
                            const voucherData = item.voucherData;
                            const typeVoucherData = voucherData.typeVoucherOfVoucherData;
                            
                            const voucher = {
                                id: item.id,
                                code: voucherData.codeVoucher,
                                typeVoucher: typeVoucherData.typeVoucher,
                                value: typeVoucherData.typeVoucher === 'percent' 
                                    ? typeVoucherData.value + '%' 
                                    : CommonUtils.formatter.format(typeVoucherData.value),
                                minValue: typeVoucherData.minValue,
                                maxValue: typeVoucherData.maxValue,
                                fromDate: voucherData.fromDate,
                                toDate: voucherData.toDate,
                                amount: voucherData.amount,
                                usedAmount: voucherData.usedAmount
                            };

                            return (
                                <VoucherCard 
                                    key={item.id} 
                                    voucher={voucher} 
                                    index={index}
                                    onUse={() => handleUseVoucher(voucher)}
                                />
                            );
                        })
                    ) : (
                        <div className="no-vouchers">
                            <p>Bạn chưa có voucher nào</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default StoreVoucher;

