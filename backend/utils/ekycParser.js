/**
 * Parser for FPT eKYC OCR results
 * Maps raw OCR fields to normalized structure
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

class EkycParser {
  /**
   * Parse OCR response and extract all fields
   * @param {Object} ocrResponse - Raw response from FPT OCR API
   * @returns {Object} Parsed data with raw fields and normalized fields
   */
  static parseOCRResponse(ocrResponse) {
    const rawFields = [];
    const normalizedFields = {};

    if (!ocrResponse || !ocrResponse.data || !Array.isArray(ocrResponse.data)) {
      return {
        rawFields: [],
        normalizedFields: {},
        errorCode: ocrResponse?.errorCode || 'UNKNOWN',
        errorMessage: ocrResponse?.errorMessage || 'Invalid OCR response',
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

    return {
      rawFields,
      normalizedFields,
      errorCode: ocrResponse.errorCode || '0',
      errorMessage: ocrResponse.errorMessage || '',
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
        liveness: null,
        faceMatch: null,
        isCompleteSession: false,
      };
    }

    const liveness = faceResponse.liveness;
    const faceMatch = faceResponse.face_match || faceResponse.faceMatch;

    return {
      isSuccess: faceResponse.code === '200',
      errorCode: faceResponse.code,
      errorMessage: faceResponse.message || '',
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
