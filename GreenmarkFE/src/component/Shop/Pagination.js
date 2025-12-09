import React from 'react';

function Pagination(props) {
    var item = [];
    for (var i = 0; i < props.amountPage; i++) {
        item.push(<li className="page-item" key= {i+1}><button type="button" className="page-link" style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}>{i+1}</button></li>);
    }
    return (
        <nav aria-label="Page navigation example" style={{ marginTop: '50px', }}>
            <ul className="pagination justify-content-center" style={{ marginLeft: '70%', }}>
                <li className="page-item">
                    <button type="button" className="page-link" aria-label="Previous" style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}>
                        <span aria-hidden="true">&laquo;</span>
                    </button>
                </li>
                {item}
                <li className="page-item">
                    <button type="button" className="page-link" aria-label="Next" style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}>
                        <span aria-hidden="true">&raquo;</span>
                    </button>
                </li>
            </ul>
        </nav>
    );
   
}

export default Pagination;