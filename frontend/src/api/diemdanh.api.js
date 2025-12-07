import axiosClient from './axiosClient';

const diemdanhAPI = {
  getAll: () => axiosClient.get('/diemdanh'),
  getByDate: (date) => axiosClient.get(`/diemdanh/by-date?date=${date}`),
  getByHocVien: (ma_hv, start_date, end_date) => 
    axiosClient.get(`/diemdanh/hocvien/${ma_hv}?start_date=${start_date}&end_date=${end_date}`),
  checkInByBarcode: (ma_barcode) => axiosClient.post('/diemdanh/checkin', { ma_barcode }),
  create: (data) => axiosClient.post('/diemdanh', data),
  delete: (ma_diemdanh) => axiosClient.delete(`/diemdanh/${ma_diemdanh}`),
  getStatistics: (start_date, end_date) => 
    axiosClient.get(`/diemdanh/statistics?start_date=${start_date}&end_date=${end_date}`),
};

export default diemdanhAPI;
