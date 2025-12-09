import React, { useEffect, useState } from 'react';
import ItemBlog from '../../component/Blog/ItemBlog';
import RightBlog from '../../component/Blog/RightBlog';
import { PAGINATION } from '../../utils/constant'
import { getAllBlog } from '../../services/userService'
import {getAllCategoryBlogService,getFeatureBlog} from '../../services/userService'
import { Link } from 'react-router-dom';
function BlogPage(props) {
  const [dataBlog, setdataBlog] = useState([])
  const [dataFeatureBlog, setdataFeatureBlog] = useState([])
  const [dataSubject, setdataSubject] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [subjectId,setsubjectId] = useState('')
  const [keyword, setkeyword] = useState('')
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  useEffect(() => {
    try {
      window.scrollTo(0, 0);
      loadCategoryBlog()
        fetchData('',keyword)
        loadFeatureBlog()
    } catch (error) {
        console.log(error)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
}, [])



let fetchData = async (code,keyword, reset = true, currentOffsetValue = null) => {
  let offsetToUse;
  if (reset) {
      offsetToUse = 0;
  } else {
      offsetToUse = currentOffsetValue !== null ? currentOffsetValue : dataBlog.length;
  }
  
  let arrData = await getAllBlog({
      subjectId:code,
      limit: PAGINATION.pagerow,
      offset: offsetToUse,
      keyword:keyword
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
let loadFeatureBlog = async() =>{
  let res = await getFeatureBlog(6)
  if(res && res.errCode === 0){
    setdataFeatureBlog(res.data)
  }
}
let loadCategoryBlog = async() =>{
  let res = await getAllCategoryBlogService('SUBJECT')
  if(res && res.errCode === 0){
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
let handleClickCategory = (code) =>{
  setsubjectId(code)
  fetchData(code,'', true)

}
let handleSearchBlog = (text) =>{
  fetchData('',text, true)
  setkeyword(text)
}
let handleOnchangeSearch = (keyword) =>{
  if(keyword === ''){
    fetchData('',keyword, true)
      setkeyword(keyword)
   }
  
}
    return (
        <>
        <section class="banner_area">
          <div class="banner_inner d-flex align-items-center">
            <div class="container">
              <div class="banner_content d-md-flex justify-content-between align-items-center">
                <div class="mb-3 mb-md-0">
                  <h2>Tin tức</h2>
                  <p>Hãy theo dõi những bài viết để nhận được thông tin mới nhất</p>
                </div>
                <div class="page_link">
                <Link to={"/"}>Trang chủ</Link>
                <Link to={"/blog"}>Tin tức</Link>
                </div>
              </div>
            </div>
          </div>
        </section>
    <section className="blog_area section_gap">
            <div className="container">
                <div className="row">
                    <div className="col-lg-8 mb-5 mb-lg-0">
                        <div className="blog_left_sidebar">
                           {dataBlog && dataBlog.length > 0 && 
                           dataBlog.map((item,index) =>{
                            return(
                              <ItemBlog key={index} data={item}></ItemBlog>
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
                                     style={{
                                         padding: '12px 32px',
                                         border: 'none',
                                         borderRadius: '8px',
                                         fontSize: '16px',
                                         fontWeight: '600',
                                         cursor: isLoadingMore ? 'not-allowed' : 'pointer',
                                         transition: 'all 0.3s ease',
                                         backgroundColor: isLoadingMore ? '#ccc' : '#166534',
                                         color: '#fff',
                                         opacity: isLoadingMore ? 0.7 : 1
                                     }}
                                     onMouseEnter={(e) => {
                                         if (!isLoadingMore) {
                                             e.target.style.transform = 'translateY(-2px)';
                                             e.target.style.boxShadow = '0 4px 8px rgba(22, 101, 52, 0.3)';
                                         }
                                     }}
                                     onMouseLeave={(e) => {
                                         e.target.style.transform = 'translateY(0)';
                                         e.target.style.boxShadow = 'none';
                                     }}
                                 >
                                     {isLoadingMore ? 'Đang tải...' : 'Xem thêm'}
                                 </button>
                             </div>
                         )}
                      
                       
                    </div>
                    <RightBlog handleOnchangeSearch={handleOnchangeSearch} handleSearchBlog={handleSearchBlog} dataFeatureBlog={dataFeatureBlog} isPage={true} handleClickCategory={handleClickCategory} data={dataSubject} />
                </div>
            </div>
        </section>
        
        </>
      

    );
}

export default BlogPage;