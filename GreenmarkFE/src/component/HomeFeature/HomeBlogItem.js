import React from 'react';
import { Link } from 'react-router-dom';

function HomeBlogItem(props) {
    return (
        <div className="col-lg-4 col-md-6">
            <div className="single-blog">
                <div className="thumb">
                    <img style={{width:'350px', height:'243px', objectFit:'cover', cursor:'pointer'}} className="img-fluid" src={props.data.image} alt="" />
                </div>
                <div className="short_details">
                    <div className="meta-top d-flex">
                        <span>{props.data.userData ? (props.data.userData.firstName +" "+props.data.userData.lastName) : "Admin"}</span>
                        <span><i className="ti-comments-smiley" />{props.data.commentData ? props.data.commentData.length : 0} Bình luận</span>
                    </div>
                    <Link className="d-block" to={`/blog-detail/${props.data.id}`}>
                        <h4>{props.data.title}</h4>
                    </Link>
                    <div className="text-wrap">
                        <p>
                            {props.data.description}
                        </p>
                    </div>
                    <Link to={`/blog-detail/${props.data.id}`} className="blog_btn">Xem thêm<span className="ml-2 ti-arrow-right" /></Link>
                </div>
            </div>
        </div>
    );
}

export default HomeBlogItem;