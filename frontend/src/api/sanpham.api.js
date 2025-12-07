import axiosClient from './axiosClient';

const sanphamAPI = {
  getAll: () => axiosClient.get('/sanpham'),
  getAvailable: () => axiosClient.get('/sanpham/available'),
  getById: (ma_sp) => axiosClient.get(`/sanpham/${ma_sp}`),
  search: (keyword) => axiosClient.get(`/sanpham/search?keyword=${keyword}`),
  getLowStock: (threshold = 10) => axiosClient.get(`/sanpham/low-stock?threshold=${threshold}`),
  getBestSellers: (limit = 10) => axiosClient.get(`/sanpham/best-sellers?limit=${limit}`),
  create: (data) => axiosClient.post('/sanpham', data),
  update: (ma_sp, data) => axiosClient.put(`/sanpham/${ma_sp}`, data),
  delete: (ma_sp) => axiosClient.delete(`/sanpham/${ma_sp}`),
};

export default sanphamAPI;
