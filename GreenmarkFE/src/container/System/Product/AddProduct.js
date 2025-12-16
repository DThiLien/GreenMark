import React from 'react';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useFetchAllcode } from '../../customize/fetch';
import CommonUtils from '../../../utils/CommonUtils';
import './AddProduct.scss';
import Lightbox from 'react-image-lightbox';
import 'react-image-lightbox/style.css';
import { CreateNewProduct, getAllCategoryService } from '../../../services/userService';
import MarkdownIt from 'markdown-it';
import MdEditor from 'react-markdown-editor-lite';
import 'react-markdown-editor-lite/lib/index.css';
const AddProduct = (props) => {

    const mdParser = new MarkdownIt();
    const { data: dataCategory } = useFetchAllcode('CATEGORY')
    const { data: dataSize } = useFetchAllcode('SIZE')
    const [categories, setCategories] = useState([]);
    const [classifications, setClassifications] = useState([]);
    const [inputValues, setInputValues] = useState({
        categoryId: '', name: '', shortdescription: '', description: '',
        madeby: '', material: '', width: '', height: '', sizeId: '',  originalPrice: '', discountPrice: '',
        image: '', imageReview: '', isOpen: false, nameDetail: '', contentHTML: '', contentMarkdown: '', weight: '',
        brand: '', origin: '', classificationId: ''
    });

    useEffect(() => {
        const loadCategories = async () => {
            try {
                let res = await getAllCategoryService();
                if (res && res.errCode === 0) {
                    setCategories(res.data || []);
                }
            } catch (error) {
                console.error('Error loading categories:', error);
            }
        };
        loadCategories();
    }, []);

    useEffect(() => {
        // Load classifications when category changes
        if (inputValues.categoryId && categories.length > 0) {
            const selectedCategory = categories.find(c => c.id === parseInt(inputValues.categoryId) || c.code === inputValues.categoryId);
            if (selectedCategory && selectedCategory.classifications) {
                setClassifications(selectedCategory.classifications || []);
            } else {
                setClassifications([]);
            }
            // Reset classificationId when category changes
            setInputValues({ ...inputValues, classificationId: '' });
        } else {
            setClassifications([]);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [inputValues.categoryId, categories]);

    if (dataCategory && dataCategory.length > 0 && inputValues.categoryId === '' && dataSize && dataSize.length > 0 && inputValues.sizeId === '') {
        setInputValues({ ...inputValues, categoryId: dataCategory[0].code, sizeId: dataSize[0].code })
    }
    const handleOnChange = event => {
        const { name, value } = event.target;
        setInputValues({ ...inputValues, [name]: value });

    };

    let handleOnChangeImage = async (event) => {
        let data = event.target.files;
        let file = data[0];
        if(file.size > 31312281){
            toast.error("Dung lượng file bé hơn 30mb")
        }
        else{
        
            let base64 = await CommonUtils.getBase64(file);
            let objectUrl = URL.createObjectURL(file)
            setInputValues({ ...inputValues, image: base64, imageReview: objectUrl })

        }
    }
    let openPreviewImage = () => {
        if (!inputValues.imageReview) return;

        setInputValues({ ...inputValues, isOpen: true })
    }
    let handleSaveProduct = async () => {
        console.log(inputValues.sizeId)
        let res = await CreateNewProduct({
            name: inputValues.name,
            description: inputValues.description,
            categoryId: inputValues.categoryId,
            madeby: inputValues.madeby,
            material: inputValues.material,
            width: inputValues.width,
            height: inputValues.height,
            sizeId: inputValues.sizeId,
            originalPrice: inputValues.originalPrice,
            discountPrice: inputValues.discountPrice,
            image: inputValues.image,
            nameDetail: inputValues.nameDetail,
            contentMarkdown: inputValues.contentMarkdown,
            contentHTML: inputValues.contentHTML,
            weight: inputValues.weight,
            brand: inputValues.brand,
            origin: inputValues.origin
        })
        if (res && res.errCode === 0) {
            toast.success("Tạo mới sản phẩm thành công!")
            setInputValues({
                ...inputValues,
                name: '',
                shortdescription: '',
                categoryId: '',
                madeby: '',
                material: '',
                height: '',
                width: '',
                sizeId: '',
                originalPrice: '',
                discountPrice: '',
                image: '',
                imageReview: '',
                nameDetail: '',
                contentHTML: '',
                contenMarkdown: '',
                weight: '',
                brand: '',
                origin: '',
                classificationId: ''
            })
        } else {
            toast.error(res.errMessage)
        }
    }
    let handleEditorChange = ({ html, text }) => {
        setInputValues({
            ...inputValues,
            contentMarkdown: text,
            contentHTML: html
        })
    }
    return (
        <div className="container-fluid px-4">
            <h1 className="mt-4">Quản lý sản phẩm</h1>


            <div className="card mb-4">
                <div className="card-header">
                    <i className="fas fa-table me-1" />
                    Thêm mới sản phẩm
                </div>
                <div className="card-body">
                    <form>
                        <div className="form-row">
                            <div className="form-group col-md-4">
                                <label htmlFor="inputEmail4">Tên sản phẩm</label>
                                <input type="text" value={inputValues.name} name="name" onChange={(event) => handleOnChange(event)} className="form-control" id="inputEmail4" />
                            </div>
                            <div className="form-group col-md-4">
                                <label htmlFor="inputPassword4">Thương hiệu</label>
                                <input type="text" value={inputValues.brand} name="brand" onChange={(event) => handleOnChange(event)} className="form-control" id="inputPassword4" placeholder="Nhập thương hiệu" />
                            </div>
                            <div className="form-group col-md-4">
                                <label htmlFor="inputPassword4">Xuất xứ</label>
                                <input type="text" value={inputValues.origin} name="origin" onChange={(event) => handleOnChange(event)} className="form-control" id="inputPassword4" placeholder="Nhập xuất xứ" />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group col-md-4">
                                <label htmlFor="inputPassword4">Chất liệu</label>
                                <input type="text" value={inputValues.material} name="material" onChange={(event) => handleOnChange(event)} className="form-control" id="inputPassword4" />
                            </div>
                            <div className="form-group col-md-4">
                                <label htmlFor="inputPassword4">Được làm bởi</label>
                                <input type="text" value={inputValues.madeby} name="madeby" onChange={(event) => handleOnChange(event)} className="form-control" id="inputPassword4" />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group col-md-6">
                                <label htmlFor="inputEmail4">Danh mục sản phẩm</label>
                                <select value={inputValues.categoryId} name="categoryId" onChange={(event) => handleOnChange(event)} id="inputState" className="form-control">
                                    <option value="">Vui lòng chọn</option>
                                    {categories && categories.length > 0 &&
                                        categories.map((item, index) => {
                                            return (
                                                <option key={index} value={item.id}>{item.name}</option>
                                            )
                                        })
                                    }
                                </select>
                            </div>
                            <div className="form-group col-md-6">
                                <label htmlFor="inputClassification">Phân loại</label>
                                <select 
                                    value={inputValues.classificationId} 
                                    name="classificationId" 
                                    onChange={(event) => handleOnChange(event)} 
                                    id="inputClassification" 
                                    className="form-control"
                                    disabled={!inputValues.categoryId || classifications.length === 0}
                                >
                                    <option value="">Vui lòng chọn</option>
                                    {classifications && classifications.length > 0 &&
                                        classifications.map((item, index) => {
                                            return (
                                                <option key={index} value={item.id}>{item.name}</option>
                                            )
                                        })
                                    }
                                </select>
                                {!inputValues.categoryId && (
                                    <small className="form-text text-muted">Vui lòng chọn danh mục trước</small>
                                )}
                                {inputValues.categoryId && classifications.length === 0 && (
                                    <small className="form-text text-muted">Danh mục này chưa có phân loại</small>
                                )}
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="inputAddress">Mô tả sản phẩm</label>
                            <MdEditor
                                style={{ height: '400px' }}
                                renderHTML={text => mdParser.render(text)}
                                onChange={handleEditorChange}
                                value={inputValues.contentMarkdown}
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group col-md-4">
                                <label htmlFor="inputEmail4">Tên loại sản phẩm</label>
                                <input type="text" value={inputValues.nameDetail} name="nameDetail" onChange={(event) => handleOnChange(event)} className="form-control" id="inputEmail4" />
                            </div>
                            <div className="form-group col-md-4">
                                <label htmlFor="inputEmail4">Chiều rộng</label>
                                <input type="text" value={inputValues.width} name="width" onChange={(event) => handleOnChange(event)} className="form-control" id="inputEmail4" />
                            </div>
                            <div className="form-group col-md-4">
                                <label htmlFor="inputPassword4">chiều dài</label>
                                <input type="text" value={inputValues.height} name="height" onChange={(event) => handleOnChange(event)} className="form-control" id="inputPassword4" />
                            </div>
                            <div className="form-group col-md-4">
                                <label htmlFor="inputEmail4">Giá gốc</label>
                                <input type="number" value={inputValues.originalPrice} name="originalPrice" onChange={(event) => handleOnChange(event)} className="form-control" id="inputEmail4" />
                            </div>
                            <div className="form-group col-md-4">
                                <label htmlFor="inputPassword4">Giá khuyến mãi</label>
                                <input type="number" value={inputValues.discountPrice} name="discountPrice" onChange={(event) => handleOnChange(event)} className="form-control" id="inputPassword4" />
                            </div>
                            <div className="form-group col-md-4">
                                <label htmlFor="inputEmail4">Khối lượng</label>
                                <input type="text" value={inputValues.weight} name="weight" onChange={(event) => handleOnChange(event)} className="form-control" id="inputEmail4" />
                            </div>
                           
                           
                        </div>
                        <div className="form-group">
                            <label htmlFor="inputAddress">Mã sản phẩm</label>
                            <textarea rows="4" value={inputValues.description} name="description" onChange={(event) => handleOnChange(event)} className="form-control"></textarea>
                        </div>
                        <div className="form-row">
                            
                        <div className="form-group col-md-4">
                                <label htmlFor="inputEmail4">Kích thước</label>
                                <select value={inputValues.sizeId} name="sizeId" onChange={(event) => handleOnChange(event)} id="inputState" className="form-control">
                                    {dataSize && dataSize.length > 0 &&
                                        dataSize.map((item, index) => {
                                            return (
                                                <option key={index} value={item.code}>{item.value}</option>
                                            )
                                        })
                                    }
                                </select>
                            </div>
                            <div className="form-group col-md-4">
                                <label htmlFor="inputPassword4">Chọn hình ảnh</label>
                                <input type="file" id="previewImg" accept=".jpg,.png"
                                    hidden onChange={(event) => handleOnChangeImage(event)}
                                />
                                <br></br>
                                <label style={{ backgroundColor: '#eee', borderRadius: '5px', padding: '6px', cursor: 'pointer' }} className="label-upload" htmlFor="previewImg"

                                >Tải ảnh <i className="fas fa-upload"></i></label>
                                <div style={{ backgroundImage: `url(${inputValues.imageReview})` }} onClick={() => openPreviewImage()} className="box-image"></div>
                            </div>
                        </div>

                        <button onClick={() => handleSaveProduct()} type="button" className="btn btn-primary">Lưu thông tin</button>
                    </form>
                </div>
            </div>
            {inputValues.isOpen === true &&
                <Lightbox mainSrc={inputValues.imageReview}
                    onCloseRequest={() => setInputValues({ ...inputValues, isOpen: false })}
                />
            }
        </div>
    )
}
export default AddProduct;