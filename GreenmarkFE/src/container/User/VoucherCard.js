import React from 'react';
import { FaGift } from 'react-icons/fa';
import moment from 'moment';
import './VoucherCard.scss';

function VoucherCard({ voucher, index = 0, onUse }) {
    const isFirst = index === 0;
    
    // Format minValue to display (convert from VND to k format)
    const minValueDisplay = voucher.minValue ? Math.round(voucher.minValue / 1000) + 'k' : '500k';
    
    // Create discount text based on type
    let discountText = '';
    if (voucher.typeVoucher === 'percent') {
        // voucher.value is already a string like "10%" from StoreVoucher
        discountText = `Giảm ${voucher.value} cho đơn trên ${minValueDisplay}`;
    } else {
        // voucher.value is already formatted from StoreVoucher
        discountText = `Giảm ${voucher.value} cho đơn trên ${minValueDisplay}`;
    }
    
    const description = `${discountText} cho khách hàng sử dụng lần đầu tại Greentech`;
    
    // Format date from timestamp or string
    let validUntil = '12/12/2025';
    if (voucher.toDate) {
        if (typeof voucher.toDate === 'number') {
            validUntil = moment.unix(voucher.toDate / 1000).format('DD/MM/YYYY');
        } else if (typeof voucher.toDate === 'string') {
            validUntil = moment(voucher.toDate).format('DD/MM/YYYY');
        }
    }

    return (
        <div className={`voucher-card ${isFirst ? 'voucher-card-active' : ''}`}>
            <div className="voucher-icon-wrapper">
                <div className="gift-box">
                    <FaGift className="gift-icon" />
                </div>
                <div className="discount-tag">
                    <span>%</span>
                </div>
            </div>
            <div className="voucher-content">
                <h3 className="voucher-title">{discountText}</h3>
                <p className="voucher-description">{description}</p>
                <p className="voucher-validity">Có hiệu lực đến {validUntil}</p>
                <button 
                    className={`voucher-button ${isFirst ? 'voucher-button-active' : 'voucher-button-inactive'}`}
                    onClick={onUse}
                >
                    Sử dụng ngay!
                </button>
            </div>
        </div>
    );
}

export default VoucherCard;

