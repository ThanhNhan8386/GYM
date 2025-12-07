const nodemailer = require('nodemailer');

// Cấu hình transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASSWORD || 'your-app-password'
  }
});

// Gửi email duyệt đăng ký
async function sendApprovalEmail(email, dangky) {
  try {
    const mailOptions = {
      from: {
        name: 'GYMPRO',
        address: process.env.EMAIL_USER || 'noreply@gympro.vn'
      },
      to: email,
      subject: '✅ Đăng ký gói tập đã được duyệt - GYMPRO',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #f97316 0%, #dc2626 100%);
              color: white;
              padding: 30px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .header h1 {
              margin: 0;
              font-size: 28px;
            }
            .content {
              background: #f9fafb;
              padding: 30px;
              border: 1px solid #e5e7eb;
            }
            .info-box {
              background: white;
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
              border-left: 4px solid #10b981;
            }
            .info-row {
              display: flex;
              justify-content: space-between;
              padding: 10px 0;
              border-bottom: 1px solid #e5e7eb;
            }
            .info-row:last-child {
              border-bottom: none;
            }
            .label {
              font-weight: bold;
              color: #6b7280;
            }
            .value {
              color: #111827;
              font-weight: 600;
            }
            .success-badge {
              background: #10b981;
              color: white;
              padding: 8px 16px;
              border-radius: 20px;
              display: inline-block;
              margin: 20px 0;
              font-weight: bold;
            }
            .button {
              display: inline-block;
              background: linear-gradient(135deg, #f97316 0%, #dc2626 100%);
              color: white;
              padding: 12px 30px;
              text-decoration: none;
              border-radius: 8px;
              font-weight: bold;
              margin: 20px 0;
            }
            .footer {
              background: #111827;
              color: #9ca3af;
              padding: 20px;
              text-align: center;
              border-radius: 0 0 10px 10px;
              font-size: 14px;
            }
            .footer a {
              color: #f97316;
              text-decoration: none;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🎉 CHÚC MỪNG!</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Đăng ký gói tập của bạn đã được duyệt</p>
          </div>
          
          <div class="content">
            <p>Xin chào <strong>${dangky.ten_hv}</strong>,</p>
            
            <div class="success-badge">
              ✅ Đã được phê duyệt
            </div>
            
            <p>Chúc mừng! Đăng ký gói tập của bạn đã được admin phê duyệt thành công.</p>
            
            <div class="info-box">
              <h3 style="margin-top: 0; color: #f97316;">📋 Thông tin gói tập</h3>
              
              <div class="info-row">
                <span class="label">Gói tập:</span>
                <span class="value">${dangky.ten_goi}</span>
              </div>
              
              <div class="info-row">
                <span class="label">Giá:</span>
                <span class="value" style="color: #f97316;">${formatPrice(dangky.gia)}</span>
              </div>
              
              <div class="info-row">
                <span class="label">Ngày bắt đầu:</span>
                <span class="value">${formatDate(dangky.ngay_bat_dau)}</span>
              </div>
              
              <div class="info-row">
                <span class="label">Ngày kết thúc:</span>
                <span class="value">${formatDate(dangky.ngay_ket_thuc)}</span>
              </div>
              
              <div class="info-row">
                <span class="label">Mã đăng ký:</span>
                <span class="value">${dangky.ma_dang_ky}</span>
              </div>
            </div>
            
            <p><strong>🏋️ Bạn có thể bắt đầu tập ngay hôm nay!</strong></p>
            
            <p>Vui lòng mang theo:</p>
            <ul>
              <li>Giấy tờ tùy thân</li>
              <li>Mã đăng ký: <strong>${dangky.ma_dang_ky}</strong></li>
              <li>Trang phục tập luyện</li>
            </ul>
            
            <center>
              <a href="http://localhost:5173/my-packages" class="button">
                Xem gói tập của tôi
              </a>
            </center>
          </div>
          
          <div class="footer">
            <p><strong>GYMPRO</strong> - Nơi bạn chinh phục chính mình</p>
            <p>📞 Hotline: 0901234567 | 📧 Email: <a href="mailto:support@gympro.vn">support@gympro.vn</a></p>
            <p style="margin-top: 15px; font-size: 12px;">
              Bạn nhận được email này vì đã đăng ký gói tập tại GYMPRO.<br>
              Nếu có thắc mắc, vui lòng liên hệ với chúng tôi.
            </p>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email duyệt đã gửi:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Lỗi gửi email duyệt:', error);
    return { success: false, error: error.message };
  }
}

// Gửi email từ chối đăng ký
async function sendRejectionEmail(email, dangky, reason) {
  try {
    const mailOptions = {
      from: {
        name: 'GYMPRO',
        address: process.env.EMAIL_USER || 'noreply@gympro.vn'
      },
      to: email,
      subject: '❌ Đăng ký gói tập không được chấp nhận - GYMPRO',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
              color: white;
              padding: 30px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .header h1 {
              margin: 0;
              font-size: 28px;
            }
            .content {
              background: #f9fafb;
              padding: 30px;
              border: 1px solid #e5e7eb;
            }
            .info-box {
              background: white;
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
              border-left: 4px solid #dc2626;
            }
            .reason-box {
              background: #fef2f2;
              padding: 15px;
              border-radius: 8px;
              margin: 20px 0;
              border: 1px solid #fecaca;
            }
            .button {
              display: inline-block;
              background: linear-gradient(135deg, #f97316 0%, #dc2626 100%);
              color: white;
              padding: 12px 30px;
              text-decoration: none;
              border-radius: 8px;
              font-weight: bold;
              margin: 20px 0;
            }
            .footer {
              background: #111827;
              color: #9ca3af;
              padding: 20px;
              text-align: center;
              border-radius: 0 0 10px 10px;
              font-size: 14px;
            }
            .footer a {
              color: #f97316;
              text-decoration: none;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>😔 RẤT TIẾC</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Đăng ký gói tập không được chấp nhận</p>
          </div>
          
          <div class="content">
            <p>Xin chào <strong>${dangky.ten_hv}</strong>,</p>
            
            <p>Rất tiếc, đăng ký gói tập của bạn không được chấp nhận.</p>
            
            <div class="info-box">
              <h3 style="margin-top: 0; color: #dc2626;">📋 Thông tin đăng ký</h3>
              <p><strong>Gói tập:</strong> ${dangky.ten_goi}</p>
              <p><strong>Mã đăng ký:</strong> ${dangky.ma_dang_ky}</p>
            </div>
            
            <div class="reason-box">
              <h4 style="margin-top: 0; color: #dc2626;">📝 Lý do từ chối:</h4>
              <p style="margin: 0;"><strong>${reason}</strong></p>
            </div>
            
            <p>Nếu bạn có bất kỳ thắc mắc nào, vui lòng liên hệ với chúng tôi:</p>
            <ul>
              <li>📞 Hotline: 0901234567</li>
              <li>📧 Email: support@gympro.vn</li>
              <li>🏢 Địa chỉ: [Địa chỉ phòng gym]</li>
            </ul>
            
            <p>Chúng tôi luôn sẵn sàng hỗ trợ bạn!</p>
            
            <center>
              <a href="http://localhost:5173/packages" class="button">
                Xem các gói tập khác
              </a>
            </center>
          </div>
          
          <div class="footer">
            <p><strong>GYMPRO</strong> - Nơi bạn chinh phục chính mình</p>
            <p>📞 Hotline: 0901234567 | 📧 Email: <a href="mailto:support@gympro.vn">support@gympro.vn</a></p>
            <p style="margin-top: 15px; font-size: 12px;">
              Bạn nhận được email này vì đã đăng ký gói tập tại GYMPRO.<br>
              Nếu có thắc mắc, vui lòng liên hệ với chúng tôi.
            </p>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email từ chối đã gửi:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Lỗi gửi email từ chối:', error);
    return { success: false, error: error.message };
  }
}

// Helper functions
function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(price);
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

// Gửi email duyệt nâng cấp gói
async function sendUpgradeApprovalEmail(email, dangky, oldPackage) {
  try {
    const mailOptions = {
      from: {
        name: 'GYMPRO',
        address: process.env.EMAIL_USER || 'noreply@gympro.vn'
      },
      to: email,
      subject: '🎉 Nâng cấp gói tập đã được duyệt - GYMPRO',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
              color: white;
              padding: 30px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .header h1 {
              margin: 0;
              font-size: 28px;
            }
            .content {
              background: #f9fafb;
              padding: 30px;
              border: 1px solid #e5e7eb;
            }
            .info-box {
              background: white;
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
              border-left: 4px solid #3b82f6;
            }
            .upgrade-box {
              background: linear-gradient(135deg, #dbeafe 0%, #e9d5ff 100%);
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
              border: 2px solid #3b82f6;
            }
            .info-row {
              display: flex;
              justify-content: space-between;
              padding: 10px 0;
              border-bottom: 1px solid #e5e7eb;
            }
            .info-row:last-child {
              border-bottom: none;
            }
            .label {
              font-weight: bold;
              color: #6b7280;
            }
            .value {
              color: #111827;
              font-weight: 600;
            }
            .success-badge {
              background: #3b82f6;
              color: white;
              padding: 8px 16px;
              border-radius: 20px;
              display: inline-block;
              margin: 20px 0;
              font-weight: bold;
            }
            .button {
              display: inline-block;
              background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
              color: white;
              padding: 12px 30px;
              text-decoration: none;
              border-radius: 8px;
              font-weight: bold;
              margin: 20px 0;
            }
            .footer {
              background: #111827;
              color: #9ca3af;
              padding: 20px;
              text-align: center;
              border-radius: 0 0 10px 10px;
              font-size: 14px;
            }
            .footer a {
              color: #3b82f6;
              text-decoration: none;
            }
            .arrow {
              text-align: center;
              font-size: 24px;
              color: #3b82f6;
              margin: 10px 0;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🎉 CHÚC MỪNG!</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Nâng cấp gói tập của bạn đã được duyệt</p>
          </div>
          
          <div class="content">
            <p>Xin chào <strong>${dangky.ten_hv}</strong>,</p>
            
            <div class="success-badge">
              ✅ Nâng cấp đã được phê duyệt
            </div>
            
            <p>Chúc mừng! Yêu cầu nâng cấp gói tập của bạn đã được admin phê duyệt thành công.</p>
            
            <div class="upgrade-box">
              <h3 style="margin-top: 0; color: #3b82f6; text-align: center;">📈 Thông tin nâng cấp</h3>
              
              <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 10px;">
                <p style="margin: 0; color: #6b7280; font-size: 14px;">Gói cũ:</p>
                <p style="margin: 5px 0 0 0; font-size: 18px; font-weight: bold; color: #111827;">
                  ${oldPackage || 'Gói trước đó'}
                </p>
              </div>
              
              <div class="arrow">⬇️</div>
              
              <div style="background: white; padding: 15px; border-radius: 8px; border: 2px solid #3b82f6;">
                <p style="margin: 0; color: #3b82f6; font-size: 14px;">Gói mới:</p>
                <p style="margin: 5px 0 0 0; font-size: 20px; font-weight: bold; color: #3b82f6;">
                  ${dangky.ten_goi}
                </p>
              </div>
            </div>
            
            <div class="info-box">
              <h3 style="margin-top: 0; color: #3b82f6;">📋 Chi tiết gói mới</h3>
              
              <div class="info-row">
                <span class="label">Gói tập:</span>
                <span class="value">${dangky.ten_goi}</span>
              </div>
              
              <div class="info-row">
                <span class="label">Giá nâng cấp:</span>
                <span class="value" style="color: #f97316;">${formatPrice(dangky.gia)}</span>
              </div>
              
              <div class="info-row">
                <span class="label">Ngày bắt đầu:</span>
                <span class="value">${formatDate(dangky.ngay_bat_dau)}</span>
              </div>
              
              <div class="info-row">
                <span class="label">Ngày kết thúc:</span>
                <span class="value">${formatDate(dangky.ngay_ket_thuc)}</span>
              </div>
              
              <div class="info-row">
                <span class="label">Mã đăng ký:</span>
                <span class="value">${dangky.ma_dang_ky}</span>
              </div>
            </div>
            
            <div style="background: #fef3c7; padding: 15px; border-radius: 8px; border: 1px solid #fbbf24; margin: 20px 0;">
              <p style="margin: 0; color: #92400e;">
                <strong>📌 Lưu ý:</strong> Gói mới sẽ được kích hoạt sau khi gói hiện tại của bạn hết hạn. 
                Bạn chỉ cần thanh toán phần chênh lệch đã được tính toán.
              </p>
            </div>
            
            <p><strong>🏋️ Tiếp tục hành trình của bạn với gói tập mới!</strong></p>
            
            <center>
              <a href="http://localhost:5173/my-packages" class="button">
                Xem gói tập của tôi
              </a>
            </center>
          </div>
          
          <div class="footer">
            <p><strong>GYMPRO</strong> - Nơi bạn chinh phục chính mình</p>
            <p>📞 Hotline: 0901234567 | 📧 Email: <a href="mailto:support@gympro.vn">support@gympro.vn</a></p>
            <p style="margin-top: 15px; font-size: 12px;">
              Bạn nhận được email này vì đã nâng cấp gói tập tại GYMPRO.<br>
              Nếu có thắc mắc, vui lòng liên hệ với chúng tôi.
            </p>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email nâng cấp đã gửi:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Lỗi gửi email nâng cấp:', error);
    return { success: false, error: error.message };
  }
}

// Gửi email xác thực tài khoản với mã OTP
async function sendVerificationEmail(email, username, verificationCode) {
  try {
    const mailOptions = {
      from: {
        name: 'GYMPRO',
        address: process.env.EMAIL_USER || 'noreply@gympro.vn'
      },
      to: email,
      subject: '🔐 Xác thực tài khoản GYMPRO - Mã OTP của bạn',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #f97316 0%, #dc2626 100%);
              color: white;
              padding: 30px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .header h1 {
              margin: 0;
              font-size: 28px;
            }
            .content {
              background: #f9fafb;
              padding: 30px;
              border: 1px solid #e5e7eb;
            }
            .otp-box {
              background: white;
              padding: 30px;
              border-radius: 12px;
              margin: 30px 0;
              text-align: center;
              border: 3px dashed #f97316;
            }
            .otp-code {
              font-size: 48px;
              font-weight: bold;
              color: #f97316;
              letter-spacing: 10px;
              margin: 20px 0;
              font-family: 'Courier New', monospace;
            }
            .warning-box {
              background: #fef3c7;
              padding: 15px;
              border-radius: 8px;
              border: 1px solid #fbbf24;
              margin: 20px 0;
            }
            .button {
              display: inline-block;
              background: linear-gradient(135deg, #f97316 0%, #dc2626 100%);
              color: white;
              padding: 12px 30px;
              text-decoration: none;
              border-radius: 8px;
              font-weight: bold;
              margin: 20px 0;
            }
            .footer {
              background: #111827;
              color: #9ca3af;
              padding: 20px;
              text-align: center;
              border-radius: 0 0 10px 10px;
              font-size: 14px;
            }
            .footer a {
              color: #f97316;
              text-decoration: none;
            }
            .steps {
              background: white;
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
            }
            .step {
              display: flex;
              align-items: start;
              margin: 15px 0;
            }
            .step-number {
              background: #f97316;
              color: white;
              width: 30px;
              height: 30px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: bold;
              margin-right: 15px;
              flex-shrink: 0;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🔐 XÁC THỰC TÀI KHOẢN</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Chào mừng bạn đến với GYMPRO</p>
          </div>
          
          <div class="content">
            <p>Xin chào <strong>${username}</strong>,</p>
            
            <p>Cảm ơn bạn đã đăng ký tài khoản tại <strong>GYMPRO</strong>! Để hoàn tất quá trình đăng ký, vui lòng xác thực địa chỉ email của bạn.</p>
            
            <div class="otp-box">
              <p style="margin: 0; color: #6b7280; font-size: 14px;">MÃ XÁC THỰC CỦA BẠN</p>
              <div class="otp-code">${verificationCode}</div>
              <p style="margin: 0; color: #6b7280; font-size: 14px;">Mã có hiệu lực trong <strong style="color: #dc2626;">10 phút</strong></p>
            </div>
            
            <div class="steps">
              <h3 style="margin-top: 0; color: #f97316;">📋 Hướng dẫn xác thực:</h3>
              
              <div class="step">
                <div class="step-number">1</div>
                <div>
                  <strong>Quay lại trang đăng ký</strong><br>
                  <span style="color: #6b7280; font-size: 14px;">Truy cập trang xác thực tài khoản</span>
                </div>
              </div>
              
              <div class="step">
                <div class="step-number">2</div>
                <div>
                  <strong>Nhập mã xác thực</strong><br>
                  <span style="color: #6b7280; font-size: 14px;">Nhập mã 6 số ở trên vào ô xác thực</span>
                </div>
              </div>
              
              <div class="step">
                <div class="step-number">3</div>
                <div>
                  <strong>Hoàn tất đăng ký</strong><br>
                  <span style="color: #6b7280; font-size: 14px;">Tài khoản sẽ được kích hoạt và bạn có thể đăng nhập</span>
                </div>
              </div>
            </div>
            
            <div class="warning-box">
              <p style="margin: 0; color: #92400e;">
                <strong>⚠️ Lưu ý bảo mật:</strong><br>
                • Không chia sẻ mã này với bất kỳ ai<br>
                • GYMPRO sẽ không bao giờ yêu cầu mã qua điện thoại<br>
                • Nếu bạn không đăng ký tài khoản, vui lòng bỏ qua email này
              </p>
            </div>
            
            <center>
              <a href="http://localhost:5173/verify-email" class="button">
                Xác thực ngay
              </a>
            </center>
          </div>
          
          <div class="footer">
            <p><strong>GYMPRO</strong> - Nơi bạn chinh phục chính mình</p>
            <p>📞 Hotline: 0901234567 | 📧 Email: <a href="mailto:support@gympro.vn">support@gympro.vn</a></p>
            <p style="margin-top: 15px; font-size: 12px;">
              Bạn nhận được email này vì đã đăng ký tài khoản tại GYMPRO.<br>
              Nếu không phải bạn, vui lòng bỏ qua email này.
            </p>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email xác thực đã gửi:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Lỗi gửi email xác thực:', error);
    return { success: false, error: error.message };
  }
}

module.exports = {
  sendApprovalEmail,
  sendRejectionEmail,
  sendUpgradeApprovalEmail,
  sendVerificationEmail
};
