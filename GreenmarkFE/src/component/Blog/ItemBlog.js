import moment from 'moment';
import { Link } from 'react-router-dom';

function ItemBlog(props) {
    return (
        <div className="custom-blog-card">
            <Link to={`/blog-detail/${props.data.id}`} className="blog-img-wrapper">
                <img src={props.data.image} alt={props.data.title} />
            </Link>

            <div className="blog-body">
                <div className="blog-date">
                    <i className="far fa-clock"></i>
                    {moment(props.data.createdAt).format("HH:mm A, DD/MM/YYYY")}
                </div>

                <Link to={`/blog-detail/${props.data.id}`} className="blog-title">
                    {props.data.title}
                </Link>

                <p className="blog-desc">
                    {props.data.content ? props.data.content : ''}
                </p>

                <Link to={`/blog-detail/${props.data.id}`} className="btn-read-more main_btn">
                    Xem thêm
                </Link>
            </div>
        </div>
    );
}

export default ItemBlog;