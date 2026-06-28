const { query, getOne, getMany, pool } = require('../config/db');

class EkycModel {
  // ==================== SESSION OPERATIONS ====================

  static async createSession(data) {
    const sql = `
      INSERT INTO ekyc_sessions (
        user_id, session_id_fpt, device_type, client_uuid, only_engine, status, is_complete
      ) VALUES ($1, $2, $3, $4, $5, 'pending', false)
      RETURNING *
    `;
    const values = [
      data.userId,
      data.sessionIdFpt,
      data.deviceType,
      data.clientUuid,
      data.onlyEngine || false,  // Default false nếu không truyền
    ];
    const result = await query(sql, values);
    return result.rows[0];
  }

  static async getSessionByFptId(sessionIdFpt) {
    const sql = `
      SELECT * FROM ekyc_sessions WHERE session_id_fpt = $1
    `;
    return await getOne(sql, [sessionIdFpt]);
  }

  static async getSessionByUserId(userId) {
    const sql = `
      SELECT * FROM ekyc_sessions 
      WHERE user_id::text = $1::text
      ORDER BY created_at DESC
      LIMIT 1
    `;
    return await getOne(sql, [String(userId)]);
  }

  static async getActiveSessionByUserId(userId) {
    const sql = `
      SELECT * FROM ekyc_sessions 
      WHERE user_id::text = $1::text
        AND status IN ('pending', 'init', 'ocr_completed', 'face_pending')
        AND is_complete = false
      ORDER BY created_at DESC
      LIMIT 1
    `;
    return await getOne(sql, [String(userId)]);
  }

  static async updateSessionStatus(sessionId, status, additionalData = {}) {
    let sql = `
      UPDATE ekyc_sessions 
      SET status = $1, updated_at = NOW()
    `;
    const values = [status];
    let paramIndex = 2;

    if (additionalData.retryOcrCount !== undefined) {
      sql += `, retry_ocr_count = $${paramIndex}`;
      values.push(additionalData.retryOcrCount);
      paramIndex++;
    }

    if (additionalData.retryFaceCount !== undefined) {
      sql += `, retry_face_count = $${paramIndex}`;
      values.push(additionalData.retryFaceCount);
      paramIndex++;
    }

    if (additionalData.failureReason !== undefined) {
      sql += `, failure_reason = $${paramIndex}`;
      values.push(additionalData.failureReason);
      paramIndex++;
    }

    sql += ` WHERE id = $${paramIndex} RETURNING *`;
    values.push(sessionId);

    const result = await query(sql, values);
    return result.rows[0];
  }

  static async completeSession(sessionId) {
    const sql = `
      UPDATE ekyc_sessions 
      SET status = 'completed', is_complete = true, updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;
    const result = await query(sql, [sessionId]);
    return result.rows[0];
  }

  static async failSession(sessionId, failureReason) {
    const sql = `
      UPDATE ekyc_sessions 
      SET status = 'failed', failure_reason = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING *
    `;
    const result = await query(sql, [failureReason, sessionId]);
    return result.rows[0];
  }

  // ==================== OCR RESULT OPERATIONS ====================

  static async createOcrResultWithFields(sessionId, ocrData, attemptNumber = 1) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Insert OCR result
      const ocrResultSql = `
        INSERT INTO ekyc_ocr_results (
          session_id, document_type, side_type, error_code, error_message, 
          raw_response, attempt_number
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `;
      const ocrResultValues = [
        sessionId,
        ocrData.documentType || 'idr',
        ocrData.sideType || 'front_back',
        ocrData.errorCode,
        ocrData.errorMessage,
        JSON.stringify(ocrData.rawResponse),
        attemptNumber,
      ];
      const ocrResult = await client.query(ocrResultSql, ocrResultValues);
      const ocrResultId = ocrResult.rows[0].id;

      // Insert all OCR fields
      if (ocrData.fields && Array.isArray(ocrData.fields) && ocrData.fields.length > 0) {
        const fieldSql = `
          INSERT INTO ekyc_ocr_fields (
            ocr_result_id, session_id, field_key, field_name_vn, 
            field_value, confidence, locale
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        `;

        for (const field of ocrData.fields) {
          const fieldValues = [
            ocrResultId,
            sessionId,
            field.fieldKey,
            field.fieldNameVn,
            field.fieldValue,
            field.confidence,
            field.locale,
          ];
          await client.query(fieldSql, fieldValues);
        }
      }

      await client.query('COMMIT');
      return ocrResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async getLatestOcrResult(sessionId) {
    const sql = `
      SELECT * FROM ekyc_ocr_results 
      WHERE session_id = $1 
      ORDER BY created_at DESC 
      LIMIT 1
    `;
    return await getOne(sql, [sessionId]);
  }

  static async getOcrFields(ocrResultId) {
    const sql = `
      SELECT * FROM ekyc_ocr_fields 
      WHERE ocr_result_id = $1 
      ORDER BY id
    `;
    return await getMany(sql, [ocrResultId]);
  }

  // ==================== FACE RESULT OPERATIONS ====================

  static async createFaceResult(sessionId, faceData, attemptNumber = 1) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const sql = `
        INSERT INTO ekyc_face_results (
          session_id, result_code, is_live, spoof_prob, is_deepfake,
          liveness_code, is_match, similarity, face_match_code, 
          warning, is_complete_session, attempt_number
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING *
      `;
      const values = [
        sessionId,
        faceData.resultCode,
        faceData.isLive,
        faceData.spoofProb,
        faceData.isDeepfake,
        faceData.livenessCode,
        faceData.isMatch,
        faceData.similarity,
        faceData.faceMatchCode,
        faceData.warning,
        faceData.isCompleteSession,
        attemptNumber,
      ];

      const result = await client.query(sql, values);

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async getLatestFaceResult(sessionId) {
    const sql = `
      SELECT * FROM ekyc_face_results 
      WHERE session_id = $1 
      ORDER BY created_at DESC 
      LIMIT 1
    `;
    return await getOne(sql, [sessionId]);
  }

  static async incrementOcrRetryCount(sessionId) {
    const sql = `
      UPDATE ekyc_sessions 
      SET retry_ocr_count = COALESCE(retry_ocr_count, 0) + 1, updated_at = NOW()
      WHERE id = $1
      RETURNING retry_ocr_count
    `;
    const result = await query(sql, [sessionId]);
    return result.rows[0]?.retry_ocr_count || 0;
  }

  static async incrementFaceRetryCount(sessionId) {
    const sql = `
      UPDATE ekyc_sessions 
      SET retry_face_count = COALESCE(retry_face_count, 0) + 1, updated_at = NOW()
      WHERE id = $1
      RETURNING retry_face_count
    `;
    const result = await query(sql, [sessionId]);
    return result.rows[0]?.retry_face_count || 0;
  }

  // ==================== ERROR LOGGING ====================

  static async logError(data) {
    const sql = `
      INSERT INTO ekyc_error_logs (
        session_id, api_endpoint, http_code, error_code, 
        error_message, request_headers, request_body
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id
    `;
    const values = [
      data.sessionId || null,
      data.endpoint || null,
      data.httpCode || null,
      data.errorCode || null,
      data.errorMessage || null,
      data.requestHeaders ? JSON.stringify(data.requestHeaders) : null,
      data.requestBody || null,
    ];

    try {
      const result = await query(sql, values);
      return result.rows[0];
    } catch (dbError) {
      console.error('Failed to log error:', dbError);
      return null;
    }
  }

  // ==================== USER EKYC STATUS ====================

  static async checkUserEkycComplete(userId) {
    try {
      const sql = `
        SELECT EXISTS(
          SELECT 1 FROM ekyc_sessions 
          WHERE user_id::text = $1::text AND is_complete = true AND status = 'completed'
        ) as is_ekyc_complete
      `;
      const result = await getOne(sql, [String(userId)]);
      return result?.is_ekyc_complete || false;
    } catch (error) {
      console.error('checkUserEkycComplete error:', error);
      return false;
    }
  }

  static async getUserEkycHistory(userId, limit = 10) {
    const sql = `
      SELECT es.*, 
             (SELECT COUNT(*) FROM ekyc_ocr_results WHERE session_id = es.id) as ocr_attempts,
             (SELECT COUNT(*) FROM ekyc_face_results WHERE session_id = es.id) as face_attempts
      FROM ekyc_sessions es
      WHERE es.user_id::text = $1::text
      ORDER BY es.created_at DESC
      LIMIT $2
    `;
    return await getMany(sql, [String(userId), limit]);
  }
}

// Export for use in fptClient
const logError = async (sessionId, errorData) => {
  return await EkycModel.logError({
    sessionId,
    ...errorData,
  });
};

module.exports = EkycModel;
module.exports.logError = logError;
