const EkycService = require('../services/ekyc.service');
const { uploadMiddleware } = require('../utils/fileUpload');

class EkycController {
  /**
   * POST /api/ekyc/init
   * Initialize eKYC session
   */
  static async initSession(req, res, next) {
    try {
      const userId = req.user?.ma_tk || req.body.userId;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'User ID is required',
        });
      }

      const clientUuid = req.body.clientUuid || null;
      const result = await EkycService.initSession(userId, clientUuid);

      if (result.success) {
        return res.json({
          success: true,
          message: result.message || 'eKYC session initialized',
          data: {
            sessionId: result.sessionId,
            dbSessionId: result.dbSessionId,
            existingSession: result.existingSession,
          },
        });
      } else {
        if (result.alreadyCompleted) {
          return res.status(400).json({
            success: false,
            alreadyCompleted: true,
            errorCode: 'ALREADY_COMPLETED',
            message: result.message,
          });
        }

        return res.status(400).json({
          success: false,
          errorCode: result.errorCode || 'INIT_FAILED',
          message: result.message,
        });
      }
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/ekyc/ocr
   * Perform OCR on CCCD images
   */
  static async performOCR(req, res, next) {
    try {
      const userId = req.user?.ma_tk || req.body.userId;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'User ID is required',
        });
      }

      // Check if files are uploaded
      if (!req.files || !req.files.frontImage || !req.files.backImage) {
        return res.status(400).json({
          success: false,
          message: 'Both front and back images are required',
        });
      }

      const frontImage = req.files.frontImage[0];
      const backImage = req.files.backImage[0];

      const result = await EkycService.performOCR(userId, frontImage, backImage);

      if (result.success) {
        return res.json({
          success: true,
          errorCode: result.errorCode,
          errorMessage: result.errorMessage,
          userMessage: result.userMessage,
          attemptNumber: result.attemptNumber,
          normalizedFields: result.normalizedFields,
          rawFields: result.rawFields,
          validation: result.validation,
          warning: result.warning || null,
        });
      } else {
        const statusCode = result.maxRetriesReached ? 400 : 400;

        return res.status(statusCode).json({
          success: false,
          errorCode: result.errorCode,
          message: result.message,
          userMessage: result.message,
          retryCount: result.retryCount,
          maxRetries: result.maxRetries,
          maxRetriesReached: result.maxRetriesReached,
        });
      }
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/ekyc/face-liveness
   * Perform face liveness check
   */
  static async performFaceLiveness(req, res, next) {
    try {
      const userId = req.user?.ma_tk || req.body.userId;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'User ID is required',
        });
      }

      // Check if selfie is uploaded
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'Selfie image is required',
        });
      }

      const selfieImage = req.file;

      const result = await EkycService.performFaceLiveness(userId, selfieImage);

      if (result.success) {
        return res.json({
          success: true,
          isComplete: result.isComplete,
          errorCode: result.errorCode,
          message: result.message,
          liveness: result.liveness,
          faceMatch: result.faceMatch,
        });
      } else {
        if (result.requiresOcrFirst) {
          return res.status(400).json({
            success: false,
            requiresOcrFirst: true,
            errorCode: 'E101',
            message: result.message,
          });
        }

        return res.status(400).json({
          success: false,
          isComplete: false,
          errorCode: result.errorCode,
          message: result.message,
          liveness: result.liveness,
          faceMatch: result.faceMatch,
          retryCount: result.retryCount,
          maxRetries: result.maxRetries,
          maxRetriesReached: result.maxRetriesReached,
        });
      }
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/ekyc/status
   * Get eKYC status for current user
   */
  static async getStatus(req, res, next) {
    try {
      const userId = req.user?.ma_tk || req.query.userId;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'User ID is required',
        });
      }

      const result = await EkycService.getStatus(userId);

      return res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/ekyc/session
   * Get session details
   */
  static async getSessionDetails(req, res, next) {
    try {
      const userId = req.user?.ma_tk || req.query.userId;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'User ID is required',
        });
      }

      const result = await EkycService.getSessionDetails(userId);

      if (result.success) {
        return res.json(result);
      } else {
        return res.status(404).json(result);
      }
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/ekyc/complete
   * Mark eKYC as complete after successful verification
   */
  static async complete(req, res, next) {
    try {
      const userId = req.user?.ma_tk || req.body.userId;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'User ID is required',
        });
      }

      const { ocrData, selfieImage } = req.body;

      // In real implementation, verify OCR and selfie data
      // For now, mark session as complete
      const result = await EkycService.completeSession(userId, ocrData);

      if (result.success) {
        return res.json({
          success: true,
          message: 'eKYC completed successfully',
          data: {
            completedAt: result.completedAt,
            sessionId: result.sessionId,
          },
        });
      } else {
        return res.status(400).json({
          success: false,
          message: result.message,
        });
      }
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/ekyc/verify-completion
   * Verify if user has completed eKYC (for internal use)
   */
  static async verifyCompletion(req, res, next) {
    try {
      const { userId } = req.body;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'User ID is required',
        });
      }

      const status = await EkycService.getStatus(userId);

      return res.json({
        success: true,
        isComplete: status.isComplete,
        requireEkyc: !status.isComplete,
        nextStep: status.isComplete ? null : (status.hasActiveSession ? 'continue' : 'ekyc_init'),
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = EkycController;
