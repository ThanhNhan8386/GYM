import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Dumbbell, Check, Star, Clock, TrendingUp, LogOut, User, Package, ShoppingCart, X, Plus, Minus, Trash2, Search, Filter, SlidersHorizontal, Grid, List } from 'lucide-react';
import axios from 'axios';
import { showSuccess, showError, showWarning, showConfirm } from '../../utils/toast';

const Packages = () => {
  const navigate = useNavigate();
  const [packages, setPackages] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [cart, setCart] = useState([]);
  const [userInfo, setUserInfo] = useState({
    ten_hv: '',
    email: '',
    sdt: '',
    ngay_bat_dau: new Date().toISOString().split('T')[0] // Mặc định là hôm nay
  });
  const [productQuantity, setProductQuantity] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('default'); // default, price-asc, price-desc, name
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000000 });
  const [showFilters, setShowFilters] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  useEffect(() => {
    fetchPackages();
    fetchProducts();
  }, []);

  const fetchPackages = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/goitap');
      if (response.data.success) {
        setPackages(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching packages:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/sanpham');
      if (response.data.success) {
        // Chỉ lấy sản phẩm còn hàng
        const availableProducts = response.data.data.filter(
          p => p.ton_kho > 0 && p.trang_thai === 'Còn hàng'
        );
        setProducts(availableProducts);
        
        // Tự động set price range dựa trên sản phẩm
        if (availableProducts.length > 0) {
          const prices = availableProducts.map(p => p.gia);
          setPriceRange({
            min: 0,
            max: Math.max(...prices)
          });
        }
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const handleRegister = (pkg) => {
    // Kiểm tra đăng nhập trước khi đăng ký
    const token = localStorage.getItem('token');
    if (!token || !user.username) {
      alert('Vui lòng đăng nhập để đăng ký gói tập!');
      navigate('/login');
      return;
    }
    setSelectedPackage(pkg);
    // Pre-fill thông tin nếu đã có
    setUserInfo({
      ten_hv: user.ten_hv || '',
      email: user.email || '',
      sdt: user.sdt || '',
      ngay_bat_dau: new Date().toISOString().split('T')[0] // Mặc định là hôm nay
    });
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    setUserInfo({
      ...userInfo,
      [e.target.name]: e.target.value
    });
  };

  const confirmRegister = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Validate thông tin
      if (!userInfo.ten_hv || !userInfo.email || !userInfo.sdt) {
        alert('Vui lòng điền đầy đủ thông tin liên hệ!');
        return;
      }

      // Validate email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userInfo.email)) {
        alert('Email không hợp lệ!');
        return;
      }

      // Validate phone
      const phoneRegex = /^[0-9]{10,11}$/;
      if (!phoneRegex.test(userInfo.sdt)) {
        alert('Số điện thoại không hợp lệ (10-11 số)!');
        return;
      }

      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      // Bước 1: Cập nhật hoặc tạo thông tin học viên
      let ma_hv = user.ma_hv;
      
      if (!ma_hv) {
        try {
          // Tạo học viên mới nếu chưa có
          const hocVienRes = await axios.post('http://localhost:5000/api/hocvien', {
            ten_hv: userInfo.ten_hv,
            email: userInfo.email,
            sdt: userInfo.sdt,
            ngay_dang_ky: new Date().toISOString().split('T')[0],
            trang_thai: 'Hoạt động'
          }, config);
          
          if (hocVienRes.data.success) {
            ma_hv = hocVienRes.data.data.ma_hv;
          }
        } catch (hocVienError) {
          // Nếu email đã tồn tại, tìm học viên theo email
          if (hocVienError.response?.status === 400) {
            console.log('Email đã tồn tại, tìm học viên...');
            const searchRes = await axios.get(`http://localhost:5000/api/hocvien?search=${userInfo.email}`, config);
            if (searchRes.data.success && searchRes.data.data.length > 0) {
              // Tìm học viên có email khớp
              const existingHocVien = searchRes.data.data.find(hv => hv.email === userInfo.email);
              if (existingHocVien) {
                ma_hv = existingHocVien.ma_hv;
                console.log('Đã tìm thấy học viên:', ma_hv);
              }
            }
          }
          
          // Nếu vẫn không tìm thấy ma_hv, throw error
          if (!ma_hv) {
            throw hocVienError;
          }
        }
        
        // Cập nhật localStorage với ma_hv mới
        const updatedUser = { ...user, ma_hv, ...userInfo };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      } else {
        // Cập nhật thông tin học viên hiện có
        await axios.put(`http://localhost:5000/api/hocvien/${ma_hv}`, userInfo, config);
        
        // Cập nhật localStorage
        const updatedUser = { ...user, ...userInfo };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }

      // Bước 2: Đăng ký gói tập
      const ngayBatDau = new Date(userInfo.ngay_bat_dau);
      const ngayKetThuc = new Date(ngayBatDau);
      ngayKetThuc.setDate(ngayKetThuc.getDate() + selectedPackage.thoi_han);

      const dataToSend = {
        ma_hv: ma_hv,
        ma_goi: selectedPackage.ma_goi,
        ngay_bat_dau: userInfo.ngay_bat_dau,
        ngay_ket_thuc: ngayKetThuc.toISOString().split('T')[0],
        gia: selectedPackage.gia,
        trang_thai: 'Đang xử lý', // Chờ admin duyệt
        ghi_chu: `Đăng ký bởi ${userInfo.ten_hv} - ${userInfo.email} - ${userInfo.sdt} | Bắt đầu: ${userInfo.ngay_bat_dau}`
      };

      // Chuyển đến trang thanh toán
      navigate('/payment', {
        state: {
          orderData: {
            type: 'package',
            packageName: selectedPackage.ten_goi,
            duration: selectedPackage.thoi_han,
            total: selectedPackage.gia,
            subtotal: selectedPackage.gia,
            discount: 0,
            data: dataToSend
          }
        }
      });
      
      setShowModal(false);
    } catch (error) {
      console.error('Lỗi đăng ký:', error.response?.data || error);
      showError('Đăng ký thất bại: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleBuyProduct = (product) => {
    const token = localStorage.getItem('token');
    if (!token || !user.username) {
      alert('Vui lòng đăng nhập để mua sản phẩm!');
      navigate('/login');
      return;
    }
    setSelectedProduct(product);
    setProductQuantity(1);
    setShowProductModal(true);
  };

  const addToCart = () => {
    if (productQuantity < 1 || productQuantity > selectedProduct.ton_kho) {
      alert(`Số lượng không hợp lệ! Tồn kho: ${selectedProduct.ton_kho}`);
      return;
    }

    const existingItem = cart.find(item => item.ma_sp === selectedProduct.ma_sp);
    
    let newCart;
    if (existingItem) {
      // Cập nhật số lượng
      const newQuantity = existingItem.quantity + productQuantity;
      if (newQuantity > selectedProduct.ton_kho) {
        alert(`Không thể thêm! Tồn kho chỉ còn ${selectedProduct.ton_kho} sản phẩm.`);
        return;
      }
      newCart = cart.map(item =>
        item.ma_sp === selectedProduct.ma_sp
          ? { ...item, quantity: newQuantity }
          : item
      );
    } else {
      // Thêm mới
      newCart = [...cart, {
        ...selectedProduct,
        quantity: productQuantity
      }];
    }

    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
    
    setShowProductModal(false);
    setSelectedProduct(null);
    setProductQuantity(1);
    
    // Hiển thị thông báo
    alert(`✅ Đã thêm ${productQuantity} sản phẩm vào giỏ hàng!`);
  };

  const updateCartQuantity = (ma_sp, newQuantity) => {
    const product = products.find(p => p.ma_sp === ma_sp);
    if (newQuantity < 1) return;
    if (newQuantity > product.ton_kho) {
      alert(`Tồn kho chỉ còn ${product.ton_kho} sản phẩm!`);
      return;
    }

    const newCart = cart.map(item =>
      item.ma_sp === ma_sp ? { ...item, quantity: newQuantity } : item
    );
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const removeFromCart = (ma_sp) => {
    const newCart = cart.filter(item => item.ma_sp !== ma_sp);
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const clearCart = () => {
    if (confirm('Bạn có chắc muốn xóa toàn bộ giỏ hàng?')) {
      setCart([]);
      localStorage.removeItem('cart');
    }
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.gia * item.quantity), 0);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  // Filter and sort products
  const getFilteredProducts = () => {
    let filtered = products.filter(product => {
      // Search filter
      const matchesSearch = product.ten_sp.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (product.mo_ta && product.mo_ta.toLowerCase().includes(searchTerm.toLowerCase()));
      
      // Price filter
      const matchesPrice = product.gia >= priceRange.min && product.gia <= priceRange.max;
      
      return matchesSearch && matchesPrice;
    });

    // Sort
    switch (sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => a.gia - b.gia);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.gia - a.gia);
        break;
      case 'name':
        filtered.sort((a, b) => a.ten_sp.localeCompare(b.ten_sp));
        break;
      case 'stock':
        filtered.sort((a, b) => b.ton_kho - a.ton_kho);
        break;
      default:
        // Keep original order
        break;
    }

    return filtered;
  };

  const confirmBuyCart = async () => {
    try {
      if (cart.length === 0) {
        alert('Giỏ hàng trống!');
        return;
      }

      const token = localStorage.getItem('token');
      if (!token) {
        alert('Vui lòng đăng nhập!');
        navigate('/login');
        return;
      }

      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      // Kiểm tra và tạo học viên nếu chưa có
      let ma_hv = user.ma_hv;
      
      if (!ma_hv) {
        // Yêu cầu nhập thông tin
        const ten_hv = prompt('Vui lòng nhập họ tên của bạn:');
        if (!ten_hv) return;

        const email = prompt('Vui lòng nhập email:');
        if (!email) return;

        const sdt = prompt('Vui lòng nhập số điện thoại:');
        if (!sdt) return;

        try {
          // Tạo học viên mới
          const hocVienRes = await axios.post('http://localhost:5000/api/hocvien', {
            ten_hv,
            email,
            sdt,
            ngay_dang_ky: new Date().toISOString().split('T')[0],
            trang_thai: 'Hoạt động'
          }, config);
          
          if (hocVienRes.data.success) {
            ma_hv = hocVienRes.data.data.ma_hv;
            
            // Cập nhật localStorage
            const updatedUser = { ...user, ma_hv, ten_hv, email, sdt };
            localStorage.setItem('user', JSON.stringify(updatedUser));
          }
        } catch (hocVienError) {
          // Nếu email đã tồn tại, tìm học viên
          if (hocVienError.response?.status === 400) {
            const searchRes = await axios.get(`http://localhost:5000/api/hocvien?search=${email}`, config);
            if (searchRes.data.success && searchRes.data.data.length > 0) {
              const existingHocVien = searchRes.data.data.find(hv => hv.email === email);
              if (existingHocVien) {
                ma_hv = existingHocVien.ma_hv;
                const updatedUser = { ...user, ma_hv, ten_hv: existingHocVien.ten_hv, email, sdt };
                localStorage.setItem('user', JSON.stringify(updatedUser));
              }
            }
          }
          
          if (!ma_hv) {
            alert('Không thể tạo thông tin học viên. Vui lòng thử lại.');
            return;
          }
        }
      }

      // Chuyển đến trang thanh toán
      const totalPrice = getTotalPrice();
      
      navigate('/payment', {
        state: {
          orderData: {
            type: 'product',
            items: cart.map(item => ({
              ma_sp: item.ma_sp,
              ten_sp: item.ten_sp,
              so_luong: item.quantity,
              gia: item.gia
            })),
            total: totalPrice,
            subtotal: totalPrice,
            discount: 0,
            data: {
              ma_hv: ma_hv,
              cart: cart
            }
          }
        }
      });
      
      setShowCart(false);
    } catch (error) {
      console.error('Lỗi đặt hàng:', error);
      showError('Đặt hàng thất bại: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Navbar */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-orange-500 p-2 rounded-lg">
                <Dumbbell className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-gray-800">
                GYM<span className="text-orange-500">PRO</span>
              </span>
            </div>

            <div className="flex items-center space-x-4">
              {user.username ? (
                <>
                  {/* Products Button */}
                  <Link
                    to="/products"
                    className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-orange-500 transition-colors"
                  >
                    <Package className="w-5 h-5" />
                    <span className="hidden md:inline">Sản phẩm</span>
                  </Link>
                  {/* Cart Button */}
                  <button
                    onClick={() => setShowCart(true)}
                    className="relative flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-orange-500 transition-colors"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    {cart.length > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {getTotalItems()}
                      </span>
                    )}
                    <span className="hidden md:inline">Giỏ hàng</span>
                  </button>
                  <Link
                    to="/my-packages"
                    className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-orange-500 transition-colors"
                  >
                    <Star className="w-5 h-5" />
                    <span className="hidden md:inline">Gói của tôi</span>
                  </Link>
                  <Link
                    to="/orders"
                    className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-orange-500 transition-colors"
                  >
                    <Clock className="w-5 h-5" />
                    <span className="hidden md:inline">Đơn hàng</span>
                  </Link>
                  <Link
                    to="/profile"
                    className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-orange-500 transition-colors"
                  >
                    <User className="w-5 h-5" />
                    <span className="hidden md:inline">{user.username}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 px-4 py-2 text-red-500 hover:text-red-600 transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                    <span className="hidden md:inline">Đăng xuất</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-orange-500 border border-gray-300 rounded-lg font-medium transition-colors"
                  >
                    <User className="w-5 h-5" />
                    <span>Đăng nhập</span>
                  </Link>
                  <Link
                    to="/register"
                    className="flex items-center space-x-2 px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors"
                  >
                    <User className="w-5 h-5" />
                    <span>Đăng ký</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4">Chọn Gói Tập Phù Hợp</h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            Đầu tư cho sức khỏe là đầu tư tốt nhất. Chọn gói tập phù hợp với mục tiêu của bạn.
          </p>
        </div>
      </div>

      {/* Packages Grid */}
      <div className="container mx-auto px-4 py-16">
        {loading ? (
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            <p className="mt-4 text-gray-600">Đang tải gói tập...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {packages.map((pkg, index) => {
              const isPopular = index === 1; // Gói giữa là phổ biến
              
              return (
                <div
                  key={pkg.ma_goi}
                  className={`relative bg-white rounded-2xl shadow-xl overflow-hidden transform transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl ${
                    isPopular ? 'ring-4 ring-orange-500 scale-105' : ''
                  }`}
                >
                  {/* Popular Badge */}
                  {isPopular && (
                    <div className="absolute top-0 right-0 bg-orange-500 text-white px-4 py-1 rounded-bl-lg flex items-center space-x-1">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-sm font-semibold">Phổ Biến</span>
                    </div>
                  )}

                  {/* Package Header */}
                  <div className={`p-8 ${isPopular ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white' : 'bg-gray-50'}`}>
                    <h3 className={`text-2xl font-bold mb-2 ${isPopular ? 'text-white' : 'text-gray-800'}`}>
                      {pkg.ten_goi}
                    </h3>
                    <div className="flex items-baseline mb-2">
                      <span className={`text-4xl font-bold ${isPopular ? 'text-white' : 'text-orange-500'}`}>
                        {formatPrice(pkg.gia)}
                      </span>
                    </div>
                    <div className={`flex items-center space-x-2 ${isPopular ? 'text-white/90' : 'text-gray-600'}`}>
                      <Clock className="w-4 h-4" />
                      <span>{pkg.thoi_han} ngày</span>
                    </div>
                    {pkg.mo_ta && (
                      <p className={`mt-3 text-sm ${isPopular ? 'text-white/90' : 'text-gray-600'}`}>
                        {pkg.mo_ta}
                      </p>
                    )}
                  </div>

                  {/* Package Features */}
                  <div className="p-8">
                    <ul className="space-y-4 mb-8">
                      <li className="flex items-start">
                        <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">Tập không giới hạn</span>
                      </li>
                      <li className="flex items-start">
                        <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">Sử dụng đầy đủ thiết bị</span>
                      </li>
                      <li className="flex items-start">
                        <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{pkg.uu_dai || 'Ưu đãi đặc biệt'}</span>
                      </li>
                      <li className="flex items-start">
                        <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">Phòng tắm & tủ khóa</span>
                      </li>
                      <li className="flex items-start">
                        <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">Hỗ trợ 24/7</span>
                      </li>
                      {isPopular && (
                        <li className="flex items-start">
                          <TrendingUp className="w-5 h-5 text-orange-500 mr-3 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-700 font-semibold">Tiết kiệm nhất!</span>
                        </li>
                      )}
                    </ul>

                    <button
                      onClick={() => handleRegister(pkg)}
                      className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 ${
                        isPopular
                          ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg'
                          : 'bg-gray-100 hover:bg-orange-500 hover:text-white text-gray-700'
                      }`}
                    >
                      Đăng Ký Ngay
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Products Section */}
        {products.length > 0 && (
          <div className="mt-24">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center space-x-3 mb-4">
                <Package className="w-10 h-10 text-orange-500" />
                <h2 className="text-4xl font-bold text-gray-800">Sản Phẩm Tham Khảo</h2>
              </div>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-4">
                Trang bị đầy đủ để tối ưu hóa hiệu quả tập luyện của bạn
              </p>
              <Link
                to="/products"
                className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>Xem tất cả sản phẩm</span>
              </Link>
            </div>

            {/* Search and Filter Bar */}
            <div className="max-w-7xl mx-auto mb-8">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* Search */}
                  <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Tìm kiếm sản phẩm..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>

                  {/* Sort */}
                  <div className="flex gap-3">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none bg-white cursor-pointer"
                    >
                      <option value="default">Mặc định</option>
                      <option value="price-asc">Giá: Thấp → Cao</option>
                      <option value="price-desc">Giá: Cao → Thấp</option>
                      <option value="name">Tên A-Z</option>
                      <option value="stock">Tồn kho</option>
                    </select>

                    {/* View Mode Toggle */}
                    <div className="flex border-2 border-gray-200 rounded-lg overflow-hidden">
                      <button
                        onClick={() => setViewMode('grid')}
                        className={`p-3 transition-colors ${
                          viewMode === 'grid'
                            ? 'bg-orange-500 text-white'
                            : 'bg-white text-gray-600 hover:bg-gray-50'
                        }`}
                        title="Lưới"
                      >
                        <Grid className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setViewMode('list')}
                        className={`p-3 transition-colors border-l-2 border-gray-200 ${
                          viewMode === 'list'
                            ? 'bg-orange-500 text-white'
                            : 'bg-white text-gray-600 hover:bg-gray-50'
                        }`}
                        title="Danh sách"
                      >
                        <List className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Filter Toggle */}
                    <button
                      onClick={() => setShowFilters(!showFilters)}
                      className={`px-4 py-3 rounded-lg flex items-center space-x-2 transition-colors ${
                        showFilters
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <SlidersHorizontal className="w-5 h-5" />
                      <span className="hidden md:inline">Lọc</span>
                    </button>
                  </div>
                </div>

                {/* Advanced Filters */}
                {showFilters && (
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Price Range */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Khoảng giá: {formatPrice(priceRange.min)} - {formatPrice(priceRange.max)}
                        </label>
                        <div className="flex items-center space-x-4">
                          <input
                            type="number"
                            placeholder="Giá tối thiểu"
                            value={priceRange.min}
                            onChange={(e) => setPriceRange({ ...priceRange, min: parseInt(e.target.value) || 0 })}
                            className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                          />
                          <span className="text-gray-500">-</span>
                          <input
                            type="number"
                            placeholder="Giá tối đa"
                            value={priceRange.max}
                            onChange={(e) => setPriceRange({ ...priceRange, max: parseInt(e.target.value) || 10000000 })}
                            className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                          />
                        </div>
                      </div>

                      {/* Reset Filters */}
                      <div className="flex items-end">
                        <button
                          onClick={() => {
                            setSearchTerm('');
                            setSortBy('default');
                            const prices = products.map(p => p.gia);
                            setPriceRange({
                              min: 0,
                              max: Math.max(...prices)
                            });
                          }}
                          className="w-full px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
                        >
                          Đặt lại bộ lọc
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Results Count */}
                <div className="mt-4 text-sm text-gray-600">
                  Hiển thị <span className="font-bold text-orange-500">{getFilteredProducts().length}</span> / {products.length} sản phẩm
                </div>
              </div>
            </div>

            {/* Products Grid/List - Show only first 8 products */}
            <div className={viewMode === 'grid' 
              ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto"
              : "space-y-4 max-w-7xl mx-auto"
            }>
              {getFilteredProducts().slice(0, 8).length === 0 ? (
                <div className="col-span-full text-center py-16">
                  <Package className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                  <p className="text-xl text-gray-500 font-medium">Không tìm thấy sản phẩm</p>
                  <p className="text-gray-400 mt-2">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
                </div>
              ) : (
                getFilteredProducts().slice(0, 8).map((product) => viewMode === 'grid' ? (
                  // Grid View
                <div
                  key={product.ma_sp}
                  className="bg-white rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
                >
                  {/* Product Image */}
                  <div className="relative h-48 bg-gray-100 overflow-hidden">
                    {product.hinh_anh ? (
                      <img
                        src={product.hinh_anh}
                        alt={product.ten_sp}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-16 h-16 text-gray-300" />
                      </div>
                    )}
                    {product.ton_kho <= 10 && (
                      <div className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                        Sắp hết
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-2 min-h-[3.5rem]">
                      {product.ten_sp}
                    </h3>
                    
                    {product.mo_ta && (
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {product.mo_ta}
                      </p>
                    )}

                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-2xl font-bold text-orange-500">
                          {formatPrice(product.gia)}
                        </p>
                        <p className="text-xs text-gray-500">
                          Còn: {product.ton_kho} sản phẩm
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleBuyProduct(product)}
                      className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      <span>Thêm vào giỏ</span>
                    </button>
                  </div>
                </div>
                ) : (
                  // List View
                  <div
                    key={product.ma_sp}
                    className="bg-white rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 hover:shadow-2xl"
                  >
                    <div className="flex flex-col md:flex-row">
                      {/* Product Image */}
                      <div className="relative md:w-64 h-48 md:h-auto bg-gray-100 overflow-hidden flex-shrink-0">
                        {product.hinh_anh ? (
                          <img
                            src={product.hinh_anh}
                            alt={product.ten_sp}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-20 h-20 text-gray-300" />
                          </div>
                        )}
                        {product.ton_kho <= 10 && (
                          <div className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                            Sắp hết
                          </div>
                        )}
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 p-6 flex flex-col justify-between">
                        <div>
                          <h3 className="text-2xl font-bold text-gray-800 mb-3">
                            {product.ten_sp}
                          </h3>
                          
                          {product.mo_ta && (
                            <p className="text-gray-600 mb-4 line-clamp-3">
                              {product.mo_ta}
                            </p>
                          )}

                          <div className="flex items-center space-x-6 mb-4">
                            <div>
                              <p className="text-sm text-gray-500 mb-1">Giá</p>
                              <p className="text-3xl font-bold text-orange-500">
                                {formatPrice(product.gia)}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500 mb-1">Tồn kho</p>
                              <p className="text-xl font-semibold text-gray-700">
                                {product.ton_kho} sản phẩm
                              </p>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => handleBuyProduct(product)}
                          className="w-full md:w-auto px-8 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2"
                        >
                          <ShoppingCart className="w-5 h-5" />
                          <span>Thêm vào giỏ</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Additional Info */}
        <div className="mt-16 text-center">
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              Không chắc chắn gói nào phù hợp?
            </h3>
            <p className="text-gray-600 mb-6">
              Liên hệ với chúng tôi để được tư vấn miễn phí về gói tập phù hợp với mục tiêu của bạn.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="tel:0901234567"
                className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition-colors"
              >
                📞 Gọi ngay: 0901234567
              </a>
              <a
                href="mailto:support@gympro.vn"
                className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-colors"
              >
                ✉️ Email: support@gympro.vn
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Shopping Cart Sidebar */}
      {showCart && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowCart(false)}></div>
          
          <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col">
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <ShoppingCart className="w-6 h-6" />
                  <h2 className="text-2xl font-bold">Giỏ hàng</h2>
                </div>
                <button
                  onClick={() => setShowCart(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <p className="text-white/90 text-sm">
                {cart.length} sản phẩm ({getTotalItems()} món)
              </p>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">Giỏ hàng trống</p>
                  <p className="text-gray-400 text-sm mt-2">Thêm sản phẩm để bắt đầu mua sắm</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div
                      key={item.ma_sp}
                      className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                    >
                      <div className="flex space-x-4">
                        {/* Product Image */}
                        <div className="flex-shrink-0">
                          {item.hinh_anh ? (
                            <img
                              src={item.hinh_anh}
                              alt={item.ten_sp}
                              className="w-20 h-20 object-cover rounded-lg"
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/80?text=No+Image';
                              }}
                            />
                          ) : (
                            <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                              <Package className="w-10 h-10 text-gray-400" />
                            </div>
                          )}
                        </div>

                        {/* Product Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-800 line-clamp-2 mb-1">
                            {item.ten_sp}
                          </h3>
                          <p className="text-orange-500 font-bold mb-2">
                            {formatPrice(item.gia)}
                          </p>

                          {/* Quantity Controls */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => updateCartQuantity(item.ma_sp, item.quantity - 1)}
                                className="w-8 h-8 bg-white border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors"
                              >
                                <Minus className="w-4 h-4 text-gray-600" />
                              </button>
                              <span className="w-12 text-center font-bold text-gray-800">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateCartQuantity(item.ma_sp, item.quantity + 1)}
                                className="w-8 h-8 bg-white border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors"
                              >
                                <Plus className="w-4 h-4 text-gray-600" />
                              </button>
                            </div>

                            <button
                              onClick={() => removeFromCart(item.ma_sp)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Xóa"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>

                          {/* Subtotal */}
                          <p className="text-sm text-gray-600 mt-2">
                            Tổng: <span className="font-bold text-gray-800">{formatPrice(item.gia * item.quantity)}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-gray-200 p-6 bg-white">
                {/* Total */}
                <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-4 mb-4 border-2 border-orange-200">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Tổng cộng:</span>
                    <span className="text-3xl font-bold text-orange-500">
                      {formatPrice(getTotalPrice())}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    {getTotalItems()} sản phẩm
                  </p>
                </div>

                {/* Actions */}
                <div className="space-y-3">
                  <button
                    onClick={confirmBuyCart}
                    className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-lg font-bold transition-colors flex items-center justify-center space-x-2"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    <span>Đặt hàng ngay</span>
                  </button>
                  <button
                    onClick={clearCart}
                    className="w-full py-2 text-red-500 hover:bg-red-50 rounded-lg font-medium transition-colors"
                  >
                    Xóa toàn bộ giỏ hàng
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Product Purchase Modal */}
      {showProductModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              Xác nhận mua hàng
            </h3>
            
            {/* Product Info */}
            <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-4 mb-6 border-2 border-orange-200">
              <div className="flex items-center space-x-4 mb-3">
                {selectedProduct.hinh_anh ? (
                  <img
                    src={selectedProduct.hinh_anh}
                    alt={selectedProduct.ten_sp}
                    className="w-20 h-20 object-cover rounded-lg"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/80?text=No+Image';
                    }}
                  />
                ) : (
                  <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                    <Package className="w-10 h-10 text-gray-400" />
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-bold text-gray-800 line-clamp-2">{selectedProduct.ten_sp}</p>
                  <p className="text-sm text-gray-600">Còn: {selectedProduct.ton_kho} sản phẩm</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-orange-500">
                {formatPrice(selectedProduct.gia)}
              </p>
            </div>

            {/* Quantity Selector */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Số lượng
              </label>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setProductQuantity(Math.max(1, productQuantity - 1))}
                  className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-lg font-bold text-gray-700 transition-colors"
                >
                  -
                </button>
                <input
                  type="number"
                  value={productQuantity}
                  onChange={(e) => setProductQuantity(Math.max(1, Math.min(selectedProduct.ton_kho, parseInt(e.target.value) || 1)))}
                  min="1"
                  max={selectedProduct.ton_kho}
                  className="flex-1 text-center px-4 py-2 border-2 border-gray-300 rounded-lg font-bold text-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                />
                <button
                  onClick={() => setProductQuantity(Math.min(selectedProduct.ton_kho, productQuantity + 1))}
                  className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-lg font-bold text-gray-700 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Total */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 font-medium">Tổng tiền:</span>
                <span className="text-3xl font-bold text-orange-500">
                  {formatPrice(selectedProduct.gia * productQuantity)}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setShowProductModal(false);
                  setSelectedProduct(null);
                  setProductQuantity(1);
                }}
                className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={addToCart}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>Thêm vào giỏ</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Registration Modal */}
      {showModal && selectedPackage && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-8 my-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              Xác nhận đăng ký
            </h3>
            
            {/* Package Info */}
            <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-4 mb-6 border-2 border-orange-200">
              <p className="text-gray-600 text-sm mb-1">Gói tập:</p>
              <p className="text-xl font-bold text-gray-800">{selectedPackage.ten_goi}</p>
              <p className="text-2xl font-bold text-orange-500 mt-2">
                {formatPrice(selectedPackage.gia)}
              </p>
              <p className="text-gray-600 mt-1 text-sm">Thời hạn: {selectedPackage.thoi_han} ngày</p>
            </div>

            {/* User Info Form */}
            <div className="space-y-4 mb-6">
              <h4 className="font-semibold text-gray-800 mb-3">Thông tin liên hệ</h4>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Họ và tên <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="ten_hv"
                  value={userInfo.ten_hv}
                  onChange={handleInputChange}
                  placeholder="Nhập họ và tên đầy đủ"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={userInfo.email}
                  onChange={handleInputChange}
                  placeholder="example@email.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Số điện thoại <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="sdt"
                  value={userInfo.sdt}
                  onChange={handleInputChange}
                  placeholder="0901234567"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ngày bắt đầu tập <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="ngay_bat_dau"
                  value={userInfo.ngay_bat_dau}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Ngày kết thúc sẽ tự động tính: <span className="font-semibold text-orange-600">
                    {new Date(new Date(userInfo.ngay_bat_dau).getTime() + selectedPackage.thoi_han * 24 * 60 * 60 * 1000).toLocaleDateString('vi-VN')}
                  </span>
                </p>
              </div>

              <p className="text-xs text-gray-500 mt-2">
                <span className="text-red-500">*</span> Thông tin này sẽ được sử dụng để liên hệ và quản lý gói tập của bạn.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={confirmRegister}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-lg font-semibold transition-colors"
              >
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Packages;
