import React, { useState, useEffect } from 'react';
import { 
  Search, Plus, Edit, Trash2, Eye, X, 
  User, Mail, Phone, Calendar, MapPin, CreditCard,
  Filter, Download, Upload
} from 'lucide-react';
import axios from 'axios';

const HocVien = () => {
  const [hocViens, setHocViens] = useState([]);
  const [filteredHocViens, setFilteredHocViens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleted, setShowDeleted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add', 'edit', 'view'
  const [selectedHocVien, setSelectedHocVien] = useState(null);
  const [formData, setFormData] = useState({
    ma_hv: '',
    ten_hv: '',
    ngay_sinh: '',
    gioi_tinh: 'Nam',
    sdt: '',
    email: '',
    dia_chi: '',
    ma_barcode: '',
    trang_thai: 'Hoạt động'
  });

  useEffect(() => {
    fetchHocViens();
  }, []);

  useEffect(() => {
    filterHocViens();
  }, [searchTerm, hocViens, showDeleted]);

  const fetchHocViens = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/hocvien');
      if (response.data.success) {
        setHocViens(response.data.data);
        setFilteredHocViens(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching học viên:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterHocViens = () => {
    // Lọc theo trạng thái đã xóa
    let filtered = showDeleted 
      ? hocViens 
      : hocViens.filter(hv => hv.trang_thai !== 'Đã xóa');
    
    // Áp dụng search nếu có
    if (searchTerm) {
      filtered = filtered.filter(hv =>
        hv.ten_hv?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hv.ma_hv?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hv.sdt?.includes(searchTerm) ||
        hv.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredHocViens(filtered);
  };

  const handleOpenModal = (mode, hocVien = null) => {
    setModalMode(mode);
    if (hocVien) {
      setSelectedHocVien(hocVien);
      setFormData({
        ma_hv: hocVien.ma_hv || '',
        ten_hv: hocVien.ten_hv || '',
        ngay_sinh: hocVien.ngay_sinh ? hocVien.ngay_sinh.split('T')[0] : '',
        gioi_tinh: hocVien.gioi_tinh || 'Nam',
        sdt: hocVien.sdt || '',
        email: hocVien.email || '',
        dia_chi: hocVien.dia_chi || '',
        ma_barcode: hocVien.ma_barcode || '',
        trang_thai: hocVien.trang_thai || 'Hoạt động'
      });
    } else {
      setSelectedHocVien(null);
      setFormData({
        ma_hv: '',
        ten_hv: '',
        ngay_sinh: '',
        gioi_tinh: 'Nam',
        sdt: '',
        email: '',
        dia_chi: '',
        ma_barcode: '',
        trang_thai: 'Hoạt động'
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedHocVien(null);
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
        await axios.post('http://localhost:5000/api/hocvien', formData, config);
        alert('Thêm học viên thành công!');
      } else if (modalMode === 'edit') {
        await axios.put(`http://localhost:5000/api/hocvien/${selectedHocVien.ma_hv}`, formData, config);
        alert('Cập nhật học viên thành công!');
      }
      
      fetchHocViens();
      handleCloseModal();
    } catch (error) {
      alert('Lỗi: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDelete = async (ma_hv) => {
    const confirmMessage = 'Bạn có chắc chắn muốn xóa học viên này?\n\n' +
      '⚠️ Lưu ý:\n' +
      '- Nếu học viên có đăng ký gói hoặc hóa đơn, sẽ chỉ vô hiệu hóa (không xóa hẳn)\n' +
      '- Nếu không có dữ liệu liên quan, sẽ xóa hoàn toàn khỏi hệ thống';
    
    if (!window.confirm(confirmMessage)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(`http://localhost:5000/api/hocvien/${ma_hv}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Hiển thị thông báo từ server
      alert(response.data.message || 'Xóa học viên thành công!');
      fetchHocViens();
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      alert('❌ Lỗi: ' + errorMessage);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Quản lý Học viên</h1>
        <p className="text-gray-600">Quản lý thông tin học viên và thành viên</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm mb-1">Tổng học viên</p>
              <p className="text-3xl font-bold">{hocViens.length}</p>
            </div>
            <User className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm mb-1">Đang hoạt động</p>
              <p className="text-3xl font-bold">
                {hocViens.filter(hv => hv.trang_thai === 'Hoạt động').length}
              </p>
            </div>
            <User className="w-12 h-12 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm mb-1">Tạm ngưng</p>
              <p className="text-3xl font-bold">
                {hocViens.filter(hv => hv.trang_thai === 'Tạm ngưng').length}
              </p>
            </div>
            <User className="w-12 h-12 text-orange-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm mb-1">Mới tháng này</p>
              <p className="text-3xl font-bold">
                {hocViens.filter(hv => {
                  const created = new Date(hv.ngay_dang_ky);
                  const now = new Date();
                  return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
                }).length}
              </p>
            </div>
            <User className="w-12 h-12 text-purple-200" />
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Tìm kiếm theo tên, mã, SĐT, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowDeleted(!showDeleted)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                showDeleted 
                  ? 'bg-gray-500 hover:bg-gray-600 text-white' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
              title={showDeleted ? 'Ẩn học viên đã xóa' : 'Hiển thị học viên đã xóa'}
            >
              <Eye className="w-5 h-5" />
              <span className="hidden md:inline">{showDeleted ? 'Ẩn đã xóa' : 'Hiện đã xóa'}</span>
            </button>
            <button
              onClick={() => handleOpenModal('add')}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>Thêm học viên</span>
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors">
              <Download className="w-5 h-5" />
              <span className="hidden md:inline">Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-gray-600">Đang tải dữ liệu...</p>
          </div>
        ) : filteredHocViens.length === 0 ? (
          <div className="p-12 text-center">
            <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Không tìm thấy học viên nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Mã HV
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Họ tên
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Giới tính
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    SĐT
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredHocViens.map((hv) => (
                  <tr key={hv.ma_hv} className={`hover:bg-gray-50 transition-colors ${
                    hv.trang_thai === 'Đã xóa' ? 'bg-gray-50 opacity-60' : ''
                  }`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">{hv.ma_hv}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold mr-3">
                          {hv.ten_hv?.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{hv.ten_hv}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600">{hv.gioi_tinh}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600">{hv.sdt}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600">{hv.email}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        hv.trang_thai === 'Hoạt động'
                          ? 'bg-green-100 text-green-800'
                          : hv.trang_thai === 'Đã xóa'
                          ? 'bg-gray-100 text-gray-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {hv.trang_thai}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleOpenModal('view', hv)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Xem chi tiết"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleOpenModal('edit', hv)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Chỉnh sửa"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(hv.ma_hv)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Xóa"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-gray-800">
                {modalMode === 'add' ? 'Thêm học viên mới' : modalMode === 'edit' ? 'Chỉnh sửa học viên' : 'Chi tiết học viên'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Tên học viên */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Họ và tên <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      name="ten_hv"
                      value={formData.ten_hv}
                      onChange={handleInputChange}
                      disabled={modalMode === 'view'}
                      required
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
                      placeholder="Nhập họ và tên"
                    />
                  </div>
                </div>

                {/* Ngày sinh */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ngày sinh
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="date"
                      name="ngay_sinh"
                      value={formData.ngay_sinh}
                      onChange={handleInputChange}
                      disabled={modalMode === 'view'}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
                    />
                  </div>
                </div>

                {/* Giới tính */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Giới tính
                  </label>
                  <select
                    name="gioi_tinh"
                    value={formData.gioi_tinh}
                    onChange={handleInputChange}
                    disabled={modalMode === 'view'}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
                  >
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                  </select>
                </div>

                {/* SĐT */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Số điện thoại <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="tel"
                      name="sdt"
                      value={formData.sdt}
                      onChange={handleInputChange}
                      disabled={modalMode === 'view'}
                      required
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
                      placeholder="0901234567"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      disabled={modalMode === 'view'}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
                      placeholder="email@example.com"
                    />
                  </div>
                </div>

                {/* Địa chỉ */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Địa chỉ
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                    <textarea
                      name="dia_chi"
                      value={formData.dia_chi}
                      onChange={handleInputChange}
                      disabled={modalMode === 'view'}
                      rows="3"
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
                      placeholder="Nhập địa chỉ"
                    />
                  </div>
                </div>

                {/* Trạng thái */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Trạng thái
                  </label>
                  <select
                    name="trang_thai"
                    value={formData.trang_thai}
                    onChange={handleInputChange}
                    disabled={modalMode === 'view'}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
                  >
                    <option value="Hoạt động">Hoạt động</option>
                    <option value="Tạm ngưng">Tạm ngưng</option>
                  </select>
                </div>
              </div>

              {/* Modal Footer */}
              {modalMode !== 'view' && (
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
                    {modalMode === 'add' ? 'Thêm học viên' : 'Cập nhật'}
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HocVien;
