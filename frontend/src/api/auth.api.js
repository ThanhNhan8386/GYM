import axiosClient from './axiosClient';

const authAPI = {
  // Đăng nhập
  login: (username, password) => {
    return axiosClient.post('/auth/login', { username, password });
  },

  // Đăng ký
  register: (data) => {
    return axiosClient.post('/auth/register', data);
  },

  // Đổi mật khẩu
  changePassword: (old_password, new_password) => {
    return axiosClient.post('/auth/change-password', { old_password, new_password });
  },

  // Lấy thông tin user hiện tại
  getMe: () => {
    return axiosClient.get('/auth/me');
  },
};

export default authAPI;
