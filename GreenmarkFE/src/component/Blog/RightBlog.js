import React, { useEffect, useState } from 'react';
import FormSearch from '../Search/FormSearch';
import ItemCategory from './ItemCategory';
import SpecialItemBlog from './SpecialItemBlog'
function RightBlog(props) {
    const [dataCategory, setdataCategory] = useState([])
    const [activeLinkId, setactiveLinkId] = useState('')
    const [dataFeatureBlog, setdataFeatureBlog] = useState([])
    useEffect(() => {
        if (props.data) {
            setdataCategory(props.data)
        }
        if (props.dataFeatureBlog) {
            setdataFeatureBlog(props.dataFeatureBlog)
        }
    }, [props.data, props.dataFeatureBlog])


    return (
        <div className="col-lg-4">
            <div className="blog_right_sidebar" style={{ marginTop: '50px' }}>
                <aside className="single_sidebar_widget popular_post_widget">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h3 className="widget_title mb-0" style={{ color: '#198754' }}>{props.title ? props.title : "Bài viết nổi bật"}</h3>
                        <a href="/blog" style={{ fontSize: '14px', color: '#666' }}>Xem tất cả</a>
                    </div>
                    {dataFeatureBlog && dataFeatureBlog.length > 0 &&
                        dataFeatureBlog.map((item, index) => {
                            return (
                                <SpecialItemBlog key={index} data={item} />
                            )
                        })
                    }


                </aside>


            </div>
        </div>
    );
}

export default RightBlog;