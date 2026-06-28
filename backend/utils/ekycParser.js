/**
 * Parser for FPT eKYC OCR results
 * Maps raw OCR fields to normalized structure
 * Error code mapping: https://docs_ekyc_error_code_20240625.docx
 */

const FIELD_MAPPING = {
  'ID': 'idNumber',
  'Name': 'fullName',
  'Date of birth': 'dob',
  'Sex': 'gender',
  'Nationality': 'nationality',
  'Home': 'home',
  'Address': 'address',
  'Expired Date': 'expiredDate',
  'Type': 'documentType',
  'Province': 'province',
  'District': 'district',
  'Ward': 'ward',
  'Features': 'features',
  'Issue Date': 'issueDate',
  'Issue Location': 'issueLocation',
};

// Error code messages (theo chuẩn FPT eKYC)
const ERROR_MESSAGES = {
  // Common errors
  '400': { vi: 'Thiếu hoặc sai thông tin yêu cầu', en: 'Invalid request parameters' },
  '401': { vi: 'Token không hợp lệ', en: 'Invalid token' },
  '403': { vi: 'Phiên thực hiện eKYC hết hạn', en: 'Session expired' },
  '500': { vi: 'Có lỗi xảy ra. Vui lòng thử lại.', en: 'There is something wrong. Please try again.' },

  // Session errors
  '-1': { vi: 'Phiên làm việc đã hết hạn', en: 'Session expired' },
  // Session / general errors
  '-1': { vi: 'Phiên làm việc đã hết hạn', en: 'Session expired' },
  '0': { vi: 'Thành công', en: 'Success' },
  '1': { vi: 'Hãy thực hiện bước chụp ảnh giấy tờ trước', en: 'Please capture your document first' },
  '2': { vi: 'Quá số lần thử cho phép', en: 'Retry limit exceeded' },

  // OCR Errors
  'E101': { vi: 'Sai thứ tự chụp ảnh. Vui lòng chụp mặt trước rồi đến mặt sau.', en: 'Please capture front side first then back side.' },
  'E102': { vi: 'Loại giấy tờ không được hỗ trợ. Các loại cho phép: idr / dlr / passport.', en: 'Document type is not supported.' },
  'E103': { vi: 'Vui lòng chụp mặt sau giấy tờ.', en: 'Please capture your rear document.' },
  'E104': { vi: 'Vui lòng upload đúng số lượng file dữ liệu yêu cầu (1 hoặc 2 files).', en: 'Please ensure that you request the correct number of files.' },
  '3': { vi: 'Không tìm thấy tài liệu đã chọn trong ảnh. Vui lòng chụp lại với giấy tờ rõ ràng.', en: 'Unable to find the selected document in the image.' },
  '1': { vi: 'Giá trị tham số không hợp lệ', en: 'Invalid Parameters or Values!' },

  // Image quality errors (FC01-FC18)
  'FC01': { vi: 'Giấy tờ là bản photocopy đen trắng. Vui lòng chụp giấy tờ gốc.', en: 'Document is black-and-white photocopy.' },
  'FC02': { vi: 'Giấy tờ là bản chụp lại từ màn hình LCD. Vui lòng chụp giấy tờ gốc.', en: 'Document has been recaptured from LCD screen.' },
  'FC03': { vi: 'Giấy tờ đã bị chỉnh sửa hoặc là bản photocopy màu.', en: 'Document has been edited or is colored photocopy.' },
  'FC04': { vi: 'Giấy tờ bị cắt góc. Vui lòng chụp lại.', en: 'Document has been cornered.' },
  'FC05': { vi: 'Thiếu khuôn mặt trên mặt trước của giấy tờ.', en: 'Missing face on front side of document.' },
  'FC06': { vi: 'Thiếu QRcode trên mặt trước của giấy tờ.', en: 'Missing QRcode on front side of document.' },
  'FC07': { vi: 'Thiếu MRZ trên mặt sau của giấy tờ.', en: 'Missing MRZ on back side of document.' },
  'FC08': { vi: 'Thiếu quốc huy trên mặt trước của giấy tờ.', en: 'Missing emblem on front side of document.' },
  'FC09': { vi: 'Thiếu tiêu ngữ trên mặt trước của giấy tờ.', en: 'Missing headline on front side of document.' },
  'FC10': { vi: 'Thiếu tiêu đề trên mặt trước của giấy tờ.', en: 'Missing title on front side of document.' },
  'FC11': { vi: 'Thiếu vân tay trên mặt sau của giấy tờ.', en: 'Missing fingerprint on back side of document.' },
  'FC12': { vi: 'Thiếu con dấu trên mặt sau của giấy tờ.', en: 'Missing stamp on back side of document.' },
  'FC13': { vi: 'Thiếu chip trên mặt sau của giấy tờ.', en: 'Missing chip on back side of document.' },
  'FC14': { vi: 'Kết quả OCR không chắc chắn. Vui lòng chụp lại.', en: 'OCR result is uncertain.' },
  'FC15': { vi: 'Kết quả OCR của trường ID không chắc chắn.', en: 'ID is uncertain.' },
  'FC16': { vi: 'Mặt trước và mặt sau có nền không giống nhau.', en: 'Front side and back side are not from the same background.' },
  'FC17': { vi: 'Thiếu mã vạch trên mặt sau của giấy tờ.', en: 'Missing barcode on back side of document.' },
  'FC18': { vi: 'Thiếu tem chống hàng giả trên mặt sau của giấy tờ.', en: 'Missing Anti-counterfeiting stamps on back side of document.' },

  // Post-check errors (E01-E32)
  'E01': { vi: 'Có một hoặc nhiều trường bị trống trong kết quả OCR.', en: 'There is a blank field.' },
  'E02': { vi: 'Cấu trúc ID sai. Vui lòng kiểm tra lại số ID.', en: 'ID format is not correct.' },
  'E03': { vi: 'Cấu trúc ngày sinh sai. Định dạng: dd/mm/yyyy.', en: 'DoB format is not correct.' },
  'E04': { vi: 'Ngày sinh không thể sau ngày hôm nay.', en: 'DoB is later than today.' },
  'E05': { vi: 'Tuổi hiện tại không thể dưới 14.', en: 'Current age cannot be smaller than 14.' },
  'E06': { vi: 'Quốc tịch không đúng. Phải là Việt Nam.', en: 'Nationality is not correct.' },
  'E07': { vi: 'Năm sinh không khớp với số ID.', en: 'Year in DoB does not match with ID number.' },
  'E08': { vi: 'Mã giới tính không khớp với số ID.', en: 'Gender code does not match.' },
  'E09': { vi: 'Cấu trúc ngày hết hạn sai.', en: 'DoE format is not correct.' },
  'E10': { vi: 'Giấy tờ đã hết hạn. Vui lòng sử dụng giấy tờ còn hiệu lực.', en: 'ID card has been expired.' },
  'E11': { vi: 'Ngày hết hạn không thể là không thời hạn.', en: 'DoE cannot be KHONG THOI HAN.' },
  'E12': { vi: 'Cấu trúc ngày cấp sai.', en: 'DoI format is not correct.' },
  'E13': { vi: 'Ngày cấp không thể sau ngày hôm nay.', en: 'DoI is later than today.' },
  'E15': { vi: 'Hai mặt của giấy tờ không cùng loại (cũ hoặc mới CCCD gắn chip).', en: 'Front side and back side are not from the same card type.' },
  'E16': { vi: 'Có trường bị trống ở mặt trước.', en: 'There is a blank field in the front side.' },
  'E17': { vi: 'Tuổi tại thời điểm cấp giấy tờ không thể dưới 14.', en: 'Age at issue date cannot be smaller than 14.' },
  'E18': { vi: 'Ngày hết hạn phải là ngày cấp cộng thêm 15 năm.', en: 'DoE should be DoI + 15 years.' },
  'E19': { vi: 'Ngày hết hạn phải là sinh nhật 25 tuổi.', en: 'DoE should be birthday at 25 years old.' },
  'E20': { vi: 'Ngày hết hạn phải là sinh nhật 40 tuổi.', en: 'DoE should be birthday at 40 years old.' },
  'E21': { vi: 'Ngày hết hạn phải là sinh nhật 60 tuổi.', en: 'DoE should be birthday at 60 years old.' },
  'E22': { vi: 'Ngày hết hạn phải là không thời hạn.', en: 'DoE should be KHONG THOI HAN.' },
  'E30': { vi: 'Mặt trước và mặt sau giấy tờ không khớp.', en: 'Front side and back side are not from the same card.' },
  'E31': { vi: 'Nơi cấp không khớp với ngày cấp.', en: 'Issue location does not match issue date.' },
  'E32': { vi: 'Loại giấy tờ không khớp với ngày cấp.', en: 'Type of document does not match issue date.' },
  'E110': { vi: 'Sai mặt giấy tờ. Vui lòng kiểm tra lại.', en: 'Wrong side-type of document.' },

  // QR code errors
  'QR01': { vi: 'Có ít nhất một trường thông tin không khớp với kết quả OCR.', en: 'At least a field is not correct.' },
  'QR02': { vi: 'Có lỗi chưa xác định trong QR code.', en: 'Undefined error in QR code.' },

  // Face check errors
  '200': { vi: 'Không có lỗi', en: 'No error' },
  '301': { vi: 'Khuôn mặt trong video là giả mạo (spoof).', en: 'Face in video is spoof.' },
  '302': { vi: 'Video có dấu hiệu chỉnh sửa (deepfake).', en: 'Video seems like deepfake.' },
  '303': { vi: 'Khuôn mặt không khớp với giấy tờ. Vui lòng chụp selfie đúng giấy tờ.', en: 'Face is not matching with document.' },
  '406': { vi: 'Chất lượng ảnh khuôn mặt không đạt (bị che, ngược sáng, quá tối...).', en: 'Face quality is not good enough (covered, too dark/bright...).' },
  '407': { vi: 'Không tìm thấy hoặc có nhiều hơn 1 khuôn mặt trong ảnh giấy tờ.', en: 'No face/More than 1 face in document.' },
  '408': { vi: 'Có nhiều hơn 1 khuôn mặt trong ảnh selfie.', en: 'More than 1 face in the video/image.' },
  '409': { vi: 'Video quá ngắn hoặc không hợp lệ.', en: 'No video uploaded/Wrong extension/Video is too short.' },
  '410': { vi: 'Mất dấu khuôn mặt trong quá trình quay video.', en: 'Lost face during video recording.' },
  '411': { vi: 'Khuôn mặt quá nhỏ. Vui lòng đưa lại gần màn hình hơn.', en: 'The face is too small.' },
  '412': { vi: 'Video/ảnh quá mờ. Vui lòng quay/chụp lại.', en: 'The face is too blurry.' },
  '413': { vi: 'Video giống ảnh tĩnh. Vui lòng quay video thực sự.', en: 'Video is still image.' },
  '422': { vi: 'Không xuất hiện khuôn mặt thẳng trong khung hình.', en: 'No frontal face in video.' },
  '423': { vi: 'Khuôn mặt bị ra khỏi khung hình.', en: 'Face is out of frame during video.' },
  '424': { vi: 'Quay trái phải không hợp lệ.', en: 'The requested face pose is not valid.' },

  // Warning codes
  'W100': { vi: 'Vui lòng không nhắm mắt.', en: 'Please do not close your eyes.' },
  'W103': { vi: 'Vui lòng không nhắm mắt.', en: 'Please do not close your eyes.' },
};

class EkycParser {
  /**
   * Get localized error message from error code
   * @param {string} errorCode - Error code from FPT API
   * @param {string} lang - Language code ('vi' or 'en'), defaults to 'vi'
   * @returns {Object} { message, rawMessage }
   */
  static getErrorMessage(errorCode, lang = 'vi') {
    if (!errorCode) {
      return { message: '', rawMessage: '' };
    }

    const code = String(errorCode).toUpperCase();
    const errorInfo = ERROR_MESSAGES[code];

    if (errorInfo) {
      return {
        message: errorInfo[lang] || errorInfo['vi'] || '',
        rawMessage: errorInfo['vi'] || '',
      };
    }

    // If error code not found, return as-is
    return {
      message: `Lỗi không xác định: ${errorCode}`,
      rawMessage: `Unknown error: ${errorCode}`,
    };
  }

  /**
   * Parse OCR response and extract all fields
   * @param {Object} ocrResponse - Raw response from FPT OCR API
   * @returns {Object} Parsed data with raw fields and normalized fields
   */
  static parseOCRResponse(ocrResponse) {
    const rawFields = [];
    const normalizedFields = {};

    if (!ocrResponse || !ocrResponse.data || !Array.isArray(ocrResponse.data)) {
      const errorInfo = this.getErrorMessage(ocrResponse?.errorCode || 'UNKNOWN');
      return {
        rawFields: [],
        normalizedFields: {},
        errorCode: ocrResponse?.errorCode || 'UNKNOWN',
        errorMessage: ocrResponse?.errorMessage || errorInfo.message,
        userMessage: errorInfo.message,
      };
    }

    for (const item of ocrResponse.data) {
      if (!item || typeof item !== 'object') continue;

      const fieldKey = item.key || '';
      const fieldName = item.name || '';
      const fieldValue = item.value || '';
      const confidence = item.score === 'N/A' ? null : parseFloat(item.score) || null;
      const locale = item.locale || null;

      rawFields.push({
        fieldKey,
        fieldNameVn: fieldName,
        fieldValue,
        confidence,
        locale,
      });

      const normalizedKey = FIELD_MAPPING[fieldKey];
      if (normalizedKey) {
        normalizedFields[normalizedKey] = fieldValue;
      }
    }

    const errorInfo = this.getErrorMessage(ocrResponse.errorCode);
    return {
      rawFields,
      normalizedFields,
      errorCode: ocrResponse.errorCode || '0',
      errorMessage: ocrResponse.errorMessage || errorInfo.message,
      userMessage: errorInfo.message,
    };
  }

  /**
   * Parse face liveness response
   * @param {Object} faceResponse - Raw response from FPT Face API
   * @returns {Object} Parsed face data
   */
  static parseFaceResponse(faceResponse) {
    if (!faceResponse) {
      return {
        isSuccess: false,
        errorCode: 'UNKNOWN',
        errorMessage: 'Invalid face response',
        userMessage: 'Phản hồi không hợp lệ từ máy chủ.',
        liveness: null,
        faceMatch: null,
        isCompleteSession: false,
      };
    }

    const liveness = faceResponse.liveness;
    const faceMatch = faceResponse.face_match || faceResponse.faceMatch;
    const isSuccess = faceResponse.code === '200';
    const errorInfo = this.getErrorMessage(faceResponse.code);

    return {
      isSuccess,
      errorCode: faceResponse.code,
      errorMessage: faceResponse.message || '',
      userMessage: isSuccess ? '' : errorInfo.message,
      isCompleteSession: faceResponse.is_complete_session || false,
      liveness: liveness ? {
        isLive: this.parseBoolean(liveness.is_live),
        spoofProb: this.parseNullableNumber(liveness.spoof_prob),
        needToReview: liveness.need_to_review === 'N/A' ? null : liveness.need_to_review,
        isDeepfake: this.parseNullableBoolean(liveness.is_deepfake),
        deepfakeProb: this.parseNullableNumber(liveness.deepfake_prob),
        livenessCode: liveness.code,
        livenessMessage: liveness.message,
        warning: liveness.warning === 'N/A' ? null : liveness.warning,
      } : null,
      faceMatch: faceMatch ? {
        isMatch: this.parseBoolean(faceMatch.isMatch || faceMatch.is_match),
        similarity: this.parseNullableNumber(faceMatch.similarity),
        faceMatchCode: faceMatch.code,
        faceMatchMessage: faceMatch.message,
        warning: faceMatch.warning === 'N/A' ? null : faceMatch.warning,
      } : null,
    };
  }

  /**
   * Parse boolean value from string
   */
  static parseBoolean(value) {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return false;
  }

  /**
   * Parse nullable boolean (N/A -> null)
   */
  static parseNullableBoolean(value) {
    if (value === 'N/A' || value === null || value === undefined) {
      return null;
    }
    return this.parseBoolean(value);
  }

  /**
   * Parse nullable number (N/A -> null)
   */
  static parseNullableNumber(value) {
    if (value === 'N/A' || value === null || value === undefined) {
      return null;
    }
    const num = parseFloat(value);
    return isNaN(num) ? null : num;
  }

  /**
   * Validate normalized fields
   * @param {Object} fields - Normalized fields
   * @returns {Object} Validation result
   */
  static validateNormalizedFields(fields) {
    const required = ['idNumber', 'fullName'];
    const missing = [];

    for (const field of required) {
      if (!fields[field] || fields[field].trim() === '') {
        missing.push(field);
      }
    }

    return {
      isValid: missing.length === 0,
      missingFields: missing,
    };
  }

  /**
   * Generate normalized fields response for frontend
   */
  static generateFrontendResponse(ocrResponse, attemptNumber = 1) {
    const parsed = this.parseOCRResponse(ocrResponse);
    const validation = this.validateNormalizedFields(parsed.normalizedFields);

    return {
      success: parsed.errorCode === '0',
      errorCode: parsed.errorCode,
      errorMessage: parsed.errorMessage,
      attemptNumber,
      normalizedFields: parsed.normalizedFields,
      rawFields: parsed.rawFields,
      validation,
    };
  }
}

module.exports = EkycParser;
