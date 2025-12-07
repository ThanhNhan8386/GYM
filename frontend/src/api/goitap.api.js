import axiosClient from './axiosClient';

const goitapAPI = {
  getAll: () => axiosClient.get('/goitap'),
  getActive: () => axiosClient.get('/goitap/active'),
  getById: (ma_goi) => axiosClient.get(`/goitap/${ma_goi}`),
  search: (keyword) => axiosClient.get(`/goitap/search?keyword=${keyword}`),
  create: (data) => axiosClient.post('/goitap', data),
  update: (ma_goi, data) => axiosClient.put(`/goitap/${ma_goi}`, data),
  delete: (ma_goi) => axiosClient.delete(`/goitap/${ma_goi}`),
  getStatistics: () => axiosClient.get('/goitap/statistics'),
};

export default goitapAPI;
