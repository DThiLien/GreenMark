import React, { useEffect, useState } from 'react';
import { getAllCodeService } from '../../services/userService';
import './GenderDropdown.scss';

const GenderDropdown = ({ value, onChange, name = 'genderId', className = 'form-control', id, disabled = false, placeholder = 'Chọn giới tính', ...otherProps }) => {
    const [dataGender, setDataGender] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchGenderData = async () => {
            try {
                setLoading(true);
                const response = await getAllCodeService('GENDER');
                
                // Axios interceptor automatically unwraps response.data
                // So response is already { errCode: 0, data: [...] }
                if (response && response.errCode === 0) {
                    if (Array.isArray(response.data)) {
                        setDataGender(response.data);
                    } else if (Array.isArray(response)) {
                        // In case response is directly an array
                        setDataGender(response);
                    } else {
                        setDataGender([]);
                    }
                } else {
                    // If errCode is not 0, try to use fallback data
                    // Fallback: Common gender options
                    setDataGender([
                        { id: 1, code: 'M', value: 'Nam' },
                        { id: 2, code: 'FE', value: 'Nữ' },
                        { id: 3, code: 'O', value: 'Khác' }
                    ]);
                }
            } catch (error) {
                // On error, use fallback data so dropdown still works
                setDataGender([
                    { id: 1, code: 'M', value: 'Nam' },
                    { id: 2, code: 'FE', value: 'Nữ' },
                    { id: 3, code: 'O', value: 'Khác' }
                ]);
            } finally {
                setLoading(false);
            }
        };

        fetchGenderData();
    }, []);

    const handleChange = (event) => {
        if (onChange) {
            onChange(event);
        }
    };

    // Ensure value is never null or undefined
    const selectValue = value === null || value === undefined ? '' : String(value);
    
    // Always show placeholder option first if no value is selected
    const showPlaceholder = !selectValue && placeholder;
    
    return (
        <select
            value={selectValue}
            name={name}
            onChange={handleChange}
            id={id}
            className={className}
            disabled={disabled}
            {...otherProps}
        >
            {loading ? (
                <option value="">Đang tải...</option>
            ) : (
                <>
                    {showPlaceholder && (
                        <option value="" disabled>{placeholder}</option>
                    )}
                    {dataGender && dataGender.length > 0 ? (
                        dataGender.map((item, index) => {
                            const itemCode = item.code || '';
                            const itemValue = item.value || item.name || 'N/A';
                            return (
                                <option key={item.id || index} value={itemCode}>
                                    {itemValue}
                                </option>
                            );
                        })
                    ) : (
                        <option value="" disabled>Không có dữ liệu</option>
                    )}
                </>
            )}
        </select>
    );
};

export default GenderDropdown;

