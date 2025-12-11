import React, { useEffect, useState } from 'react';
import ItemBlog from '../../component/Blog/ItemBlog';
import { PAGINATION } from '../../utils/constant'
import { getAllBlog } from '../../services/userService'
import { getAllCategoryBlogService, getFeatureBlog } from '../../services/userService'
import HomeBanner from '../../component/HomeFeature/HomeBanner';
import MainFeature from '../../component/HomeFeature/MainFeature';
import './BlogPage.scss'; // Import SCSS
function BlogPage(props) {
  const [dataBlog, setdataBlog] = useState([])
  const [, setdataFeatureBlog] = useState([])
  const [, setdataSubject] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [subjectId] = useState('')
  const [keyword] = useState('')
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  useEffect(() => {
    try {
      window.scrollTo(0, 0);
      loadCategoryBlog()
      fetchData('', keyword)
      loadFeatureBlog()
    } catch (error) {
      console.log(error)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])



  let fetchData = async (code, keyword, reset = true, currentOffsetValue = null) => {
    let offsetToUse;
    if (reset) {
      offsetToUse = 0;
    } else {
      offsetToUse = currentOffsetValue !== null ? currentOffsetValue : dataBlog.length;
    }

    let arrData = await getAllBlog({
      subjectId: code,
      limit: PAGINATION.pagerow,
      offset: offsetToUse,
      keyword: keyword,
      statusId: 'ACTIVE' // Filter active blogs only
    })
    if (arrData && arrData.errCode === 0) {
      if (reset) {
        setdataBlog(arrData.data)
      } else {
        setdataBlog(prev => [...prev, ...arrData.data])
      }
      setTotalCount(arrData.count)
    }
  }
  let loadFeatureBlog = async () => {
    let res = await getFeatureBlog(6)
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
  let handleLoadMore = async () => {
    if (isLoadingMore || dataBlog.length >= totalCount) return;

    setIsLoadingMore(true);
    try {
      await fetchData(subjectId, keyword, false, dataBlog.length);
    } catch (error) {
      console.error('Error loading more blogs:', error);
    } finally {
      setIsLoadingMore(false);
    }
  }

  return (
    <>
      <HomeBanner image={'/resources/img/banner/Slide1.jpg'} />
      <MainFeature />
      <section className="blog_area">
        <div className="container">
          <div className="row">
            <div className="col-12 mb-5 mb-lg-0">
              <div className="blog-list-row row">
                {dataBlog && dataBlog.length > 0 &&
                  dataBlog.map((item, index) => {
                    return (
                      <div className="col-lg-4 col-md-6 col-sm-12 mb-4" key={index}>
                        <ItemBlog data={item}></ItemBlog>
                      </div>
                    )
                  })
                }
              </div>

              {totalCount > dataBlog.length && (
                <div className="load-more-container" style={{ textAlign: 'center', marginTop: '30px', marginBottom: '30px' }}>
                  <button
                    className="btn-load-more"
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                  >
                    {isLoadingMore ? 'Đang tải...' : 'Xem thêm'}
                  </button>
                </div>
              )}


            </div>
          </div>
        </div>
      </section>

    </>


  );
}

export default BlogPage;