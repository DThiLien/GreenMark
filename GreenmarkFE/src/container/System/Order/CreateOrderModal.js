import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { getAllUsers, getDetailUserById, createNewAddressUserrService } from '../../../services/userService';
import './CreateOrderModal.scss';

const CreateOrderModal = ({ isOpen, onClose, onContinue }) => {
    const [accountType, setAccountType] = useState('existing'); // 'existing' or 'new'
    const [customerId, setCustomerId] = useState('');
    const [customerSearch, setCustomerSearch] = useState('');
    const [customers, setCustomers] = useState([]);
    const [filteredCustomers, setFilteredCustomers] = useState([]);
    const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    
    const [formData, setFormData] = useState({
        fullName: '',
        country: 'Việt Nam',
        phoneNumber: '',
        email: '',
        province: '',
        district: '',
        ward: '',
        specificAddress: ''
    });

    const [provinces, setProvinces] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [wards, setWards] = useState([]);
    const [selectedProvince, setSelectedProvince] = useState('');
    const [selectedDistrict, setSelectedDistrict] = useState('');
    const [selectedWard, setSelectedWard] = useState('');

    const customerDropdownRef = useRef(null);

    // Load provinces from API
    useEffect(() => {
        const loadProvinces = async () => {
            try {
                const response = await fetch('https://provinces.open-api.vn/api/p/');
                const data = await response.json();
                setProvinces(data);
            } catch (error) {
                console.error('Error loading provinces:', error);
            }
        };
        loadProvinces();
    }, []);

    // Load districts when province is selected
    useEffect(() => {
        if (selectedProvince) {
            const loadDistricts = async () => {
                try {
                    const response = await fetch(`https://provinces.open-api.vn/api/p/${selectedProvince}?depth=2`);
                    const data = await response.json();
                    setDistricts(data.districts || []);
                    setWards([]);
                    setSelectedDistrict('');
                    setSelectedWard('');
                } catch (error) {
                    console.error('Error loading districts:', error);
                }
            };
            loadDistricts();
        }
    }, [selectedProvince]);

    // Load wards when district is selected
    useEffect(() => {
        if (selectedDistrict) {
            const loadWards = async () => {
                try {
                    const response = await fetch(`https://provinces.open-api.vn/api/d/${selectedDistrict}?depth=2`);
                    const data = await response.json();
                    setWards(data.wards || []);
                    setSelectedWard('');
                } catch (error) {
                    console.error('Error loading wards:', error);
                }
            };
            loadWards();
        }
    }, [selectedDistrict]);

    // Load customers when account type is existing
    useEffect(() => {
        if (accountType === 'existing' && isOpen) {
            const loadCustomers = async () => {
                try {
                    const res = await getAllUsers({
                        limit: 1000,
                        offset: 0,
                        keyword: ''
                    });
                    if (res && res.errCode === 0) {
                        setCustomers(res.data);
                        setFilteredCustomers(res.data);
                    }
                } catch (error) {
                    console.error('Error loading customers:', error);
                }
            };
            loadCustomers();
        }
    }, [accountType, isOpen]);

    // Filter customers based on search
    useEffect(() => {
        if (customerSearch) {
            const filtered = customers.filter(customer => {
                const searchLower = customerSearch.toLowerCase();
                const fullName = `${customer.firstName || ''} ${customer.lastName || ''}`.toLowerCase();
                const email = (customer.email || '').toLowerCase();
                const phone = (customer.phonenumber || '').toLowerCase();
                const id = customer.id.toString();
                
                return fullName.includes(searchLower) || 
                       email.includes(searchLower) || 
                       phone.includes(searchLower) ||
                       id.includes(searchLower);
            });
            setFilteredCustomers(filtered);
        } else {
            setFilteredCustomers(customers);
        }
    }, [customerSearch, customers]);

    // Handle click outside customer dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (customerDropdownRef.current && !customerDropdownRef.current.contains(event.target)) {
                setShowCustomerDropdown(false);
            }
        };
        if (showCustomerDropdown) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showCustomerDropdown]);

    // Load customer data when customer is selected
    useEffect(() => {
        if (customerId && accountType === 'existing') {
            const loadCustomerData = async () => {
                try {
                    const res = await getDetailUserById(customerId);
                    if (res && res.errCode === 0) {
                        const customer = res.data;
                        setSelectedCustomer(customer);
                        setFormData({
                            ...formData,
                            fullName: `${customer.firstName || ''} ${customer.lastName || ''}`.trim(),
                            phoneNumber: customer.phonenumber || '',
                            email: customer.email || ''
                        });
                    }
                } catch (error) {
                    console.error('Error loading customer data:', error);
                }
            };
            loadCustomerData();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [customerId, accountType, formData]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSelectCustomer = (customer) => {
        setCustomerId(customer.id.toString());
        setCustomerSearch(`${customer.firstName || ''} ${customer.lastName || ''}`.trim() || customer.email || customer.phonenumber);
        setSelectedCustomer(customer);
        setShowCustomerDropdown(false);
    };

    const handleContinue = async () => {
        if (accountType === 'existing' && !customerId) {
            toast.error('Vui lòng chọn khách hàng');
            return;
        }

        if (!formData.fullName || !formData.phoneNumber || !formData.email) {
            toast.error('Vui lòng điền đầy đủ thông tin khách hàng');
            return;
        }

        if (!selectedProvince || !selectedDistrict || !selectedWard || !formData.specificAddress) {
            toast.error('Vui lòng điền đầy đủ địa chỉ nhận hàng');
            return;
        }

        const provinceName = provinces.find(p => p.code === selectedProvince)?.name || '';
        const districtName = districts.find(d => d.code === selectedDistrict)?.name || '';
        const wardName = wards.find(w => w.code === selectedWard)?.name || '';
        
        const fullAddress = `${formData.specificAddress}, ${wardName}, ${districtName}, ${provinceName}`;

        // If new account, create address first
        let addressUserId = null;
        if (accountType === 'new') {
            // For new account, we need to create a temporary user or handle differently
            // For now, we'll pass the address data to the parent component
            const addressData = {
                shipName: formData.fullName,
                shipAdress: fullAddress,
                shipEmail: formData.email,
                shipPhonenumber: formData.phoneNumber,
                userId: null // Will be handled in next step
            };
            
            onContinue({
                accountType,
                customerId: null,
                customerData: null,
                addressData,
                formData: {
                    ...formData,
                    province: provinceName,
                    district: districtName,
                    ward: wardName,
                    fullAddress
                }
            });
        } else {
            // Create address for existing customer
            try {
                const addressRes = await createNewAddressUserrService({
                    shipName: formData.fullName,
                    shipAdress: fullAddress,
                    shipEmail: formData.email,
                    shipPhonenumber: formData.phoneNumber,
                    userId: parseInt(customerId)
                });

                if (addressRes && addressRes.errCode === 0) {
                    addressUserId = addressRes.data.id;
                    onContinue({
                        accountType,
                        customerId: parseInt(customerId),
                        customerData: selectedCustomer,
                        addressId: addressUserId,
                        formData: {
                            ...formData,
                            province: provinceName,
                            district: districtName,
                            ward: wardName,
                            fullAddress
                        }
                    });
                } else {
                    toast.error(addressRes?.errMessage || 'Tạo địa chỉ thất bại');
                }
            } catch (error) {
                console.error('Error creating address:', error);
                toast.error('Có lỗi xảy ra khi tạo địa chỉ');
            }
        }
    };

    const handleClose = () => {
        setAccountType('existing');
        setCustomerId('');
        setCustomerSearch('');
        setSelectedCustomer(null);
        setFormData({
            fullName: '',
            country: 'Việt Nam',
            phoneNumber: '',
            email: '',
            province: '',
            district: '',
            ward: '',
            specificAddress: ''
        });
        setSelectedProvince('');
        setSelectedDistrict('');
        setSelectedWard('');
        onClose();
    };

    // Add class to body when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.classList.add('modal-open');
        } else {
            document.body.classList.remove('modal-open');
        }
        return () => {
            document.body.classList.remove('modal-open');
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="create-order-modal-overlay" onClick={handleClose}>
            <div className="create-order-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Tạo mới đơn hàng</h2>
                    <button className="close-btn" onClick={handleClose}>×</button>
                </div>

                <div className="modal-body">
                    {/* Account Type Selection */}
                    <div className="account-type-selection">
                        <label className="radio-option">
                            <input
                                type="radio"
                                name="accountType"
                                value="new"
                                checked={accountType === 'new'}
                                onChange={(e) => {
                                    setAccountType(e.target.value);
                                    setCustomerId('');
                                    setCustomerSearch('');
                                    setSelectedCustomer(null);
                                    setFormData({
                                        ...formData,
                                        fullName: '',
                                        phoneNumber: '',
                                        email: ''
                                    });
                                }}
                            />
                            <span>Chưa đăng kí tài khoản</span>
                        </label>
                        <label className="radio-option">
                            <input
                                type="radio"
                                name="accountType"
                                value="existing"
                                checked={accountType === 'existing'}
                                onChange={(e) => {
                                    setAccountType(e.target.value);
                                    setCustomerId('');
                                    setCustomerSearch('');
                                    setSelectedCustomer(null);
                                }}
                            />
                            <span>Đã có tài khoản</span>
                        </label>
                    </div>

                    {/* Customer Information */}
                    <div className="form-section customer-info-section">
                        <h3>Thông tin khách hàng</h3>
                        <div className="customer-info-grid">
                            {accountType === 'existing' ? (
                                <>
                                    <div className="form-group">
                                        <label>Mã khách hàng <span className="required">*</span></label>
                                        <div className="customer-select-wrapper" ref={customerDropdownRef}>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Vui lòng nhập hoặc chọn"
                                                value={customerSearch}
                                                onChange={(e) => {
                                                    setCustomerSearch(e.target.value);
                                                    setShowCustomerDropdown(true);
                                                }}
                                                onFocus={() => setShowCustomerDropdown(true)}
                                            />
                                            {showCustomerDropdown && filteredCustomers.length > 0 && (
                                                <div className="customer-dropdown">
                                                    {filteredCustomers.map((customer) => (
                                                        <div
                                                            key={customer.id}
                                                            className="customer-option"
                                                            onClick={() => handleSelectCustomer(customer)}
                                                        >
                                                            <div className="customer-info">
                                                                <strong>{`${customer.firstName || ''} ${customer.lastName || ''}`.trim() || 'N/A'}</strong>
                                                                <span>{customer.email || 'N/A'}</span>
                                                                <span>{customer.phonenumber || 'N/A'}</span>
                                                            </div>
                                                            <span className="customer-id">ID: {customer.id}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label>Họ và tên <span className="required">*</span></label>
                                        <input
                                            type="text"
                                            name="fullName"
                                            className="form-control"
                                            placeholder="Vui lòng nhập"
                                            value={formData.fullName}
                                            onChange={handleInputChange}
                                            disabled={accountType === 'existing' && selectedCustomer}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Số điện thoại <span className="required">*</span></label>
                                        <div className="phone-input-wrapper">
                                            <div className="phone-prefix">
                                                <span className="flag-icon">🇻🇳</span>
                                                <span>+84</span>
                                            </div>
                                            <input
                                                type="text"
                                                name="phoneNumber"
                                                className="form-control phone-input"
                                                placeholder=""
                                                value={formData.phoneNumber}
                                                onChange={handleInputChange}
                                                disabled={accountType === 'existing' && selectedCustomer}
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label>Email <span className="required">*</span></label>
                                        <input
                                            type="email"
                                            name="email"
                                            className="form-control"
                                            placeholder="Vui lòng nhập"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            disabled={accountType === 'existing' && selectedCustomer}
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="form-group">
                                        <label>Họ và tên <span className="required">*</span></label>
                                        <input
                                            type="text"
                                            name="fullName"
                                            className="form-control"
                                            placeholder="Vui lòng nhập"
                                            value={formData.fullName}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Quốc gia</label>
                                        <div className="country-select-wrapper">
                                            <span className="country-flag">🇻🇳</span>
                                            <select
                                                name="country"
                                                className="form-control country-select-input"
                                                value={formData.country}
                                                onChange={handleInputChange}
                                            >
                                                <option value="Việt Nam">Việt Nam</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label>Số điện thoại <span className="required">*</span></label>
                                        <div className="phone-input-wrapper">
                                            <div className="phone-prefix">
                                                <span className="flag-icon">🇻🇳</span>
                                                <span>+84</span>
                                            </div>
                                            <input
                                                type="text"
                                                name="phoneNumber"
                                                className="form-control phone-input"
                                                placeholder=""
                                                value={formData.phoneNumber}
                                                onChange={handleInputChange}
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label>Email <span className="required">*</span></label>
                                        <input
                                            type="email"
                                            name="email"
                                            className="form-control"
                                            placeholder="Vui lòng nhập"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Shipping Address */}
                    <div className="form-section">
                        <h3>Địa chỉ nhận hàng</h3>
                        <div className="address-row">
                            <div className="form-group">
                                <label>Tỉnh/Thành phố <span className="required">*</span></label>
                                <select
                                    className="form-control"
                                    value={selectedProvince}
                                    onChange={(e) => {
                                        setSelectedProvince(e.target.value);
                                        setSelectedDistrict('');
                                        setSelectedWard('');
                                    }}
                                >
                                    <option value="">Vui lòng chọn</option>
                                    {provinces.map((province) => (
                                        <option key={province.code} value={province.code}>
                                            {province.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Quận/Huyện <span className="required">*</span></label>
                                <select
                                    className="form-control"
                                    value={selectedDistrict}
                                    onChange={(e) => {
                                        setSelectedDistrict(e.target.value);
                                        setSelectedWard('');
                                    }}
                                    disabled={!selectedProvince}
                                >
                                    <option value="">Vui lòng chọn</option>
                                    {districts.map((district) => (
                                        <option key={district.code} value={district.code}>
                                            {district.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Phường/Xã <span className="required">*</span></label>
                                <select
                                    className="form-control"
                                    value={selectedWard}
                                    onChange={(e) => setSelectedWard(e.target.value)}
                                    disabled={!selectedDistrict}
                                >
                                    <option value="">Vui lòng chọn</option>
                                    {wards.map((ward) => (
                                        <option key={ward.code} value={ward.code}>
                                            {ward.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Địa chỉ cụ thể <span className="required">*</span></label>
                            <input
                                type="text"
                                name="specificAddress"
                                className="form-control"
                                placeholder="Vui lòng nhập"
                                value={formData.specificAddress}
                                onChange={handleInputChange}
                            />
                        </div>
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="btn-continue" onClick={handleContinue}>
                        Tiếp tục
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateOrderModal;

