const express = require('express');
const router = express.Router();
const TaiKhoanModel = require('../models/taikhoan.model');
const HocVienModel = require('../models/hocvien.model');
const EkycModel = require('../models/ekyc.model');
const { generateToken, authenticateToken } = require('../middleware/auth.middleware');
const { generateTaiKhoanId, generateHocVienId } = require('../utils/generateId');

// POST /api/auth/login - Đăng nhập
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập tên đăng nhập và mật khẩu',
      });
    }

    const result = await TaiKhoanModel.login(username, password);

    if (!result.success) {
      return res.status(401).json(result);
    }

    // Check eKYC status for this user
    const userId = result.user.ma_tk;
    const isEkycComplete = await EkycModel.checkUserEkycComplete(userId);

    // Always generate JWT token - even if eKYC is required
    const token = generateToken({
      ma_tk: result.user.ma_tk,
      username: result.user.username,
      vai_tro: result.user.vai_tro,
      ma_nv: result.user.ma_nv,
      ma_hv: result.user.ma_hv,
    });

    // If user has ma_hv (is a member), require eKYC completion
    if (result.user.ma_hv && !isEkycComplete) {
      // Generate temp token for eKYC session
      const crypto = require('crypto');
      const tempToken = crypto.randomBytes(32).toString('hex');

      return res.status(200).json({
        success: true,
        requireEkyc: true,
        nextStep: 'ekyc_init',
        message: 'Vui long hoan tat xac thuc eKYC de tiep tuc',
        token: token, // Luôn trả JWT token
        tempToken: tempToken,
        user: {
          ma_tk: result.user.ma_tk,
          username: result.user.username,
          vai_tro: result.user.vai_tro,
          ma_hv: result.user.ma_hv
        },
      });
    }

    // User passed all checks (no eKYC required or already completed)
    res.json({
      success: true,
      message: 'Đăng nhập thành công',
      token,
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/register - Đăng ký tài khoản mới
router.post('/register', async (req, res, next) => {
  try {
    const { username, password, vai_tro, ma_nv, ten_hv, email, sdt } = req.body;

    console.log('📝 Đăng ký mới:', { username, email, sdt, ten_hv, vai_tro });

    if (!username || !password) {
      console.log('❌ Thiếu thông tin');
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ thông tin',
      });
    }

    // Kiểm tra username đã tồn tại chưa
    console.log('🔍 Kiểm tra username...');
    const existing = await TaiKhoanModel.getByUsername(username);
    if (existing) {
      console.log('❌ Username đã tồn tại');
      return res.status(400).json({
        success: false,
        message: 'Tên đăng nhập đã tồn tại. Vui lòng chọn tên khác.',
      });
    }

    let ma_hv = null;

    // Nếu là học viên, tạo thông tin học viên trước
    if (vai_tro === 'Học viên') {
      console.log('👤 Tạo học viên...');
      
      // Kiểm tra email đã tồn tại chưa
      if (email) {
        console.log('📧 Kiểm tra email...');
        const existingEmail = await HocVienModel.getByEmail(email);
        if (existingEmail) {
          console.log('❌ Email đã tồn tại');
          return res.status(400).json({
            success: false,
            message: 'Email đã được đăng ký. Vui lòng sử dụng email khác.',
          });
        }
      }

      ma_hv = await generateHocVienId();
      console.log('✅ Generated ma_hv:', ma_hv);
      
      const hocvienData = {
        ma_hv,
        ten_hv: ten_hv || username,
        ngay_sinh: null,
        gioi_tinh: null,
        email: email || null,
        sdt: sdt || null,
        dia_chi: null,
        ngay_dang_ky: new Date(),
        trang_thai: 'Hoạt động',
        // Không truyền ma_barcode để tránh lỗi unique constraint với null
      };
      
      console.log('📊 Dữ liệu học viên:', hocvienData);
      await HocVienModel.create(hocvienData);
      console.log('✅ Tạo học viên thành công');
    }

    // Generate mã tài khoản
    console.log('🔑 Tạo tài khoản...');
    const ma_tk = await generateTaiKhoanId();
    console.log('✅ Generated ma_tk:', ma_tk);

    const account = await TaiKhoanModel.create({
      ma_tk,
      username,
      password,
      vai_tro: vai_tro || 'Nhân viên',
      ma_nv,
      ma_hv,
    });

    console.log('✅ Đăng ký thành công!');
    
    // Tạo mã xác thực OTP 6 số
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 phút
    
    // Lưu mã xác thực vào database (tạm thời lưu vào tai_khoan)
    await TaiKhoanModel.saveVerificationCode(ma_tk, verificationCode, expiresAt);
    
    // Gửi email xác thực
    if (email) {
      const emailService = require('../services/email.service');
      await emailService.sendVerificationEmail(email, username, verificationCode);
      console.log('📧 Email xác thực đã được gửi đến:', email);
    }
    
    res.status(201).json({
      success: true,
      message: 'Tạo tài khoản thành công. Vui lòng kiểm tra email để xác thực.',
      data: {
        ma_tk: account.ma_tk,
        username: account.username,
        email: email,
      },
    });
  } catch (error) {
    console.error('❌❌❌ Lỗi đăng ký:', error);
    console.error('Error code:', error.code);
    console.error('Error constraint:', error.constraint);
    console.error('Error detail:', error.detail);
    console.error('Error message:', error.message);
    
    // Xử lý lỗi database constraint
    if (error.code === '23505') { // Unique constraint violation
      console.error('🔴 UNIQUE CONSTRAINT VIOLATION!');
      console.error('Constraint name:', error.constraint);
      
      if (error.constraint?.includes('username')) {
        return res.status(400).json({
          success: false,
          message: 'Tên đăng nhập đã tồn tại. Vui lòng chọn tên khác.',
        });
      }
      if (error.constraint?.includes('email')) {
        return res.status(400).json({
          success: false,
          message: 'Email đã được đăng ký. Vui lòng sử dụng email khác.',
        });
      }
      if (error.constraint?.includes('barcode')) {
        return res.status(400).json({
          success: false,
          message: 'Mã barcode đã tồn tại.',
        });
      }
      return res.status(400).json({
        success: false,
        message: `Dữ liệu đã tồn tại: ${error.constraint || 'unknown'}`,
      });
    }
    
    res.status(500).json({
      success: false,
      message: error.message || 'Lỗi server. Vui lòng thử lại sau.',
    });
  }
});

// POST /api/auth/verify-email - Xác thực email
router.post('/verify-email', async (req, res, next) => {
  try {
    const { email, verificationCode } = req.body;

    console.log('📧 Xác thực email:', { email, code: verificationCode });

    if (!email || !verificationCode) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập email và mã xác thực',
      });
    }

    const result = await TaiKhoanModel.verifyEmail(email, verificationCode);

    if (!result.success) {
      return res.status(400).json(result);
    }

    console.log('✅ Xác thực thành công!');
    res.json(result);
  } catch (error) {
    console.error('❌ Lỗi xác thực:', error);
    next(error);
  }
});

// POST /api/auth/resend-verification - Gửi lại mã xác thực
router.post('/resend-verification', async (req, res, next) => {
  try {
    const { email } = req.body;

    console.log('🔄 Gửi lại mã xác thực cho:', email);

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập email',
      });
    }

    const result = await TaiKhoanModel.resendVerificationCode(email);

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Tạo mã mới
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 phút

    // Lưu mã mới
    await TaiKhoanModel.saveVerificationCode(result.data.ma_tk, verificationCode, expiresAt);

    // Gửi email
    const emailService = require('../services/email.service');
    await emailService.sendVerificationEmail(email, result.data.username, verificationCode);

    console.log('✅ Đã gửi lại mã xác thực');
    res.json({
      success: true,
      message: 'Mã xác thực mới đã được gửi đến email của bạn',
    });
  } catch (error) {
    console.error('❌ Lỗi gửi lại mã:', error);
    next(error);
  }
});

// POST /api/auth/change-password - Đổi mật khẩu
router.post('/change-password', authenticateToken, async (req, res, next) => {
  try {
    const { old_password, new_password } = req.body;
    const ma_tk = req.user.ma_tk;

    if (!old_password || !new_password) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ thông tin',
      });
    }

    const result = await TaiKhoanModel.changePassword(ma_tk, old_password, new_password);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me - Lấy thông tin user hiện tại
router.get('/me', authenticateToken, async (req, res, next) => {
  try {
    const account = await TaiKhoanModel.getByUsername(req.user.username);

    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tài khoản',
      });
    }

    delete account.password;

    res.json({
      success: true,
      data: account,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
