const EkycModel = require('../models/ekyc.model');
const FptClient = require('../utils/fptClient');
const EkycParser = require('../utils/ekycParser');
const { v4: uuidv4 } = require('uuid');

const MAX_OCR_RETRIES = 3;
const MAX_FACE_RETRIES = 3;

class EkycService {
  /**
   * Initialize eKYC session for user
   */
  static async initSession(userId, clientUuid = null) {
    try {
      // Check if user already has completed eKYC
      const isEkycComplete = await EkycModel.checkUserEkycComplete(userId);
      if (isEkycComplete) {
        return {
          success: false,
          alreadyCompleted: true,
          message: 'User đã hoàn tất eKYC trước đó',
        };
      }

      // Check for existing active session
      let activeSession = await EkycModel.getActiveSessionByUserId(userId);
      if (activeSession) {
        return {
          success: true,
          sessionId: activeSession.session_id_fpt,
          existingSession: true,
          message: 'Đã có session đang hoạt động',
        };
      }

      // Create new session with FPT
      const sessionClientUuid = clientUuid || uuidv4();
      const fptResult = await FptClient.initSession(sessionClientUuid);

      if (!fptResult.success) {
        // Log error to database
        await FptClient.logErrorToDb(null, {
          endpoint: fptResult.endpoint,
          httpCode: fptResult.httpCode,
          errorCode: fptResult.errorCode,
          errorMessage: fptResult.errorMessage,
        });

        return {
          success: false,
          message: fptResult.errorMessage || 'Không thể khởi tạo eKYC session',
        };
      }

      // Save session to database
      const session = await EkycModel.createSession({
        userId,
        sessionIdFpt: fptResult.sessionId,
        deviceType: process.env.FPT_EKYC_DEVICE_TYPE || 'web-sdk',
        clientUuid: sessionClientUuid,
        onlyEngine: null,
      });

      return {
        success: true,
        sessionId: fptResult.sessionId,
        dbSessionId: session.id,
        existingSession: false,
      };
    } catch (error) {
      console.error('Error initializing eKYC session:', error);
      throw error;
    }
  }

  /**
   * Perform OCR on CCCD images
   */
  static async performOCR(userId, frontImage, backImage) {
    try {
      // Get active session for user
      const session = await EkycModel.getActiveSessionByUserId(userId);
      if (!session) {
        return {
          success: false,
          message: 'Không tìm thấy eKYC session. Vui lòng khởi tạo eKYC trước.',
        };
      }

      // Check retry count
      const retryCount = session.retry_ocr_count || 0;
      if (retryCount >= MAX_OCR_RETRIES) {
        await EkycModel.failSession(session.id, 'Đã vượt quá số lần thử OCR tối đa');
        return {
          success: false,
          message: 'Đã vượt quá số lần thử OCR tối đa. Vui lòng thử lại sau.',
          maxRetriesReached: true,
        };
      }

      // Perform OCR with FPT
      const fptResult = await FptClient.performOCR(
        session.session_id_fpt,
        frontImage,
        backImage
      );

      // Handle error from FPT
      if (!fptResult.success) {
        await FptClient.logErrorToDb(session.id, {
          endpoint: fptResult.endpoint,
          httpCode: fptResult.httpCode,
          errorCode: fptResult.errorCode,
          errorMessage: fptResult.errorMessage,
        });

        // Increment retry count
        const newRetryCount = await EkycModel.incrementOcrRetryCount(session.id);

        // Get user-friendly error message from parser
        const errorInfo = EkycParser.getErrorMessage(fptResult.errorCode);

        return {
          success: false,
          message: errorInfo.message || fptResult.errorMessage || 'OCR thất bại',
          errorCode: fptResult.errorCode,
          retryCount: newRetryCount,
          maxRetries: MAX_OCR_RETRIES,
        };
      }

      // Parse OCR response
      const rawResponse = fptResult.rawResponse;
      const parsedResult = EkycParser.parseOCRResponse(rawResponse);

      // Save OCR result and fields to database (in transaction)
      const ocrResult = await EkycModel.createOcrResultWithFields(
        session.id,
        {
          documentType: 'idr',
          sideType: 'front_back',
          errorCode: parsedResult.errorCode,
          errorMessage: parsedResult.errorMessage,
          rawResponse: rawResponse,
          fields: parsedResult.rawFields,
        },
        retryCount + 1
      );

      // Update session status if OCR successful
      if (parsedResult.errorCode === '0') {
        await EkycModel.updateSessionStatus(session.id, 'ocr_completed');
      }

      // Check for hash validation warning from FPT (even when errorCode is 0)
      const hashWarning = (rawResponse && rawResponse.errorMessage && rawResponse.errorMessage !== 'Thành công')
        ? rawResponse.errorMessage
        : null;

      return {
        success: parsedResult.errorCode === '0',
        errorCode: parsedResult.errorCode,
        errorMessage: parsedResult.errorMessage,
        userMessage: parsedResult.userMessage,
        attemptNumber: retryCount + 1,
        normalizedFields: parsedResult.normalizedFields,
        rawFields: parsedResult.rawFields,
        validation: EkycParser.validateNormalizedFields(parsedResult.normalizedFields),
        warning: hashWarning,
      };
    } catch (error) {
      console.error('Error performing OCR:', error);
      throw error;
    }
  }

  /**
   * Perform face liveness check
   */
  static async performFaceLiveness(userId, selfieImage) {
    try {
      // Get active session for user (accepts 'pending', 'init', or 'ocr_completed' — not yet face step)
      const session = await EkycModel.getActiveSessionByUserId(userId);
      if (!session) {
        return {
          success: false,
          message: 'Không tìm thấy eKYC session. Vui lòng khởi tạo eKYC trước.',
        };
      }

      // Check if OCR is completed
      if (session.status === 'pending' || session.status === 'init') {
        return {
          success: false,
          message: 'Vui lòng hoàn tất bước OCR trước.',
          requiresOcrFirst: true,
        };
      }

      // Check retry count
      const retryCount = session.retry_face_count || 0;
      if (retryCount >= MAX_FACE_RETRIES) {
        await EkycModel.failSession(session.id, 'Đã vượt quá số lần thử face tối đa');
        return {
          success: false,
          message: 'Đã vượt quá số lần thử face tối đa. Vui lòng thử lại sau.',
          maxRetriesReached: true,
        };
      }

      // Perform face liveness with FPT
      const fptResult = await FptClient.performFaceLiveness(
        session.session_id_fpt,
        selfieImage
      );

      // Handle error from FPT
      if (!fptResult.success) {
        await FptClient.logErrorToDb(session.id, {
          endpoint: fptResult.endpoint,
          httpCode: fptResult.httpCode,
          errorCode: fptResult.errorCode,
          errorMessage: fptResult.errorMessage,
        });

        // Increment retry count
        const newRetryCount = await EkycModel.incrementFaceRetryCount(session.id);

        // Get user-friendly error message from parser
        const errorInfo = EkycParser.getErrorMessage(fptResult.errorCode);

        return {
          success: false,
          message: errorInfo.message || fptResult.errorMessage || 'Face liveness thất bại',
          errorCode: fptResult.errorCode,
          retryCount: newRetryCount,
          maxRetries: MAX_FACE_RETRIES,
        };
      }

      // Parse face response
      const rawResponse = fptResult.rawResponse;
      const parsedResult = EkycParser.parseFaceResponse(rawResponse);

      // Save face result to database (in transaction with session update)
      const faceResult = await EkycModel.createFaceResult(
        session.id,
        {
          resultCode: parsedResult.errorCode,
          isLive: parsedResult.liveness?.isLive ?? false,
          spoofProb: parsedResult.liveness?.spoofProb ?? null,
          isDeepfake: parsedResult.liveness?.isDeepfake ?? null,
          livenessCode: parsedResult.liveness?.livenessCode ?? null,
          isMatch: parsedResult.faceMatch?.isMatch ?? false,
          similarity: parsedResult.faceMatch?.similarity ?? null,
          faceMatchCode: parsedResult.faceMatch?.faceMatchCode ?? null,
          warning: parsedResult.faceMatch?.warning ?? null,
          isCompleteSession: parsedResult.isCompleteSession ?? false,
        },
        retryCount + 1
      );

      // Check if eKYC is successful
      const isLivenessSuccess = parsedResult.liveness?.isLive === true;
      const isMatchSuccess = parsedResult.faceMatch?.isMatch === true;

      if (isLivenessSuccess && isMatchSuccess) {
        // eKYC successful - complete the session
        await EkycModel.completeSession(session.id);

        return {
          success: true,
          isComplete: true,
          message: 'eKYC hoàn tất thành công',
          errorCode: '0',
          liveness: parsedResult.liveness,
          faceMatch: parsedResult.faceMatch,
        };
      } else {
        // eKYC failed - increment retry count
        const newRetryCount = await EkycModel.incrementFaceRetryCount(session.id);
        const failureReason = parsedResult.userMessage || parsedResult.errorMessage;

        if (newRetryCount >= MAX_FACE_RETRIES) {
          await EkycModel.failSession(session.id, failureReason);
        }

        return {
          success: false,
          isComplete: false,
          message: failureReason || 'Face verification thất bại',
          errorCode: parsedResult.errorCode,
          liveness: parsedResult.liveness,
          faceMatch: parsedResult.faceMatch,
          retryCount: newRetryCount,
          maxRetries: MAX_FACE_RETRIES,
          maxRetriesReached: newRetryCount >= MAX_FACE_RETRIES,
        };
      }
    } catch (error) {
      console.error('Error performing face liveness:', error);
      throw error;
    }
  }

  /**
   * Get eKYC status for user
   */
  static async getStatus(userId) {
    try {
      const isComplete = await EkycModel.checkUserEkycComplete(userId);
      const activeSession = await EkycModel.getActiveSessionByUserId(userId);
      const history = await EkycModel.getUserEkycHistory(userId);

      let currentStep = 'none';
      if (isComplete) {
        currentStep = 'completed';
      } else if (activeSession) {
        if (activeSession.status === 'pending' || activeSession.status === 'init') {
          currentStep = 'init';
        } else if (activeSession.status === 'ocr_completed') {
          currentStep = 'ocr';
        } else if (activeSession.status === 'face_pending') {
          currentStep = 'face';
        }
      }

      return {
        success: true,
        isComplete,
        currentStep,
        hasActiveSession: !!activeSession,
        activeSessionId: activeSession?.session_id_fpt,
        history,
      };
    } catch (error) {
      console.error('Error getting eKYC status:', error);
      throw error;
    }
  }

  /**
   * Complete eKYC session (for manual completion without FPT)
   */
  static async completeSession(userId, ocrData = null) {
    try {
      // Check if user already has completed eKYC
      const isComplete = await EkycModel.checkUserEkycComplete(userId);
      if (isComplete) {
        return {
          success: true,
          message: 'User da hoan tat eKYC truoc do',
          completedAt: new Date(),
        };
      }

      // Get or create session
      let session = await EkycModel.getActiveSessionByUserId(userId);
      
      if (!session) {
        // Create a new session for this completion
        session = await EkycModel.createSession({
          userId,
          sessionIdFpt: 'manual-' + Date.now(),
          deviceType: 'web',
          clientUuid: null,
          onlyEngine: null,
        });
      }

      // Save OCR data if provided
      if (ocrData) {
        await EkycModel.createOcrResultWithFields(session.id, {
          documentType: 'CCCD',
          sideType: 'front_back',
          fields: ocrData,
          rawResponse: ocrData,
        });
      }

      // Complete the session
      const completedSession = await EkycModel.completeSession(session.id);
      const completedAt = completedSession?.updated_at || new Date();

      return {
        success: true,
        message: 'eKYC completed successfully',
        completedAt,
        sessionId: session.id,
      };
    } catch (error) {
      console.error('Error completing eKYC:', error);
      throw error;
    }
  }

  /**
   * Get session details including OCR and face results
   */
  static async getSessionDetails(userId) {
    try {
      const session = await EkycModel.getActiveSessionByUserId(userId);
      if (!session) {
        return {
          success: false,
          message: 'Không tìm thấy eKYC session',
        };
      }

      const latestOcr = await EkycModel.getLatestOcrResult(session.id);
      const latestFace = await EkycModel.getLatestFaceResult(session.id);

      let ocrFields = [];
      if (latestOcr) {
        ocrFields = await EkycModel.getOcrFields(latestOcr.id);
      }

      return {
        success: true,
        session: {
          id: session.id,
          sessionIdFpt: session.session_id_fpt,
          status: session.status,
          isComplete: session.is_complete,
          createdAt: session.created_at,
          retryOcrCount: session.retry_ocr_count,
          retryFaceCount: session.retry_face_count,
        },
        ocrResult: latestOcr ? {
          errorCode: latestOcr.error_code,
          errorMessage: latestOcr.error_message,
          attemptNumber: latestOcr.attempt_number,
          createdAt: latestOcr.created_at,
          fields: ocrFields,
        } : null,
        faceResult: latestFace ? {
          resultCode: latestFace.result_code,
          isLive: latestFace.is_live,
          isMatch: latestFace.is_match,
          similarity: latestFace.similarity,
          attemptNumber: latestFace.attempt_number,
          createdAt: latestFace.created_at,
        } : null,
      };
    } catch (error) {
      console.error('Error getting session details:', error);
      throw error;
    }
  }
}

module.exports = EkycService;
