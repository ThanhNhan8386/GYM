import React, { useState, useEffect } from 'react';
import { 
  Search, Plus, Edit, Trash2, X, Package, DollarSign, 
  AlertCircle, CheckCircle, TrendingUp, ShoppingCart, Box
} from 'lucide-react';
import axios from 'axios';

const SanPham = () => {
  const [sanPhams, setSanPhams] = useState([]);
  const [filteredSanPhams, setFilteredSanPhams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedSanPham, setSelectedSanPham] = useState(null);
  const [formData, setFormData] = useState({
    ten_sp: '',
    gia: '',
    ton_kho: '',
    mo_ta: '',
    hinh_anh: '',
    trang_thai: 'Còn hàng'
  });
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdateTime, setLastUpdateTime] = useState(new Date());
  const [newProducts, setNewProducts] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  // Auto-refresh mỗi 15 giây
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchDataSilently();
    }, 15000); // 15 giây

    return () => clearInterval(interval);
  }, [autoRefresh, sanPhams.length]);

  useEffect(() => {
    filterSanPhams();
  }, [searchTerm, sanPhams]);

  const fetchData = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/sanpham');
      if (response.data.success) {
        setSanPhams(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data im lặng
  const fetchDataSilently = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/sanpham');
      
      if (response.data.success) {
        const newData = response.data.data;
        const oldLength = sanPhams.length;
        const newLength = newData.length;
        
        if (newLength > oldLength) {
          const diff = newLength - oldLength;
          setNewProducts(diff);
          setTimeout(() => setNewProducts(0), 5000);
        }
        
        setSanPhams(newData);
        setLastUpdateTime(new Date());
      }
    } catch (error) {
      console.error('Error auto-refreshing:', error);
    }
  };

  const filterSanPhams = () => {
    if (!searchTerm) {
      setFilteredSanPhams(sanPhams);
      return;
    }

    const filtered = sanPhams.filter(sp =>
      sp.ten_sp?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sp.mo_ta?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sp.ma_sp?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredSanPhams(filtered);
  };

  const handleOpenModal = (mode, sanPham = null) => {
    setModalMode(mode);
    if (sanPham) {
      setSelectedSanPham(sanPham);
      if (mode === 'edit') {
        setFormData({
          ten_sp: sanPham.ten_sp,
          gia: sanPham.gia,
          ton_kho: sanPham.ton_kho,
          mo_ta: sanPham.mo_ta || '',
          hinh_anh: sanPham.hinh_anh || '',
          trang_thai: sanPham.trang_thai
        });
      }
    } else {
      setSelectedSanPham(null);
      setFormData({
        ten_sp: '',
        gia: '',
        ton_kho: '',
        mo_ta: '',
        hinh_anh: '',
        trang_thai: 'Còn hàng'
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedSanPham(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      if (modalMode === 'add') {
        await axios.post('http://localhost:5000/api/sanpham', formData, config);
        alert('Thêm sản phẩm thành công!');
      } else {
        await axios.put(`http://localhost:5000/api/sanpham/${selectedSanPham.ma_sp}`, formData, config);
        alert('Cập nhật sản phẩm thành công!');
      }
      
      fetchData();
      handleCloseModal();
    } catch (error) {
      alert('Lỗi: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDelete = async (ma_sp, ten_sp) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${ten_sp}"?`)) return;

    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      await axios.delete(`http://localhost:5000/api/sanpham/${ma_sp}`, config);
      alert('Xóa sản phẩm thành công!');
      fetchData();
    } catch (error) {
      alert('Lỗi: ' + (error.response?.data?.message || error.message));
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const getStockStatus = (tonKho) => {
    if (tonKho === 0) return { text: 'Hết hàng', color: 'bg-red-100 text-red-800' };
    if (tonKho <= 10) return { text: 'Sắp hết', color: 'bg-orange-100 text-orange-800' };
    return { text: 'Còn hàng', color: 'bg-green-100 text-green-800' };
  };

  const totalValue = sanPhams.reduce((sum, sp) => sum + (sp.gia * sp.ton_kho), 0);
  const lowStockCount = sanPhams.filter(sp => sp.ton_kho <= 10 && sp.ton_kho > 0).length;
  const outOfStockCount = sanPhams.filter(sp => sp.ton_kho === 0).length;

  return (
    <div>
      {/* Notification - Sản phẩm mới */}
      {newProducts > 0 && (
        <div className="fixed top-4 right-4 z-50 animate-slide-in">
          <div className="bg-blue-500 text-white px-6 py-4 rounded-lg shadow-2xl flex items-center space-x-3">
            <div className="bg-white/20 p-2 rounded-full">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold">Có {newProducts} sản phẩm mới!</p>
              <p className="text-sm text-blue-100">Danh sách đã được cập nhật</p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Quản lý Sản phẩm</h1>
            <p className="text-gray-600">Quản lý kho hàng và sản phẩm bán tại phòng gym</p>
          </div>
          
          {/* Auto-refresh toggle */}
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <p className="text-xs text-gray-500">Cập nhật lần cuối</p>
              <p className="text-sm font-medium text-gray-700">
                {lastUpdateTime.toLocaleTimeString('vi-VN')}
              </p>
            </div>
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                autoRefresh 
                  ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              <span className="text-sm">
                {autoRefresh ? 'Đang tự động cập nhật' : 'Tắt tự động cập nhật'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm mb-1">Tổng sản phẩm</p>
              <p className="text-3xl font-bold">{sanPhams.length}</p>
            </div>
            <Package className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm mb-1">Giá trị kho</p>
              <p className="text-2xl font-bold">{formatPrice(totalValue)}</p>
            </div>
            <DollarSign className="w-12 h-12 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm mb-1">Sắp hết hàng</p>
              <p className="text-3xl font-bold">{lowStockCount}</p>
            </div>
            <AlertCircle className="w-12 h-12 text-orange-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm mb-1">Hết hàng</p>
              <p className="text-3xl font-bold">{outOfStockCount}</p>
            </div>
            <Box className="w-12 h-12 text-red-200" />
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <button
            onClick={() => handleOpenModal('add')}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Thêm sản phẩm</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-gray-600">Đang tải dữ liệu...</p>
          </div>
        ) : filteredSanPhams.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Không tìm thấy sản phẩm nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Hình ảnh
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Mã SP
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Tên sản phẩm
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Giá
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Tồn kho
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Giá trị
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredSanPhams.map((sp) => {
                  const stockStatus = getStockStatus(sp.ton_kho);
                  
                  return (
                    <tr key={sp.ma_sp} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {sp.hinh_anh ? (
                          <img 
                            src={sp.hinh_anh} 
                            alt={sp.ten_sp}
                            className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/64?text=No+Image';
                            }}
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Package className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">{sp.ma_sp}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{sp.ten_sp}</div>
                          {sp.mo_ta && (
                            <div className="text-sm text-gray-500 truncate max-w-xs">{sp.mo_ta}</div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-orange-600">{formatPrice(sp.gia)}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-sm font-bold ${
                          sp.ton_kho === 0 ? 'text-red-600' : 
                          sp.ton_kho <= 10 ? 'text-orange-600' : 'text-green-600'
                        }`}>
                          {sp.ton_kho}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${stockStatus.color}`}>
                          {stockStatus.text}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">
                          {formatPrice(sp.gia * sp.ton_kho)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleOpenModal('edit', sp)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Sửa"
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(sp.ma_sp, sp.ten_sp)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Xóa"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-gray-800">
                {modalMode === 'add' ? 'Thêm sản phẩm mới' : 'Chỉnh sửa sản phẩm'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tên sản phẩm <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="ten_sp"
                    value={formData.ten_sp}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="Nhập tên sản phẩm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Giá <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="gia"
                      value={formData.gia}
                      onChange={handleInputChange}
                      required
                      min="0"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      placeholder="0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tồn kho <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="ton_kho"
                      value={formData.ton_kho}
                      onChange={handleInputChange}
                      required
                      min="0"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL Hình ảnh
                  </label>
                  <input
                    type="url"
                    name="hinh_anh"
                    value={formData.hinh_anh}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="https://example.com/image.jpg"
                  />
                  {formData.hinh_anh && (
                    <div className="mt-3">
                      <p className="text-xs text-gray-500 mb-2">Xem trước:</p>
                      <img 
                        src={formData.hinh_anh} 
                        alt="Preview" 
                        className="w-32 h-32 object-cover rounded-lg border-2 border-gray-200"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/150?text=Invalid+URL';
                        }}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Trạng thái
                  </label>
                  <select
                    name="trang_thai"
                    value={formData.trang_thai}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="Còn hàng">Còn hàng</option>
                    <option value="Hết hàng">Hết hàng</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mô tả
                  </label>
                  <textarea
                    name="mo_ta"
                    value={formData.mo_ta}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="Nhập mô tả sản phẩm (tùy chọn)"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
                >
                  {modalMode === 'add' ? 'Thêm sản phẩm' : 'Cập nhật'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SanPham;
