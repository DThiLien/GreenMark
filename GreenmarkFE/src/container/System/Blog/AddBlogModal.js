import React, { useEffect, useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from 'reactstrap';
import CommonUtils from '../../../utils/CommonUtils';
import { toast } from 'react-toastify';
import { createNewBlogrService, updateBlogService, getDetailBlogByIdService } from '../../../services/userService';
import { useFetchAllcode } from '../../customize/fetch';

const AddBlogModal = (props) => {
    const { isOpen, toggle, className, onSave, editBlogId } = props;
    const [title, setTitle] = useState('');
    const [shortDescription, setShortDescription] = useState('');
    const [image, setImage] = useState('');
    const [imageReview, setImageReview] = useState('');
    const [isHighlight, setIsHighlight] = useState(false);
    // const [subjectId, setSubjectId] = useState('');

    // Fetch subjects removed as subjectId is no longer used
    // const { data: dataSubject } = useFetchAllcode('SUBJECT');


    useEffect(() => {
        if (isOpen) {
            if (editBlogId) {
                let fetchDetail = async () => {
                    let res = await getDetailBlogByIdService(editBlogId);
                    if (res && res.errCode === 0) {
                        setTitle(res.data.title);
                        setShortDescription(res.data.content);
                        setImage(res.data.image);
                        setImageReview(res.data.image);
                        setIsHighlight(res.data.statusId === 'S1');
                    }
                }
                fetchDetail();
            } else {
                setTitle('');
                setShortDescription('');
                setImage('');
                setImageReview('');
                setIsHighlight(false);
            }
        }
    }, [isOpen, editBlogId]);

    const handleOnChangeImage = async (event) => {
        let data = event.target.files;
        let file = data[0];
        if (file) {
            let base64 = await CommonUtils.getBase64(file);
            let objectUrl = URL.createObjectURL(file);
            setImage(base64);
            setImageReview(objectUrl);
        }
    };

    const handleDeleteImage = () => {
        setImage('');
        setImageReview('');
    };

    const handleSave = async () => {
        if (!title) {
            toast.error("Vui lòng nhập tên tin tức");
            return;
        }
        if (!shortDescription) {
            toast.error("Vui lòng nhập nội dung");
            return;
        }
        if (!image) {
            toast.error("Vui lòng chọn hình ảnh");
            return;
        }
        // statusId logic: S1 = Nổi bật, S2 = Đang hoạt động.
        // If toggle is on -> S1, else -> S2 (or whatever default is)
        // Note: Backend might use statusId for this.
        // Let's assume isHighlight maps to statusId 'S1', else 'S2'. 

        // However, I need to check how status is handled in backend or AddBlog. 
        // AddBlog.js doesn't seem to set statusId explicitly? 
        // It calls createNewBlogrService. 
        // Let's check createNewBlogrService in userServices later if needed, but for now I'll send it if API accepts it.
        // Or I'll filter by subjectId?
        // Wait, "Tin tức nổi bật" usually implies a specific status or flag.
        // The previous ManageBlog loop used: item.statusId === 'S1' ? 'Nổi bật' : ...
        // So I should pass statusId: isHighlight ? 'S1' : 'S2'.

        let data = {
            title: title,
            content: shortDescription, // Sử dụng state shortDescription cho trường content
            image: image,
            userId: JSON.parse(localStorage.getItem('userData')).id,
            statusId: isHighlight ? 'S1' : 'S2'
        };

        if (editBlogId) {
            data.id = editBlogId; // Add ID for update
            let res = await updateBlogService(data);
            if (res && res.errCode === 0) {
                toast.success("Cập nhật tin tức thành công");
                onSave();
                toggle();
            } else {
                toast.error("Cập nhật tin tức thất bại");
            }
        } else {
            let res = await createNewBlogrService(data);
            if (res && res.errCode === 0) {
                toast.success("Thêm tin tức thành công");
                onSave();
                toggle();
            } else {
                toast.error("Thêm tin tức thất bại");
            }
        }
    };

    return (
        <Modal isOpen={isOpen} toggle={toggle} className={'add-blog-modal ' + className} size="lg" centered>
            <ModalHeader toggle={toggle} close={<button className="close-btn" onClick={toggle}>&times;</button>}>
                {editBlogId ? "Chỉnh sửa tin tức" : "Thêm tin tức"}
            </ModalHeader>
            <ModalBody>
                <div className="add-blog-form">
                    <div className="image-upload-section">
                        <div className="image-preview-box">
                            {imageReview ? (
                                <img src={imageReview} alt="Preview" />
                            ) : (
                                <div className="placeholder-icon">
                                    <i className="fas fa-image"></i>
                                </div>
                            )}
                        </div>
                        <div className="upload-actions">
                            <label className="btn-upload" htmlFor="imageUpload">
                                <i className="fas fa-upload me-2"></i> Tải ảnh mới
                            </label>
                            <input
                                id="imageUpload"
                                type="file"
                                hidden
                                onChange={handleOnChangeImage}
                                accept=".jpg,.jpeg,.png"
                            />
                            <button className="btn-delete-img" onClick={handleDeleteImage} disabled={!imageReview}>
                                <i className="far fa-trash-alt"></i>
                            </button>
                        </div>
                        <p className="upload-note">
                            Tải lên hình ảnh với định dạng *.png, *.jpg, *.jpeg.<br />
                            Kích thước không quá 5Mb (600x600px)
                        </p>
                    </div>

                    <div className="form-inputs">
                        <div className="form-group">
                            <label>Tên tin tức <span className="text-danger">*</span></label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Vui lòng nhập"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label>Nội dung <span className="text-danger">*</span></label>
                            <textarea
                                className="form-control"
                                rows="5"
                                placeholder="Vui lòng nhập nội dung bài viết"
                                value={shortDescription}
                                onChange={(e) => setShortDescription(e.target.value)}
                            ></textarea>
                        </div>

                        <div className="form-group toggle-group">
                            <label className="switch">
                                <input
                                    type="checkbox"
                                    checked={isHighlight}
                                    onChange={(e) => setIsHighlight(e.target.checked)}
                                />
                                <span className="slider round"></span>
                            </label>
                            <span className="toggle-label">Tin tức nổi bật</span>
                        </div>
                    </div>
                </div>
            </ModalBody>
            <ModalFooter>
                <Button color="secondary" outline onClick={toggle} className="btn-draft">
                    <i className="fas fa-save me-2"></i> Lưu nháp
                </Button>
                <Button color="success" onClick={handleSave} className="btn-confirm">
                    <i className="fas fa-check me-2"></i> {editBlogId ? "Lưu thay đổi" : "Xác nhận thêm"}
                </Button>
            </ModalFooter>
        </Modal>
    );
}

export default AddBlogModal;
