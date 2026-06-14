const express = require('express');
const router = express.Router();
const EkycController = require('../controllers/ekyc.controller');
const { uploadMiddleware, errorHandler } = require('../utils/fileUpload');
const { authenticateToken } = require('../middleware/auth.middleware');

// Apply authentication to all routes
router.use(authenticateToken);

// POST /api/ekyc/init - Initialize eKYC session
router.post('/init', EkycController.initSession);

// POST /api/ekyc/ocr - Perform OCR on CCCD images
router.post(
  '/ocr',
  uploadMiddleware.uploadFrontBack,
  errorHandler,
  EkycController.performOCR
);

// POST /api/ekyc/face-liveness - Perform face liveness check
router.post(
  '/face-liveness',
  uploadMiddleware.uploadSelfie,
  errorHandler,
  EkycController.performFaceLiveness
);

// GET /api/ekyc/status - Get eKYC status
router.get('/status', EkycController.getStatus);

// GET /api/ekyc/session - Get session details
router.get('/session', EkycController.getSessionDetails);

// POST /api/ekyc/verify-completion - Verify eKYC completion
router.post('/verify-completion', EkycController.verifyCompletion);

// POST /api/ekyc/complete - Mark eKYC as complete
router.post('/complete', EkycController.complete);

module.exports = router;
