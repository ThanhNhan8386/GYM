import React, { useState, useEffect } from 'react';
import { 
  Search, Plus, Edit, Trash2, Eye, X, 
  User, Mail, Phone, Calendar, MapPin, DollarSign,
  Briefcase, Download
} from 'lucide-react';
import axios from 'axios';

const NhanVien = () => {
  const [nhanViens, setNhanViens] = useState([]);
  const [filteredNhanViens, setFilteredNhanViens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedNhanVien, setSelectedNhanVien] = useState(null);
  const [formData, setFormData] = useState({
    ma_nv: '',
    ten_nv: '',
    chuc_vu: 'Nhân viên',
    ngay_sinh: '',
    gioi_tinh: 'Nam',
    sdt: '',
    email: '',
    dia_chi: '',
    luong: '',
    trang_thai: 'Đang làm'
  });

  useEffect(() => {
    fetchNhanViens();
  }, []);

  useEffect(() => {
    filterNhanViens();
  }, [searchTerm, nhanViens]);

  const fetchNhanViens = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/nhanvien');
      if (response.data.success) {
        setNhanViens(response.data.data);
        setFilteredNhanViens(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching nhân viên:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterNhanViens = () => {
    if (!searchTerm) {
      setFilteredNhanViens(nhanViens);
      return;
    }

    const filtered = nhanViens.filter(nv =>
      nv.ten_nv?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      nv.ma_nv?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      nv.sdt?.includes(searchTerm) ||
      nv.chuc_vu?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredNhanViens(filtered);
  };

  const handleOpenModal = (mode, nhanVien = null) => {
    setModalMode(mode);
    if (nhanVien) {
      setSelectedNhanVien(nhanVien);
      setFormData({
        ma_nv: nhanVien.ma_nv || '',
        ten_nv: nhanVien.ten_nv || '',
        chuc_vu: nhanVien.chuc_vu || 'Nhân viên',
        ngay_sinh: nhanVien.ngay_sinh ? nhanVien.ngay_sinh.split('T')[0] : '',
        gioi_tinh: nhanVien.gioi_tinh || 'Nam',
        sdt: nhanVien.sdt || '',
        email: nhanVien.email || '',
        dia_chi: nhanVien.dia_chi || '',
        luong: nhanVien.luong || '',
        trang_thai: nhanVien.trang_thai || 'Đang làm'
      });
    } else {
      setSelectedNhanVien(null);
      setFormData({
        ma_nv: '',
        ten_nv: '',
        chuc_vu: 'Nhân viên',
        ngay_sinh: '',
        gioi_tinh: 'Nam',
        sdt: '',
        email: '',
        dia_chi: '',
        luong: '',
        trang_thai: 'Đang làm'
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedNhanVien(null);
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
        await axios.post('http://localhost:5000/api/nhanvien', formData, config);
        alert('Thêm nhân viên thành công!');
      } else if (modalMode === 'edit') {
        await axios.put(`http://localhost:5000/api/nhanvien/${selectedNhanVien.ma_nv}`, formData, config);
        alert('Cập nhật nhân viên thành công!');
      }
      
      fetchNhanViens();
      handleCloseModal();
    } catch (error) {
      alert('Lỗi: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDelete = async (ma_nv) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa nhân viên này?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/nhanvien/${ma_nv}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Xóa nhân viên thành công!');
      fetchNhanViens();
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

  const getChucVuColor = (chucVu) => {
    const colors = {
      'Quản lý': 'bg-purple-100 text-purple-800',
      'Huấn luyện viên': 'bg-blue-100 text-blue-800',
      'Lễ tân': 'bg-green-100 text-green-800',
      'Nhân viên bán hàng': 'bg-orange-100 text-orange-800',
      'Nhân viên': 'bg-gray-100 text-gray-800'
    };
    return colors[chucVu] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Quản lý Nhân viên</h1>
        <p className="text-gray-600">Quản lý thông tin nhân viên và phân công công việc</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-100 text-sm mb-1">Tổng nhân viên</p>
              <p className="text-3xl font-bold">{nhanViens.length}</p>
            </div>
            <User className="w-12 h-12 text-indigo-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm mb-1">Đang làm việc</p>
              <p className="text-3xl font-bold">
                {nhanViens.filter(nv => nv.trang_thai === 'Đang làm').length}
              </p>
            </div>
            <Briefcase className="w-12 h-12 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm mb-1">Huấn luyện viên</p>
              <p className="text-3xl font-bold">
                {nhanViens.filter(nv => nv.chuc_vu === 'Huấn luyện viên').length}
              </p>
            </div>
            <User className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm mb-1">Tổng lương</p>
              <p className="text-2xl font-bold">
                {formatPrice(nhanViens.reduce((sum, nv) => sum + (parseFloat(nv.luong) || 0), 0))}
              </p>
            </div>
            <DollarSign className="w-12 h-12 text-orange-200" />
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
              placeholder="Tìm kiếm theo tên, mã, chức vụ, SĐT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handleOpenModal('add')}
              className="flex items-center space-x-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg font-medium transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>Thêm nhân viên</span>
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
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
            <p className="mt-4 text-gray-600">Đang tải dữ liệu...</p>
          </div>
        ) : filteredNhanViens.length === 0 ? (
          <div className="p-12 text-center">
            <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Không tìm thấy nhân viên nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Mã NV
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Họ tên
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Chức vụ
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    SĐT
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Lương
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
                {filteredNhanViens.map((nv) => (
                  <tr key={nv.ma_nv} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">{nv.ma_nv}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-semibold mr-3">
                          {nv.ten_nv?.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{nv.ten_nv}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getChucVuColor(nv.chuc_vu)}`}>
                        {nv.chuc_vu}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600">{nv.sdt}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">{formatPrice(nv.luong)}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        nv.trang_thai === 'Đang làm'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {nv.trang_thai}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleOpenModal('view', nv)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Xem chi tiết"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleOpenModal('edit', nv)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Chỉnh sửa"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(nv.ma_nv)}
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
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-gray-800">
                {modalMode === 'add' ? 'Thêm nhân viên mới' : modalMode === 'edit' ? 'Chỉnh sửa nhân viên' : 'Chi tiết nhân viên'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Họ và tên <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      name="ten_nv"
                      value={formData.ten_nv}
                      onChange={handleInputChange}
                      disabled={modalMode === 'view'}
                      required
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none disabled:bg-gray-100"
                      placeholder="Nhập họ và tên"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Chức vụ <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <select
                      name="chuc_vu"
                      value={formData.chuc_vu}
                      onChange={handleInputChange}
                      disabled={modalMode === 'view'}
                      required
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none disabled:bg-gray-100"
                    >
                      <option value="Quản lý">Quản lý</option>
                      <option value="Huấn luyện viên">Huấn luyện viên</option>
                      <option value="Lễ tân">Lễ tân</option>
                      <option value="Nhân viên bán hàng">Nhân viên bán hàng</option>
                      <option value="Nhân viên">Nhân viên</option>
                    </select>
                  </div>
                </div>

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
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none disabled:bg-gray-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Giới tính
                  </label>
                  <select
                    name="gioi_tinh"
                    value={formData.gioi_tinh}
                    onChange={handleInputChange}
                    disabled={modalMode === 'view'}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none disabled:bg-gray-100"
                  >
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                  </select>
                </div>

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
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none disabled:bg-gray-100"
                      placeholder="0901234567"
                    />
                  </div>
                </div>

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
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none disabled:bg-gray-100"
                      placeholder="email@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Lương <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="number"
                      name="luong"
                      value={formData.luong}
                      onChange={handleInputChange}
                      disabled={modalMode === 'view'}
                      required
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none disabled:bg-gray-100"
                      placeholder="8000000"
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
                    disabled={modalMode === 'view'}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none disabled:bg-gray-100"
                  >
                    <option value="Đang làm">Đang làm</option>
                    <option value="Nghỉ việc">Nghỉ việc</option>
                  </select>
                </div>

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
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none disabled:bg-gray-100"
                      placeholder="Nhập địa chỉ"
                    />
                  </div>
                </div>
              </div>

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
                    className="px-6 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg font-medium transition-colors"
                  >
                    {modalMode === 'add' ? 'Thêm nhân viên' : 'Cập nhật'}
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

export default NhanVien;
