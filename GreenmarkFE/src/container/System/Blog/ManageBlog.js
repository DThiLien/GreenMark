import { useEffect, useState, useCallback } from 'react'; // Import useCallback để dùng debounce
import { getAllBlog, deleteBlogService, updateBlogService } from '../../../services/userService';
import { toast } from 'react-toastify';
import Lightbox from 'react-image-lightbox';
import 'react-image-lightbox/style.css';
import './ManageBlog.scss';
import { PAGINATION } from '../../../utils/constant';
// Dòng import Link này có vẻ bị sai (import BrowserRouter as Link)
// Thay vì dùng Link từ react-router-dom, bạn đang dùng Link từ BrowserRouter
// Vì trang này là quản lý, thường không cần Link, nên tôi sẽ bỏ import bị lỗi này.
// import { BrowserRouter as Link } from "react-router-dom"; 
import AddBlogModal from './AddBlogModal';

// Hàm Debounce (Định nghĩa bên ngoài component hoặc import từ utils)
const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
};


const ManageBlog = () => {

    const [dataBlog, setdataBlog] = useState([])
    const [imgPreview, setimgPreview] = useState('')
    const [isOpen, setisOpen] = useState(false)
    const [count, setCount] = useState(0)
    const [numberPage, setnumberPage] = useState(0)
    const [keyword, setkeyword] = useState('')
    const [editBlogId, setEditBlogId] = useState(null)
    const [isAddModalOpen, setIsAddModalOpen] = useState(false)
    const [status, setStatus] = useState('')

    // Sử dụng Debounce cho keyword
    const debouncedKeyword = useDebounce(keyword, 500); // 500ms delay

    // Hàm loadBlog được bọc trong useCallback để tránh re-creation không cần thiết
    const loadBlog = useCallback(async (currentKeyword, currentStatus, currentPage) => {
        const offset = currentPage * PAGINATION.pagerow;

        let arrData = await getAllBlog({
            // Đã loại bỏ subjectId: '',
            limit: PAGINATION.pagerow,
            offset: offset,
            keyword: currentKeyword,
            statusId: currentStatus
        })

        if (arrData && arrData.errCode === 0) {
            setdataBlog(arrData.data)
            setCount(Math.ceil(arrData.count / PAGINATION.pagerow))
        } else {
            setdataBlog([])
            setCount(0)
        }
    }, []) // Dependency rỗng vì nó chỉ phụ thuộc vào props/state được truyền vào

    // 1. Tối ưu hóa useEffect: Load lại khi thay đổi trang, DEBOUNCED keyword, hoặc status
    useEffect(() => {
        // Gọi loadBlog với keyword đã được debounce, status và trang hiện tại
        loadBlog(debouncedKeyword, status, numberPage)
    }, [numberPage, debouncedKeyword, status, loadBlog])


    let openPreviewImage = (url) => {
        setimgPreview(url);
        setisOpen(true);
    }

    let handleDeleteBlog = async (id) => {
        let response = await deleteBlogService({
            data: {
                id: id
            }
        })
        if (response && response.errCode === 0) {
            toast.success("Xóa bài đăng thành công !")

            // Load lại dữ liệu TẠI TRANG HIỆN TẠI sau khi xóa
            loadBlog(keyword, status, numberPage)

        } else {
            toast.error("Xóa bài đăng thất bại")
        }
    }

    // Xử lý Onchange Search
    let handleOnchangeSearch = (e) => {
        const newKeyword = e.target.value;
        setkeyword(newKeyword);
        // Khi gõ, không cần reset numberPage về 0 trừ khi keyword trống
        if (newKeyword === '') {
            setnumberPage(0); // Reset trang khi xóa hết keyword
        }
        // useEffect sẽ tự trigger loadBlog thông qua debouncedKeyword
    }

    // Hàm này không cần thiết nếu dùng debounce, nhưng tôi giữ lại để xử lý sự kiện Enter
    let handleSearchBlog = (newKeyword) => {
        setnumberPage(0); // Quan trọng: reset về trang 0 khi tìm kiếm mới (hoặc Enter)
        loadBlog(newKeyword, status, 0); // Gọi loadBlog ngay lập tức
    }

    const handleSaveBlogSuccess = () => {
        // Load lại dữ liệu sau khi thêm/sửa thành công
        loadBlog(keyword, status, numberPage);
        loadBlog(keyword, status, numberPage);
    }

    const handleToggleStatus = async (item) => {
        let newStatus = 'S2'; // Mặc định chuyển về hoạt động
        if (item.statusId === 'S1' || item.statusId === 'S2') {
            newStatus = 'S3'; // Đang hiển thị -> Ẩn
        } else {
            newStatus = 'S2'; // S3 -> S2 (Đang hoạt động, không phải Nổi bật S1 vì S1 cần chọn)
        }

        let res = await updateBlogService({
            id: item.id,
            title: item.title,
            content: item.content,
            image: item.image,
            statusId: newStatus
        })

        if (res && res.errCode === 0) {
            toast.success("Cập nhật trạng thái thành công!");
            loadBlog(keyword, status, numberPage);
        } else {
            toast.error(res.errMessage || "Cập nhật trạng thái thất bại");
        }
    }

    // 3. Xử lý logic thay đổi trang (Pagination)
    const handlePageChange = (change) => {
        const newPage = numberPage + change;
        if (newPage >= 0 && newPage < count) {
            setnumberPage(newPage);
        }
    }

    // 4. Xử lý Logic lọc theo Status
    const handleStatusChange = (e) => {
        setStatus(e.target.value);
        setnumberPage(0); // Quan trọng: reset về trang 0 khi lọc theo Status
    }


    return (
        <div className="blog-management-page">
            <div className="filter-bar">
                <div className="search-box">
                    <i className="fas fa-search search-icon"></i>
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Tìm kiếm theo tiêu đề"
                        value={keyword}
                        onChange={handleOnchangeSearch}
                        onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                                handleSearchBlog(keyword) // Gọi hàm tìm kiếm ngay lập tức khi nhấn Enter
                            }
                        }}
                    />
                </div>

                {/* Lọc theo Trạng thái (Status) */}
                <div className="status-filter">
                    <select value={status} onChange={handleStatusChange} className="form-select status-select">
                        <option value="">Tất cả trạng thái</option>
                        <option value="S1">Nổi bật</option>
                        <option value="S2">Đang hoạt động</option>
                        <option value="S3">Ẩn hiển thị</option>
                        {/* Thêm các Status khác nếu có */}
                    </select>
                </div>

                <div className="action-buttons">
                    <button
                        className="btn-add-category"
                        onClick={() => {
                            setEditBlogId(null);
                            setIsAddModalOpen(true);
                        }}
                    >
                        <i className="fas fa-plus"></i>
                        Thêm tin tức
                    </button>
                </div>
            </div>



            <div className="card mb-4">
                <div className="card-body">

                    {/* Hiển thị Blogs dưới dạng Grid Card */}
                    <div className="row">
                        {dataBlog && dataBlog.length > 0 ? (
                            dataBlog.map((item, index) => {
                                // Xử lý hiển thị trạng thái (Fall back logic)
                                let statusTag = 'Mới';
                                let statusClass = 'status-new';
                                if (item.statusData && item.statusData.value) {
                                    // Trường hợp 1: Có statusData từ Allcode
                                    statusTag = item.statusData.value;
                                    // Bạn có thể cần thêm logic để gán statusClass nếu không có trong statusData
                                    statusClass = item.statusId === 'S1' ? 'status-hot' :
                                        item.statusId === 'S2' ? 'status-active' :
                                            item.statusId === 'S3' ? 'status-hidden' : 'status-new';
                                } else {
                                    // Trường hợp 2: Fallback chỉ dựa vào statusId
                                    statusTag = item.statusId === 'S1' ? 'Nổi bật' :
                                        item.statusId === 'S2' ? 'Đang hoạt động' :
                                            item.statusId === 'S3' ? 'Ẩn hiển thị' : 'Mới';
                                    statusClass = item.statusId === 'S1' ? 'status-hot' :
                                        item.statusId === 'S2' ? 'status-active' :
                                            item.statusId === 'S3' ? 'status-hidden' : 'status-new';
                                }

                                return (
                                    <div className="col-xl-3 col-md-6 col-sm-12 mb-4" key={index}>
                                        <div className="blog-card shadow-sm h-100">

                                            {/* Phần Hình ảnh và Tag trạng thái */}
                                            <div className="blog-card-image-wrapper" onClick={() => openPreviewImage(item.image)}>
                                                <span className={`status-tag ${statusClass}`}>{statusTag}</span>

                                                <img
                                                    src={item.image}
                                                    alt={`Hình ảnh ${item.title}`}
                                                    className="blog-card-image"
                                                />
                                            </div>

                                            {/* Phần Nội dung */}
                                            <div className="blog-card-content">
                                                <p className="card-time-date">
                                                    Ngày: {item.createdAt ? new Date(item.createdAt).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }) : 'N/A'}
                                                </p>

                                                {/* Tiêu đề */}
                                                <h5 className="card-title-blog">{item.title}</h5>

                                                {/* Mô tả ngắn */}
                                                <p className="card-text-short">
                                                    {item.content ? item.content.substring(0, 100) + '...' : 'Bài viết không có nội dung...'}
                                                </p>

                                                {/* Nút Thao tác */}
                                                <div className="card-actions-blog mt-3 d-flex align-items-center gap-2">
                                                    <button
                                                        className="btn btn-edit-blog flex-grow-1 text-center"
                                                        onClick={() => {
                                                            setEditBlogId(item.id);
                                                            setIsAddModalOpen(true);
                                                        }}
                                                    >
                                                        <i className="fas fa-pen me-1"></i> Chỉnh sửa
                                                    </button>
                                                    <button className="btn btn-view-blog icon-btn" onClick={() => handleToggleStatus(item)} title={item.statusId === 'S3' ? "Hiển thị" : "Ẩn"}>
                                                        <i className={item.statusId === 'S3' ? "fas fa-eye-slash" : "fas fa-eye"}></i>
                                                    </button>
                                                    <button onClick={() => handleDeleteBlog(item.id)} className="btn btn-delete-blog icon-btn">
                                                        <i className="fas fa-trash-alt"></i>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })
                        ) : (
                            <div className="col-12"><p className="text-center">Không có bài viết nào được tìm thấy.</p></div>
                        )}
                    </div>

                </div>
            </div>

            {/* Pagination */}
            {count > 1 && (
                <div className="pagination justify-content-center d-flex align-items-center">
                    <button
                        className="page-btn"
                        disabled={numberPage === 0}
                        onClick={() => handlePageChange(-1)}
                    >
                        <i className="fas fa-chevron-left"></i>
                        Quay lại
                    </button>
                    <span className="page-info">
                        Trang **{numberPage + 1}** / **{count}**
                    </span>
                    <button
                        className="page-btn"
                        disabled={numberPage >= count - 1}
                        onClick={() => handlePageChange(1)}
                    >
                        Tiếp
                        <i className="fas fa-chevron-right"></i>
                    </button>
                </div>
            )}

            {/* Lightbox và Modal giữ nguyên */}
            {isOpen && <Lightbox mainSrc={imgPreview} onCloseRequest={() => setisOpen(false)} />}
            <AddBlogModal
                isOpen={isAddModalOpen}
                toggle={() => setIsAddModalOpen(!isAddModalOpen)}
                onSave={handleSaveBlogSuccess}
                editBlogId={editBlogId}
            />
        </div >
    )
}
export default ManageBlog;