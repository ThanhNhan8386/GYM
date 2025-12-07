import React, { useState } from 'react';
import { QrCode, Users, Barcode } from 'lucide-react';
import BarcodeScanner from '../../components/BarcodeScanner';
import QRScanner from '../../components/QRScanner';
import CurrentInGym from '../../components/CurrentInGym';

const DiemDanh = () => {
  const [activeTab, setActiveTab] = useState('scanner');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleScanSuccess = () => {
    // Refresh current in gym list after successful scan
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Điểm danh học viên</h1>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'qr', label: 'Quét QR Code', icon: QrCode },
            { id: 'barcode', label: 'Quét Barcode', icon: Barcode },
            { id: 'current', label: 'Đang tập', icon: Users },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm
                ${activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
              `}
            >
              <tab.icon className="w-5 h-5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* QR Scanner Tab */}
      {activeTab === 'qr' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <QRScanner onScanSuccess={handleScanSuccess} />
          </div>
          <div>
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold">Đang tập</h3>
                <Users className="w-8 h-8 opacity-80" />
              </div>
              <p className="text-4xl font-bold" key={refreshKey}>-</p>
              <p className="text-blue-100 mt-1">học viên</p>
            </div>
          </div>
        </div>
      )}

      {/* Barcode Scanner Tab */}
      {activeTab === 'barcode' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <BarcodeScanner onScanSuccess={handleScanSuccess} />
          </div>
          <div>
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold">Đang tập</h3>
                <Users className="w-8 h-8 opacity-80" />
              </div>
              <p className="text-4xl font-bold" key={refreshKey}>-</p>
              <p className="text-green-100 mt-1">học viên</p>
            </div>
          </div>
        </div>
      )}

      {/* Current In Gym Tab */}
      {activeTab === 'current' && (
        <CurrentInGym key={refreshKey} />
      )}
    </div>
  );
};

export default DiemDanh;
