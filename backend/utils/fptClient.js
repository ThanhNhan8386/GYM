const axios = require('axios');
const FormData = require('form-data');
const { logError } = require('../models/ekyc.model');

class FptEkycClient {
  constructor() {
    this.baseUrl = process.env.FPT_EKYC_BASE_URL || 'https://web-ekyc-uat.fpt.ai/api/v1';
    this.apiKey = process.env.FPT_EKYC_API_KEY;
    this.deviceType = process.env.FPT_EKYC_DEVICE_TYPE || 'web-sdk';
    this.lang = process.env.FPT_EKYC_LANG || 'vi';
    this.timeout = parseInt(process.env.FPT_EKYC_TIMEOUT) || 30000;
  }

  getHeaders(sessionId = null, additionalHeaders = {}) {
    const headers = {
      'api-key': this.apiKey,
      'device-type': this.deviceType,
      'lang': this.lang,
      ...additionalHeaders,
    };

    if (sessionId) {
      headers['session-id'] = sessionId;
    }

    return headers;
  }

  async initSession(clientUuid, onlyEngine = null) {
    const endpoint = `${this.baseUrl}/session/init`;
    const headers = this.getHeaders();

    if (onlyEngine) {
      headers['only-engine'] = onlyEngine;
    }

    try {
      const response = await axios.post(
        endpoint,
        { client_uuid: clientUuid },
        { headers, timeout: this.timeout }
      );

      return {
        success: true,
        sessionId: response.data['session-id'],
        rawResponse: response.data,
      };
    } catch (error) {
      const errorInfo = this.parseError(error, endpoint, headers, { client_uuid: clientUuid });
      
      return {
        success: false,
        ...errorInfo,
      };
    }
  }

  async performOCR(sessionId, frontImage, backImage) {
    const endpoint = `${this.baseUrl}/ocr`;
    const headers = this.getHeaders(sessionId, {
      'document-type': 'idr',
      'lang': 'vi',
    });

    const form = new FormData();
    form.append('files', frontImage.buffer, {
      filename: frontImage.originalname || 'front.jpg',
      contentType: frontImage.mimetype,
    });
    form.append('files', backImage.buffer, {
      filename: backImage.originalname || 'back.jpg',
      contentType: backImage.mimetype,
    });

    try {
      const response = await axios.post(endpoint, form, {
        headers: {
          ...headers,
          ...form.getHeaders(),
        },
        timeout: this.timeout,
      });

      return {
        success: true,
        rawResponse: response.data,
      };
    } catch (error) {
      const errorInfo = this.parseError(error, endpoint, headers, 'multipart/form-data (images)');
      
      return {
        success: false,
        ...errorInfo,
      };
    }
  }

  async performFaceLiveness(sessionId, selfieImage) {
    const endpoint = `${this.baseUrl}/face/liveness`;
    const headers = this.getHeaders(sessionId, {
      'auto': 'False',
      'lang': 'vi',
    });

    const form = new FormData();
    form.append('selfies', selfieImage.buffer, {
      filename: selfieImage.originalname || 'selfie.jpg',
      contentType: selfieImage.mimetype,
    });

    try {
      const response = await axios.post(endpoint, form, {
        headers: {
          ...headers,
          ...form.getHeaders(),
        },
        timeout: this.timeout,
      });

      return {
        success: true,
        rawResponse: response.data,
      };
    } catch (error) {
      const errorInfo = this.parseError(error, endpoint, headers, 'multipart/form-data (selfie)');
      
      return {
        success: false,
        ...errorInfo,
      };
    }
  }

  async performFaceMatch(sessionId, selfieImage) {
    const endpoint = `${this.baseUrl}/face/match`;
    const headers = this.getHeaders(sessionId);

    const form = new FormData();
    form.append('selfies', selfieImage.buffer, {
      filename: selfieImage.originalname || 'selfie.jpg',
      contentType: selfieImage.mimetype,
    });

    try {
      const response = await axios.post(endpoint, form, {
        headers: {
          ...headers,
          ...form.getHeaders(),
        },
        timeout: this.timeout,
      });

      return {
        success: true,
        rawResponse: response.data,
      };
    } catch (error) {
      const errorInfo = this.parseError(error, endpoint, headers, 'multipart/form-data (selfie)');
      
      return {
        success: false,
        ...errorInfo,
      };
    }
  }

  parseError(error, endpoint, headers, requestBody) {
    let httpCode = null;
    let errorCode = null;
    let errorMessage = error.message;
    let isTimeout = false;

    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      isTimeout = true;
      errorMessage = 'Request timeout - FPT eKYC service không phản hồi';
    } else if (error.response) {
      httpCode = error.response.status;
      const responseData = error.response.data;

      if (responseData) {
        errorCode = responseData.errorCode || responseData.code;
        errorMessage = responseData.errorMessage || responseData.message || error.message;
      }
    }

    return {
      httpCode,
      errorCode,
      errorMessage,
      isTimeout,
      endpoint,
      requestHeaders: this.sanitizeHeaders(headers),
      requestBody,
    };
  }

  sanitizeHeaders(headers) {
    const sanitized = { ...headers };
    delete sanitized['api-key'];
    delete sanitized['authorization'];
    return sanitized;
  }

  async logErrorToDb(sessionId, errorData) {
    try {
      await logError(sessionId, errorData);
    } catch (dbError) {
      console.error('Failed to log error to database:', dbError);
    }
  }
}

module.exports = new FptEkycClient();
