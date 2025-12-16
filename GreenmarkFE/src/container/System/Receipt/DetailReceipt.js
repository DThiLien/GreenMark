import React from 'react';
import { useEffect, useState } from 'react';
import { useParams, useHistory } from "react-router-dom";
import { toast } from 'react-toastify';

const DetailReceipt = () => {
    const { id } = useParams();
    const history = useHistory();
    const [receiptData, setReceiptData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchReceiptDetail();
        }
    }, [id]);

    const fetchReceiptDetail = async () => {
        try {
            setLoading(true);
            // TODO: Implement get receipt detail service when available
            // let res = await getDetailReceiptByIdService(id);
            // if (res && res.errCode === 0) {
            //     setReceiptData(res.data);
            // } else {
            //     toast.error("Không tìm thấy thông tin phiếu nhập");
            //     history.goBack();
            // }
            setReceiptData(null);
            setLoading(false);
        } catch (error) {
            console.log(error);
            toast.error("Có lỗi xảy ra khi tải thông tin phiếu nhập");
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="container-fluid px-4">
                <div className="text-center mt-4">
                    <div className="spinner-border" role="status">
                        <span className="visually-hidden">Đang tải...</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container-fluid px-4">
            <h1 className="mt-4">Chi tiết phiếu nhập</h1>

            <div className="card mb-4">
                <div className="card-header">
                    <i className="fas fa-table me-1" />
                    Thông tin phiếu nhập #{id}
                    <button 
                        className="btn btn-secondary float-end" 
                        onClick={() => history.goBack()}
                    >
                        Quay lại
                    </button>
                </div>
                <div className="card-body">
                    {receiptData ? (
                        <div>
                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <strong>Mã phiếu nhập:</strong> {receiptData.id}
                                </div>
                                <div className="col-md-6">
                                    <strong>Nhà cung cấp:</strong> {receiptData.supplierId || 'N/A'}
                                </div>
                            </div>
                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <strong>Tổng tiền:</strong> {receiptData.totalAmount || '0'} VNĐ
                                </div>
                                <div className="col-md-6">
                                    <strong>Ngày nhập:</strong> {receiptData.receiptDate || 'N/A'}
                                </div>
                            </div>
                            {receiptData.note && (
                                <div className="row mb-3">
                                    <div className="col-md-12">
                                        <strong>Ghi chú:</strong>
                                        <p>{receiptData.note}</p>
                                    </div>
                                </div>
                            )}
                            <div className="row mb-3">
                                <div className="col-md-12">
                                    <strong>Danh sách sản phẩm:</strong>
                                    <div className="table-responsive mt-2">
                                        <table className="table table-bordered">
                                            <thead>
                                                <tr>
                                                    <th>STT</th>
                                                    <th>Tên sản phẩm</th>
                                                    <th>Số lượng</th>
                                                    <th>Đơn giá</th>
                                                    <th>Thành tiền</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {receiptData.products && receiptData.products.length > 0 ? (
                                                    receiptData.products.map((product, index) => (
                                                        <tr key={index}>
                                                            <td>{index + 1}</td>
                                                            <td>{product.productName || 'N/A'}</td>
                                                            <td>{product.quantity || '0'}</td>
                                                            <td>{product.price || '0'} VNĐ</td>
                                                            <td>{product.total || '0'} VNĐ</td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="5" className="text-center">
                                                            Chưa có sản phẩm
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p>Chức năng chi tiết phiếu nhập đang được phát triển</p>
                            <button 
                                className="btn btn-primary" 
                                onClick={() => history.goBack()}
                            >
                                Quay lại
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DetailReceipt;











