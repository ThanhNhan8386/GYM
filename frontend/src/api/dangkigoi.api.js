import axiosClient from './axiosClient';

const dangkigoiAPI = {
  getAll: () => axiosClient.get('/dangkigoi'),
  getById: (ma_dang_ky) => axiosClient.get(`/dangkigoi/${ma_dang_ky}`),
  getByHocVien: (ma_hv) => axiosClient.get(`/dangkigoi/hocvien/${ma_hv}`),
  getExpiringSoon: (days = 7) => axiosClient.get(`/dangkigoi/expiring-soon?days=${days}`),
  getExpired: () => axiosClient.get('/dangkigoi/expired'),
  create: (data) => axiosClient.post('/dangkigoi', data),
  extend: (data) => axiosClient.post('/dangkigoi/extend', data),
  cancel: (ma_dang_ky, ghi_chu) => axiosClient.put(`/dangkigoi/${ma_dang_ky}/cancel`, { ghi_chu }),
};

export default dangkigoiAPI;
