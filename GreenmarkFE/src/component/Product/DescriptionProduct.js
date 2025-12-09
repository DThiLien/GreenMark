import React from 'react';

function DescriptionProduct(props) {
    return (
        <div>
            <h4 style={{ marginBottom: '16px', color: '#2b7a0b', fontWeight: '600' }}>Đặc điểm:</h4>
            <div 
                style={{ 
                    lineHeight: '1.8', 
                    color: '#333',
                    fontSize: '15px'
                }}
                dangerouslySetInnerHTML={{ __html: props.data || '<p>Chưa có mô tả sản phẩm.</p>' }}
            />
        </div>
    );
}

export default DescriptionProduct;