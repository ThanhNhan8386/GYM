import React, { useState, useEffect } from 'react';
import { 
  Search, Plus, Edit, Trash2, Eye, X, 
  Package, DollarSign, Clock, Tag, Download
} from 'lucide-react';
import axios from 'axios';

const GoiTap = () => {
  const [goiTaps, setGoiTaps] = useState([]);
  const [filteredGoiTaps, setFilteredGoiTaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedGoiTap, setSelectedGoiTap] = useState(null);
  const [formData, setFormData] = useState({
    ten_goi: '',
    thoi_han: '',
    gia: '',
    mo_ta: '',
    uu_dai: '',
    trang_thai: 'Đang bán'
  });

  useEffect(() => {
    fetchGoiTaps();
  }, []);

  useEffect(() => {
    filterGoiTaps();
  }, [searchTerm, goiTaps]);

  const fetchGoiTaps = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/goitap');
      if (response.data.success) {
        setGoiTaps(response.data.data);
        setFilteredGoiTaps(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching gói tập:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterGoiTaps = () => {
    if (!searchTerm) {
      setFilteredGoiTaps(goiTaps);
      return;
    }

    const filtered = goiTaps.filter(gt =>
      gt.ten_goi?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      gt.mo_ta?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredGoiTaps(filtered);
  };

  const handleOpenModal = (mode, goiTap = null) => {
    setModalMode(mode);
    if (goiTap) {
      setSelectedGoiTap(goiTap);
      setFormData({
        ten_goi: goiTap.ten_goi || '',
        thoi_han: goiTap.thoi_han || '',
        gia: goiTap.gia || '',
        mo_ta: goiTap.mo_ta || '',
        uu_dai: goiTap.uu_dai || '',
        trang_thai: goiTap.trang_thai || 'Đang bán'
      });
    } else {
      setSelectedGoiTap(null);
      setFormData({
        ten_goi: '',
        thoi_han: '',
        gia: '',
        mo_ta: '',
        uu_dai: '',
        trang_thai: 'Đang bán'
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedGoiTap(null);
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
        await axios.post('http://localhost:5000/api/goitap', formData, config);
        alert('Thêm gói tập thành công!');
      } else if (modalMode === 'edit') {
        await axios.put(`http://localhost:5000/api/goitap/${selectedGoiTap.ma_goi}`, formData, config);
        alert('Cập nhật gói tập thành công!');
      }
      
      fetchGoiTaps();
      handleCloseModal();
    } catch (error) {
      alert('Lỗi: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDelete = async (ma_goi) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa gói tập này?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/goitap/${ma_goi}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Xóa gói tập thành công!');
      fetchGoiTaps();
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

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Quản lý Gói tập</h1>
        <p className="text-gray-600">Quản lý các gói tập và dịch vụ của phòng gym</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm mb-1">Tổng gói tập</p>
              <p className="text-3xl font-bold">{goiTaps.length}</p>
            </div>
            <Package className="w-12 h-12 text-purple-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm mb-1">Đang bán</p>
              <p className="text-3xl font-bold">
                {goiTaps.filter(gt => gt.trang_thai === 'Đang bán').length}
              </p>
            </div>
            <Tag className="w-12 h-12 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm mb-1">Giá thấp nhất</p>
              <p className="text-2xl font-bold">
                {goiTaps.length > 0 ? formatPrice(Math.min(...goiTaps.map(gt => gt.gia))) : '0đ'}
              </p>
            </div>
            <DollarSign className="w-12 h-12 text-orange-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm mb-1">Giá cao nhất</p>
              <p className="text-2xl font-bold">
                {goiTaps.length > 0 ? formatPrice(Math.max(...goiTaps.map(gt => gt.gia))) : '0đ'}
              </p>
            </div>
            <DollarSign className="w-12 h-12 text-blue-200" />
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
              placeholder="Tìm kiếm theo tên gói, mô tả..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handleOpenModal('add')}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-medium transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>Thêm gói tập</span>
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors">
              <Download className="w-5 h-5" />
              <span className="hidden md:inline">Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
            <p className="mt-4 text-gray-600">Đang tải dữ liệu...</p>
          </div>
        ) : filteredGoiTaps.length === 0 ? (
          <div className="col-span-full p-12 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Không tìm thấy gói tập nào</p>
          </div>
        ) : (
          filteredGoiTaps.map((gt) => (
            <div
              key={gt.ma_goi}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
            >
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6 text-white">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-2xl font-bold">{gt.ten_goi}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    gt.trang_thai === 'Đang bán'
                      ? 'bg-green-400 text-green-900'
                      : 'bg-gray-400 text-gray-900'
                  }`}>
                    {gt.trang_thai}
                  </span>
                </div>
                <div className="flex items-baseline">
                  <span className="text-4xl font-bold">{formatPrice(gt.gia)}</span>
                </div>
              </div>

              <div className="p-6">
                <div className="space-y-3 mb-6">
                  <div className="flex items-center text-gray-600">
                    <Clock className="w-5 h-5 mr-3 text-purple-500" />
                    <span><strong>{gt.thoi_han}</strong> ngày</span>
                  </div>
                  {gt.uu_dai && (
                    <div className="flex items-start text-gray-600">
                      <Tag className="w-5 h-5 mr-3 text-purple-500 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{gt.uu_dai}</span>
                    </div>
                  )}
                  {gt.mo_ta && (
                    <p className="text-gray-600 text-sm mt-3">{gt.mo_ta}</p>
                  )}
                </div>

                <div className="flex items-center justify-end space-x-2 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => handleOpenModal('view', gt)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Xem chi tiết"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleOpenModal('edit', gt)}
                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    title="Chỉnh sửa"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(gt.ma_goi)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Xóa"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-gray-800">
                {modalMode === 'add' ? 'Thêm gói tập mới' : modalMode === 'edit' ? 'Chỉnh sửa gói tập' : 'Chi tiết gói tập'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            {modalMode === 'view' ? (
              <div className="p-6">
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-500">Mã gói</p>
                    <p className="font-medium text-lg">{selectedGoiTap?.ma_goi}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tên gói</p>
                    <p className="font-medium text-lg">{selectedGoiTap?.ten_goi}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Thời hạn</p>
                      <p className="font-medium">{selectedGoiTap?.thoi_han} ngày</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Giá</p>
                      <p className="font-medium text-purple-600">{formatPrice(selectedGoiTap?.gia)}</p>
                    </div>
                  </div>
                  {selectedGoiTap?.mo_ta && (
                    <div>
                      <p className="text-sm text-gray-500">Mô tả</p>
                      <p className="font-medium">{selectedGoiTap.mo_ta}</p>
                    </div>
                  )}
                  {selectedGoiTap?.uu_dai && (
                    <div>
                      <p className="text-sm text-gray-500">Ưu đãi</p>
                      <p className="font-medium">{selectedGoiTap.uu_dai}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-gray-500">Trạng thái</p>
                    <span className={`px-3 py-1 inline-flex text-xs font-semibold rounded-full ${
                      selectedGoiTap?.trang_thai === 'Đang bán'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {selectedGoiTap?.trang_thai}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6">
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tên gói tập <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        name="ten_goi"
                        value={formData.ten_goi}
                        onChange={handleInputChange}
                        required
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                        placeholder="VD: Gói 1 tháng"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Thời hạn (ngày) <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="number"
                          name="thoi_han"
                          value={formData.thoi_han}
                          onChange={handleInputChange}
                          required
                          min="1"
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                          placeholder="30"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Giá (VNĐ) <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="number"
                          name="gia"
                          value={formData.gia}
                          onChange={handleInputChange}
                          required
                          min="0"
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                          placeholder="500000"
                        />
                      </div>
                    </div>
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
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                      placeholder="Mô tả chi tiết về gói tập"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ưu đãi
                    </label>
                    <div className="relative">
                      <Tag className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                      <textarea
                        name="uu_dai"
                        value={formData.uu_dai}
                        onChange={handleInputChange}
                        rows="2"
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                        placeholder="VD: Tặng 1 buổi PT miễn phí"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Trạng thái
                    </label>
                    <select
                      name="trang_thai"
                      value={formData.trang_thai}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    >
                      <option value="Đang bán">Đang bán</option>
                      <option value="Ngừng bán">Ngừng bán</option>
                    </select>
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
                    className="px-6 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-medium transition-colors"
                  >
                    {modalMode === 'add' ? 'Thêm gói tập' : 'Cập nhật'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GoiTap;
