import { useEffect, useState } from 'react';
import { getAllCodeService } from '../../services/userService';

const useFetchAllcode = (type) => {
    const [data, setdata] = useState([])
    useEffect(() => {
        try {
            let fetchData = async () => {
                let arrData = await getAllCodeService(type)
                if (arrData && arrData.errCode === 0) {
                    setdata(arrData.data)
                } else {
                    console.error('Error fetching allcode:', arrData?.errMessage || 'Unknown error')
                }
            }
            fetchData();
        } catch (error) {
            console.log('Error in useFetchAllcode:', error)
        }

    }, [type])
    return { data }
}
export {
    useFetchAllcode
}