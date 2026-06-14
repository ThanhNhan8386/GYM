// src/components/ekyc/OcrResultPreview.jsx
import React from 'react';
import { CheckCircle, AlertCircle } from 'lucide-react';

const OcrResultPreview = ({ ocrData, confidence }) => {
  if (!ocrData) return null;

  const fields = [
    { label: 'Số CCCD', value: ocrData.idNumber, key: 'idNumber' },
    { label: 'Họ tên', value: ocrData.fullName, key: 'fullName' },
    { label: 'Ngày sinh', value: ocrData.dateOfBirth, key: 'dateOfBirth' },
    { label: 'Giới tính', value: ocrData.gender, key: 'gender' },
    { label: 'Quốc tịch', value: ocrData.nationality, key: 'nationality' },
    { label: 'Nơi sinh', value: ocrData.placeOfOrigin, key: 'placeOfOrigin' },
    { label: 'Nơi thường trú', value: ocrData.placeOfResidence, key: 'placeOfResidence' },
    { label: 'Ngày cấp', value: ocrData.dateOfIssue, key: 'dateOfIssue' },
    { label: 'Ngày hết hạn', value: ocrData.dateOfExpiry, key: 'dateOfExpiry' },
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-green-50 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center">
          <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
          <span className="font-semibold text-green-700">Kết quả OCR</span>
        </div>
        {confidence !== undefined && (
          <div className="flex items-center">
            <span className="text-sm text-green-600 mr-2">Độ chính xác:</span>
            <span className={`font-semibold ${
              confidence >= 80 ? 'text-green-600' : 
              confidence >= 60 ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {confidence}%
            </span>
          </div>
        )}
      </div>

      {/* Fields Grid */}
      <div className="p-4">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
          {fields.map((field) => (
            <div key={field.key} className="text-sm">
              <span className="text-gray-500">{field.label}:</span>
              <p className="font-medium text-gray-800">
                {field.value || <span className="text-gray-400 italic">Không xác định</span>}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Warning for low confidence */}
      {confidence !== undefined && confidence < 80 && (
        <div className="px-4 pb-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start">
            <AlertCircle className="w-5 h-5 text-yellow-500 mr-2 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-yellow-700">
              Một số thông tin có thể không chính xác. Vui lòng kiểm tra lại.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default OcrResultPreview;
