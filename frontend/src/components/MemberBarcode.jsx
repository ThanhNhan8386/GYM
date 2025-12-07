import React, { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import { Download, Printer } from 'lucide-react';

const MemberBarcode = ({ member }) => {
  const barcodeRef = useRef(null);

  useEffect(() => {
    if (member?.ma_barcode && barcodeRef.current) {
      try {
        JsBarcode(barcodeRef.current, member.ma_barcode, {
          format: 'CODE128',
          width: 2,
          height: 80,
          displayValue: true,
          fontSize: 14,
          margin: 10,
        });
      } catch (error) {
        console.error('Error generating barcode:', error);
      }
    }
  }, [member]);

  const handlePrint = () => {
    const printWindow = window.open('', '', 'width=600,height=400');
    printWindow.document.write(`
      <html>
        <head>
          <title>Thẻ học viên - ${member.ten_hv}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              margin: 0;
            }
            .card {
              border: 2px solid #333;
              padding: 20px;
              text-align: center;
              border-radius: 10px;
            }
            h2 { margin: 10px 0; }
            p { margin: 5px 0; }
          </style>
        </head>
        <body>
          <div class="card">
            <h2>GYM FITNESS CENTER</h2>
            <h3>${member.ten_hv}</h3>
            <p>Mã HV: ${member.ma_hv}</p>
            <p>SĐT: ${member.sdt || ''}</p>
            <svg id="barcode"></svg>
            <p style="margin-top: 10px; font-size: 12px;">
              Vui lòng xuất trình thẻ khi vào phòng tập
            </p>
          </div>
          <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
          <script>
            JsBarcode("#barcode", "${member.ma_barcode}", {
              format: "CODE128",
              width: 2,
              height: 80,
              displayValue: true
            });
            window.print();
            window.onafterprint = function() { window.close(); };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleDownload = () => {
    if (barcodeRef.current) {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height + 100;
        
        // Background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Title
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GYM FITNESS CENTER', canvas.width / 2, 25);
        
        // Member info
        ctx.font = '14px Arial';
        ctx.fillText(member.ten_hv, canvas.width / 2, 50);
        ctx.font = '12px Arial';
        ctx.fillText(`Mã HV: ${member.ma_hv}`, canvas.width / 2, 70);
        
        // Barcode
        ctx.drawImage(img, 0, 80);
        
        // Download
        const link = document.createElement('a');
        link.download = `barcode_${member.ma_hv}.png`;
        link.href = canvas.toDataURL();
        link.click();
      };
      
      img.src = barcodeRef.current.toDataURL();
    }
  };

  if (!member?.ma_barcode) {
    return (
      <div className="text-center py-8 text-gray-500">
        Học viên chưa có mã barcode
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          Thẻ học viên
        </h3>
        <p className="text-gray-600">{member.ten_hv}</p>
        <p className="text-sm text-gray-500">Mã HV: {member.ma_hv}</p>
      </div>

      <div className="flex justify-center mb-4">
        <svg ref={barcodeRef}></svg>
      </div>

      <div className="flex justify-center space-x-4">
        <button
          onClick={handlePrint}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Printer className="w-4 h-4" />
          <span>In thẻ</span>
        </button>
        <button
          onClick={handleDownload}
          className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Tải xuống</span>
        </button>
      </div>

      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-xs text-gray-600 text-center">
          Quét mã này tại quầy lễ tân để check-in/check-out
        </p>
      </div>
    </div>
  );
};

export default MemberBarcode;
