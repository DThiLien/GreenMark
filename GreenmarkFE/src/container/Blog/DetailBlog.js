import React, { useEffect, useState } from 'react';
import CommentBlog from '../../component/Blog/CommentBlog';
import CommentFormBlog from '../../component/Blog/CommentFormBlog';
import RightBlog from '../../component/Blog/RightBlog';
import {
  getDetailBlogByIdService, getAllCategoryBlogService, createNewcommentService,
  getAllcommentByBlogIdService, getFeatureBlogS2
} from '../../services/userService'
import { Link, useParams } from "react-router-dom";
import { toast } from 'react-toastify';
import moment from 'moment';
function DetailBlog(props) {
  const [, setdataSubject] = useState([])
  const [dataComment, setdataComment] = useState([])
  const [dataBlog, setdataBlog] = useState({})
  const { id } = useParams();
  const [user, setUser] = useState({})
  const [dataFeatureBlog, setdataFeatureBlog] = useState([])
  useEffect(() => {
    try {
      window.scrollTo(0, 0);
      loadCategoryBlog()
      loadFeatureBlog()
      if (id) {
        loadDataBlog(id)
        loadComment(id)
      }
      const userData = JSON.parse(localStorage.getItem('userData'));
      if (userData) {
        setUser(userData)
      }

    } catch (error) {
      console.log(error)
    }

  }, [id])
  let loadComment = async (id) => {
    let res = await getAllcommentByBlogIdService(id)
    if (res && res.errCode === 0) {
      setdataComment(res.data)
    }
  }
  let loadFeatureBlog = async () => {
    let res = await getFeatureBlogS2(6)
    if (res && res.errCode === 0) {
      setdataFeatureBlog(res.data)
    }
  }
  let loadCategoryBlog = async () => {
    let res = await getAllCategoryBlogService('SUBJECT')
    if (res && res.errCode === 0) {
      setdataSubject(res.data)
    }
  }
  let loadDataBlog = async (id) => {
    let res = await getDetailBlogByIdService(id)
    if (res && res.errCode === 0) {
      setdataBlog(res.data)
    }
  }
  let handleAddComment = async (content) => {
    if (user && user.id) {
      let res = await createNewcommentService({
        content: content,
        blogId: id,
        userId: user.id,
      })
      if (res && res.errCode === 0) {
        toast.success('Đăng bình luận thành công')
        loadComment(id)
      } else {
        toast.error(res.errMessage)
      }
    } else {
      toast.error("Hãy đăng nhập để bình luận")
    }
  }
  return (
    <>
      <section className="blog_area single-post-area">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 posts-list">
              <div className="single-post">
                <div className="feature-img">
                  <img style={{ width: '100%', height: '514px', objectFit: 'cover', borderRadius: '10px', paddingTop: '50px' }} className="img-fluid" src={dataBlog.image} alt="" />
                </div>
                <div className="blog_details">
                  <h2 style={{ color: '#198754', fontWeight: 'bold', marginTop: '30px' }}>{dataBlog.title}</h2>
                  <ul className="blog-info-link mt-3 mb-4">
                    <li><span style={{ cursor: 'default' }}><i className="far fa-clock" /> {moment(dataBlog.createdAt).format("HH:mm A, DD/MM/YYYY")}</span></li>
                    <li><span style={{ cursor: 'default' }}><i className="ti-comments" /> {dataComment.length} Bình luận</span></li>
                  </ul>
                  <p className="excert">
                    {dataBlog.content}
                  </p>

                </div>
              </div>

              <div className="comments-area">
                <h4>{dataComment.length} Bình luận</h4>
                {dataComment && dataComment.length > 0 &&
                  dataComment.map((item, index) => {
                    if (item.user) {
                      let name = item.user.firstName + " " + item.user.lastName
                      return (
                        <CommentBlog img={item.user.image} name={name} content={item.content} key={index}
                          date={moment(item.createdAt).fromNow()}
                        />
                      )
                    }
                    return null;
                  })
                }
              </div>
              <CommentFormBlog handleAddComment={handleAddComment} />
            </div>

            <RightBlog
              dataFeatureBlog={dataFeatureBlog}
              isPage={false}

              title="Tin tức nổi bật"
            />
          </div>
        </div>
      </section>
    </>


  );
}

export default DetailBlog;