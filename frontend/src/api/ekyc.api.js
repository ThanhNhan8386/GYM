import axiosClient from './axiosClient';

const ekycApi = {
  initSession: async () => {
    return await axiosClient.post('/ekyc/init');
  },

  getStatus: async () => {
    return await axiosClient.get('/ekyc/status');
  },

  performOCR: async (sessionId, frontImage, backImage) => {
    const formData = new FormData();
    formData.append('sessionId', sessionId);
    formData.append('frontImage', frontImage);
    formData.append('backImage', backImage);

    return await axiosClient.post('/ekyc/ocr', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  performFaceLiveness: async (sessionId, selfieImage) => {
    const formData = new FormData();
    formData.append('sessionId', sessionId);
    formData.append('selfieImage', selfieImage);

    return await axiosClient.post('/ekyc/face-liveness', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  getSessionDetails: async () => {
    return await axiosClient.get('/ekyc/session');
  },

  verifyCompletion: async (userId) => {
    return await axiosClient.post('/ekyc/verify-completion', { userId });
  },
};

export default ekycApi;
