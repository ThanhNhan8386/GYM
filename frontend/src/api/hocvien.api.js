import axiosClient from './axiosClient';

const hocvienAPI = {
  // Lấy tất cả học viên
  getAll: () => {
    return axiosClient.get('/hocvien');
  },

  // Lấy học viên theo mã
  getById: (ma_hv) => {
    return axiosClient.get(`/hocvien/${ma_hv}`);
  },

  // Lấy học viên với gói tập
  getWithPackage: (ma_hv) => {
    return axiosClient.get(`/hocvien/${ma_hv}/package`);
  },

  // Tìm kiếm học viên
  search: (keyword) => {
    return axiosClient.get(`/hocvien/search?keyword=${keyword}`);
  },

  // Thêm học viên mới
  create: (data) => {
    return axiosClient.post('/hocvien', data);
  },

  // Cập nhật học viên
  update: (ma_hv, data) => {
    return axiosClient.put(`/hocvien/${ma_hv}`, data);
  },

  // Xóa học viên
  delete: (ma_hv) => {
    return axiosClient.delete(`/hocvien/${ma_hv}`);
  },

  // Thống kê học viên
  getStatistics: () => {
    return axiosClient.get('/hocvien/statistics');
  },
};

export default hocvienAPI;
