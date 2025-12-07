import axiosClient from './axiosClient';

const thongkeAPI = {
  getDashboard: () => axiosClient.get('/thongke/dashboard'),
  getRevenueByMonth: (year) => axiosClient.get(`/thongke/revenue-by-month?year=${year}`),
  getNewMembersByMonth: (year) => axiosClient.get(`/thongke/new-members-by-month?year=${year}`),
  getCheckInsByMonth: (year) => axiosClient.get(`/thongke/checkins-by-month?year=${year}`),
  getTopProducts: (limit = 10) => axiosClient.get(`/thongke/top-products?limit=${limit}`),
  getReport: (start_date, end_date) => 
    axiosClient.get(`/thongke/report?start_date=${start_date}&end_date=${end_date}`),
};

export default thongkeAPI;
