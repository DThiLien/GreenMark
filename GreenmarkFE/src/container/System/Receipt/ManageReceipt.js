import React from 'react';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { PAGINATION } from '../../../utils/constant';
import ReactPaginate from 'react-paginate';
import FormSearch from '../../../component/Search/FormSearch';
import {
    BrowserRouter as Router,
    Link
} from "react-router-dom";

const ManageReceipt = () => {
    const [keyword, setkeyword] = useState('');
    const [dataReceipt, setdataReceipt] = useState([]);
    const [count, setCount] = useState('');
    const [, setnumberPage] = useState('');

    useEffect(() => {
        try {
            fetchData(keyword);
        } catch (error) {
            console.log(error);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [keyword]);

    let fetchData = async (keyword) => {
        // TODO: Implement get all receipts service when available
        // let arrData = await getAllReceipts({
        //     limit: PAGINATION.pagerow,
        //     offset: 0,
        //     keyword: keyword
        // })
        // if (arrData && arrData.errCode === 0) {
        //     setdataReceipt(arrData.data)
        //     setCount(Math.ceil(arrData.count / PAGINATION.pagerow))
        // }
        setdataReceipt([]);
        setCount(0);
    };

    let handleDeleteReceipt = async (event, id) => {
        event.preventDefault();
        // TODO: Implement delete receipt service when available
        toast.info("Chức năng xóa phiếu nhập đang được phát triển");
        // if (window.confirm('Bạn có chắc chắn muốn xóa phiếu nhập này?')) {
        //     let res = await deleteReceiptService({ id: id });
        //     if (res && res.errCode === 0) {
        //         toast.success("Xóa phiếu nhập thành công");
        //         fetchData(keyword);
        //     } else {
        //         toast.error("Xóa phiếu nhập thất bại");
        //     }
        // }
    };

    const handlePageClick = (event) => {
        let selected = event.selected;
        // let offset = selected * PAGINATION.pagerow;
        setnumberPage(selected);
        // TODO: Implement pagination when service is available
    };

    const handleSearch = (keyword) => {
        setkeyword(keyword);
        fetchData(keyword);
    };

    return (
        <div className="container-fluid px-4">
            <h1 className="mt-4">Danh sách phiếu nhập</h1>

            <div className="card mb-4">
                <div className="card-header">
                    <i className="fas fa-table me-1" />
                    Quản lý phiếu nhập
                </div>
                <div className="card-body">
                    <FormSearch onSearch={handleSearch} placeholder="Tìm kiếm phiếu nhập..." />
                    <div className="table-responsive">
                        <table className="table table-bordered">
                            <thead>
                                <tr>
                                    <th>STT</th>
                                    <th>Mã phiếu nhập</th>
                                    <th>Nhà cung cấp</th>
                                    <th>Tổng tiền</th>
                                    <th>Ngày nhập</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dataReceipt && dataReceipt.length > 0 ? (
                                    dataReceipt.map((item, index) => {
                                        return (
                                            <tr key={index}>
                                                <td>{index + 1}</td>
                                                <td>{item.id || 'N/A'}</td>
                                                <td>{item.supplierId || 'N/A'}</td>
                                                <td>{item.totalAmount || '0'} VNĐ</td>
                                                <td>{item.receiptDate || 'N/A'}</td>
                                                <td>
                                                    <Link to={`/admin/detail-receipt/${item.id}`}>
                                                        <button className="btn btn-info">Chi tiết</button>
                                                    </Link>
                                                    <button 
                                                        className="btn btn-danger ms-2" 
                                                        onClick={(event) => handleDeleteReceipt(event, item.id)}
                                                    >
                                                        Xóa
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="text-center">
                                            Chưa có dữ liệu phiếu nhập
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    {count > 0 && (
                        <ReactPaginate
                            previousLabel="Trước"
                            nextLabel="Sau"
                            pageClassName="page-item"
                            pageLinkClassName="page-link"
                            previousClassName="page-item"
                            previousLinkClassName="page-link"
                            nextClassName="page-item"
                            nextLinkClassName="page-link"
                            breakLabel="..."
                            breakClassName="page-item"
                            breakLinkClassName="page-link"
                            pageCount={count}
                            marginPagesDisplayed={2}
                            pageRangeDisplayed={5}
                            onPageChange={handlePageClick}
                            containerClassName="pagination"
                            activeClassName="active"
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default ManageReceipt;










