import React from 'react';
import { useEffect, useState } from 'react';
import { getAllCodeService } from '../../services/userService';

const useFetchAllcode = (type) => {
    const [data, setdata] = useState([])
    useEffect(() => {
        try {
            let fetchData = async () => {
                try {
                    let arrData = await getAllCodeService(type)
                    if (arrData && arrData.errCode === 0) {
                        setdata(arrData.data)
                    } else {
                        console.error('Error fetching allcode:', arrData?.errMessage || 'Unknown error', 'Type:', type)
                        // Set empty array on error to prevent crashes
                        setdata([])
                    }
                } catch (error) {
                    // Check if it's a network error (backend not running)
                    if (error?.message?.includes('Network Error') || error?.code === 'ERR_NETWORK' || error?.message?.includes('CONNECTION_REFUSED')) {
                        console.error('⚠️ Backend server không chạy! Vui lòng khởi động backend server:')
                        console.error('   1. Mở terminal trong thư mục GreenmarkBE')
                        console.error('   2. Chạy lệnh: npm start')
                        console.error('   3. Đảm bảo server chạy trên port 8003')
                    } else {
                        console.error('Error fetching allcode:', error?.message || error, 'Type:', type)
                    }
                    // Set empty array on error to prevent crashes
                    setdata([])
                }
            }
            fetchData();
        } catch (error) {
            console.error('Error in useFetchAllcode:', error, 'Type:', type)
            setdata([])
        }

    }, [type])
    return { data }
}
export {
    useFetchAllcode
}