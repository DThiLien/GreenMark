import * as XLSX from 'xlsx/xlsx.mjs'
import { PREFIX_CURRENCY } from '../utils/constant'
class CommonUtils {
    static getBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error)
        })
    }
    
    // Nén và resize ảnh trước khi upload
    static async compressImage(file, maxWidth = 800, maxHeight = 800, quality = 0.7, maxSizeMB = 1) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;
                    
                    // Tính toán kích thước mới giữ nguyên tỷ lệ
                    if (width > height) {
                        if (width > maxWidth) {
                            height = (height * maxWidth) / width;
                            width = maxWidth;
                        }
                    } else {
                        if (height > maxHeight) {
                            width = (width * maxHeight) / height;
                            height = maxHeight;
                        }
                    }
                    
                    canvas.width = width;
                    canvas.height = height;
                    
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    
                    // Chuyển đổi sang base64 với chất lượng nén
                    canvas.toBlob((blob) => {
                        if (blob) {
                            // Kiểm tra kích thước sau khi nén
                            const fileSizeMB = blob.size / (1024 * 1024);
                            if (fileSizeMB > maxSizeMB) {
                                // Nếu vẫn còn quá lớn, giảm quality và nén lại
                                if (quality > 0.3) {
                                    CommonUtils.compressImage(file, maxWidth, maxHeight, quality - 0.1, maxSizeMB)
                                        .then(resolve)
                                        .catch(reject);
                                    return;
                                }
                            }
                            
                            // Chuyển blob thành File object
                            const compressedFile = new File([blob], file.name, {
                                type: file.type,
                                lastModified: Date.now()
                            });
                            
                            resolve(compressedFile);
                        } else {
                            reject(new Error('Không thể nén ảnh'));
                        }
                    }, file.type, quality);
                };
                img.onerror = (error) => reject(error);
            };
            reader.onerror = (error) => reject(error);
        });
    }
    static exportExcel(data, nameSheet, nameFile) {
        return new Promise((resolve, reject) => {
            var wb = XLSX.utils.book_new()
            var ws = XLSX.utils.json_to_sheet(data)
            XLSX.utils.book_append_sheet(wb, ws, nameSheet)
            XLSX.writeFile(wb, `${nameFile}.xlsx`)
            resolve('oke')
        })
    }
    static formatter = {
        format: (value) => {
            if (value === null || value === undefined || isNaN(value)) {
                return '0 đ'
            }
            // Format số với dấu chấm phân cách hàng nghìn
            const formattedNumber = new Intl.NumberFormat('vi-VN', {
                minimumFractionDigits: PREFIX_CURRENCY.minimumFractionDigits,
                maximumFractionDigits: 0
            }).format(value)
            // Thêm " đ" vào cuối
            return `${formattedNumber} đ`
        }
    }

}

export default CommonUtils;