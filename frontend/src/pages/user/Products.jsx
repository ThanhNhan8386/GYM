import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Filter, ShoppingCart, Heart, Star, ChevronDown, Dumbbell, LogOut, User, Package, X, Plus, Minus, Trash2, Grid, List, SlidersHorizontal } from 'lucide-react';
import axios from 'axios';

const Products = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [productQuantity, setProductQuantity] = useState(1);
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000000 });
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  // Fetch products from API
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/sanpham');
      if (response.data.success) {
        // Only get products in stock
        const availableProducts = response.data.data.filter(
          p => p.ton_kho > 0 && p.trang_thai === 'Còn hàng'
        );
        setProducts(availableProducts);
        setFilteredProducts(availableProducts);
        
        // Auto set price range based on products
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
    } finally {
      setLoading(false);
    }
  };

  // Filter and search logic
  useEffect(() => {
    let result = products;

    // Search
    if (searchTerm) {
      result = result.filter(product =>
        product.ten_sp.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.mo_ta && product.mo_ta.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Price filter
    result = result.filter(product => 
      product.gia >= priceRange.min && product.gia <= priceRange.max
    );

    // Sort
    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.gia - b.gia;
        case 'price-desc':
          return b.gia - a.gia;
        case 'name':
          return a.ten_sp.localeCompare(b.ten_sp);
        case 'stock':
          return b.ton_kho - a.ton_kho;
        default:
          return 0; // Keep original order
      }
    });

    setFilteredProducts(result);
  }, [products, selectedCategory, searchTerm, sortBy, priceRange]);

  const toggleFavorite = (productId) => {
    setFavorites(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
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
    if (window.confirm('Bạn có chắc muốn xóa toàn bộ giỏ hàng?')) {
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

      let ma_hv = user.ma_hv;
      
      if (!ma_hv) {
        alert('Vui lòng cập nhật thông tin cá nhân trước khi mua hàng!');
        navigate('/profile');
        return;
      }

      const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/hoadon/cart`, {
        ma_hv: ma_hv,
        cart: cart
      }, config);

      if (response.data.success) {
        const orderSummary = cart.map(item => 
          `- ${item.ten_sp} x${item.quantity}: ${formatPrice(item.gia * item.quantity)}`
        ).join('\n');

        alert(`🎉 ${response.data.message}\n\nMã đơn hàng: ${response.data.data.ma_hd}\n\n${orderSummary}\n\nTổng tiền: ${formatPrice(getTotalPrice())}`);
        
        setCart([]);
        localStorage.removeItem('cart');
        setShowCart(false);
        fetchProducts();
        
        // Chuyển hướng đến trang đơn hàng sau khi đặt hàng thành công
        navigate('/orders');
      }
    } catch (error) {
      console.error('Lỗi đặt hàng:', error);
      alert('Đặt hàng thất bại: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Navbar */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/packages" className="flex items-center space-x-3">
              <div className="bg-orange-500 p-2 rounded-lg">
                <Dumbbell className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-gray-800">
                GYM<span className="text-orange-500">PRO</span>
              </span>
            </Link>

            <div className="flex items-center space-x-4">
              {user.username ? (
                <>
                  <Link
                    to="/packages"
                    className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-orange-500 transition-colors"
                  >
                    <Package className="w-5 h-5" />
                    <span className="hidden md:inline">Gói tập</span>
                  </Link>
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

      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-2">Cửa Hàng Sản Phẩm</h1>
          <p className="text-white/90">Khám phá các sản phẩm chất lượng cho hành trình fitness của bạn</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Search and Filter Bar */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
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

            {/* Sort and View Controls */}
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
            Hiển thị <span className="font-bold text-orange-500">{filteredProducts.length}</span> / {products.length} sản phẩm
          </div>
        </div>

        {/* Products Grid/List */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-4">
              <Package className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Không tìm thấy sản phẩm</h3>
            <p className="text-gray-500">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
          </div>
        ) : (
          <div className={viewMode === 'grid' 
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            : "space-y-4"
          }>
            {filteredProducts.map(product => viewMode === 'grid' ? (
              // Grid View
              <div
                key={product.ma_sp}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2"
              >
                {/* Product Image */}
                <div className="relative h-48 bg-gray-100 overflow-hidden">
                  {product.hinh_anh ? (
                    <img
                      src={product.hinh_anh}
                      alt={product.ten_sp}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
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
                  {/* Favorite Button */}
                  <button
                    onClick={() => toggleFavorite(product.ma_sp)}
                    className="absolute top-2 left-2 bg-white rounded-full p-2 shadow-md hover:scale-110 transition-transform"
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        favorites.includes(product.ma_sp)
                          ? 'fill-red-500 text-red-500'
                          : 'text-gray-400'
                      }`}
                    />
                  </button>
                </div>

                {/* Product Info */}
                <div className="p-5">
                  <h3 className="font-bold text-lg text-gray-800 mb-2 line-clamp-2 min-h-[3.5rem]">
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
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300"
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
                    {/* Favorite Button */}
                    <button
                      onClick={() => toggleFavorite(product.ma_sp)}
                      className="absolute top-2 left-2 bg-white rounded-full p-2 shadow-md hover:scale-110 transition-transform"
                    >
                      <Heart
                        className={`w-5 h-5 ${
                          favorites.includes(product.ma_sp)
                            ? 'fill-red-500 text-red-500'
                            : 'text-gray-400'
                        }`}
                      />
                    </button>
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
            ))}
          </div>
        )}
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
    </div>
  );
};

export default Products;
