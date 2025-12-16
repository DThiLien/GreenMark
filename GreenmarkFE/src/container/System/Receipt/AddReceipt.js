import React from 'react';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useParams } from "react-router-dom";
import 'react-toastify/dist/ReactToastify.css';

const AddReceipt = (props) => {
    const [isActionADD, setisActionADD] = useState(true);
    const { id } = useParams();

    const [inputValues, setInputValues] = useState({
        supplierId: '',
        totalAmount: '',
        note: '',
        receiptDate: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        if (id) {
            setisActionADD(false);
            // TODO: Implement fetch receipt detail when service is available
            // let fetchDetailReceipt = async () => {
            //     let receipt = await getDetailReceiptByIdService(id)
            //     if (receipt && receipt.errCode === 0) {
            //         setInputValues({ ...inputValues, 
            //             ["supplierId"]: receipt.data.supplierId, 
            //             ["totalAmount"]: receipt.data.totalAmount,
            //             ["note"]: receipt.data.note,
            //             ["receiptDate"]: receipt.data.receiptDate
            //         })
            //     }
            // }
            // fetchDetailReceipt()
        }
    }, [id]);

    const handleOnChange = event => {
        const { name, value } = event.target;
        setInputValues({ ...inputValues, [name]: value });
    };

    let handleSaveReceipt = async () => {
        if (isActionADD === true) {
            // TODO: Implement create receipt service when available
            toast.info("Chức năng thêm phiếu nhập đang được phát triển");
            // let res = await createNewReceiptService({
            //     supplierId: inputValues.supplierId,
            //     totalAmount: inputValues.totalAmount,
            //     note: inputValues.note,
            //     receiptDate: inputValues.receiptDate,
            // })
            // if (res && res.errCode === 0) {
            //     toast.success("Thêm phiếu nhập thành công")
            //     setInputValues({
            //         supplierId: '',
            //         totalAmount: '',
            //         note: '',
            //         receiptDate: new Date().toISOString().split('T')[0]
            //     })
            // }
            // else if (res && res.errCode === 2) {
            //     toast.error(res.errMessage)
            // }
            // else toast.error("Thêm phiếu nhập thất bại")
        } else {
            // TODO: Implement update receipt service when available
            toast.info("Chức năng cập nhật phiếu nhập đang được phát triển");
            // let res = await updateReceiptService({
            //     supplierId: inputValues.supplierId,
            //     totalAmount: inputValues.totalAmount,
            //     note: inputValues.note,
            //     receiptDate: inputValues.receiptDate,
            //     id: id
            // })
            // if (res && res.errCode === 0) {
            //     toast.success("Cập nhật phiếu nhập thành công")
            // }
            // else if (res && res.errCode === 2) {
            //     toast.error(res.errMessage)
            // }
            // else toast.error("Cập nhật phiếu nhập thất bại")
        }
    };

    return (
        <div className="container-fluid px-4">
            <h1 className="mt-4">Quản lý phiếu nhập</h1>

            <div className="card mb-4">
                <div className="card-header">
                    <i className="fas fa-table me-1" />
                    {isActionADD === true ? 'Thêm mới phiếu nhập' : 'Cập nhật thông tin phiếu nhập'}
                </div>
                <div className="card-body">
                    <form>
                        <div className="form-row">
                            <div className="form-group col-md-6">
                                <label htmlFor="supplierId">Nhà cung cấp</label>
                                <input 
                                    type="text" 
                                    value={inputValues.supplierId} 
                                    name="supplierId" 
                                    onChange={(event) => handleOnChange(event)} 
                                    className="form-control" 
                                    id="supplierId" 
                                    placeholder="ID nhà cung cấp"
                                />
                            </div>
                            <div className="form-group col-md-6">
                                <label htmlFor="totalAmount">Tổng tiền</label>
                                <input 
                                    type="number" 
                                    value={inputValues.totalAmount} 
                                    name="totalAmount" 
                                    onChange={(event) => handleOnChange(event)} 
                                    className="form-control" 
                                    id="totalAmount" 
                                    placeholder="Nhập tổng tiền"
                                />
                            </div>
                            <div className="form-group col-md-6">
                                <label htmlFor="receiptDate">Ngày nhập</label>
                                <input 
                                    type="date" 
                                    value={inputValues.receiptDate} 
                                    name="receiptDate" 
                                    onChange={(event) => handleOnChange(event)} 
                                    className="form-control" 
                                    id="receiptDate" 
                                />
                            </div>
                            <div className="form-group col-md-12">
                                <label htmlFor="note">Ghi chú</label>
                                <textarea 
                                    value={inputValues.note} 
                                    name="note" 
                                    onChange={(event) => handleOnChange(event)} 
                                    className="form-control" 
                                    id="note" 
                                    rows="3"
                                    placeholder="Nhập ghi chú (nếu có)"
                                />
                            </div>
                        </div>
                        <button type="button" onClick={() => handleSaveReceipt()} className="btn btn-primary">
                            Lưu thông tin
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddReceipt;











