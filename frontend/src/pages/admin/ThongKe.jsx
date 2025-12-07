import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  TrendingUp,
  Users,
  Package,
  DollarSign,
  ShoppingCart,
  Calendar,
  ArrowUp,
  ArrowDown,
  Activity,
  Award,
  BarChart3,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import ApiTest from '../../components/ApiTest';

const ThongKe = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalMembers: 0,
    activePackages: 0,
    totalProducts: 0,
    revenueGrowth: 0,
    memberGrowth: 0,
    approvedPackages: 0,
    pendingPackages: 0,
    rejectedPackages: 0,
  });
  const [topProducts, setTopProducts] = useState([]);
  const [packageStats, setPackageStats] = useState([]);
  const [memberStats, setMemberStats] = useState([]);
  const [productPurchases, setProductPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      
      // Fetch data từ các API có sẵn với error handling riêng biệt
      const token = localStorage.getItem('token');
      const config = token ? {
        headers: { Authorization: `Bearer ${token}` }
      } : {};

      const fetchWithFallback = async (url, fallback = { data: { success: false, data: [] } }) => {
        try {
          const response = await axios.get(url, config);
          return response;
        } catch (error) {
          console.warn(`Failed to fetch ${url}:`, error.message);
          return fallback;
        }
      };

      const [dangKyRes, hoaDonRes, hocVienRes, goiTapRes, sanPhamRes] = await Promise.all([
        fetchWithFallback('http://localhost:5000/api/dangkigoi'),
        fetchWithFallback('http://localhost:5000/api/hoadon'),
        fetchWithFallback('http://localhost:5000/api/hocvien'),
        fetchWithFallback('http://localhost:5000/api/goitap'),
        fetchWithFallback('http://localhost:5000/api/sanpham'),
      ]);

      // Xử lý dữ liệu đăng ký gói
      if (dangKyRes.data.success) {
        const dangKyData = dangKyRes.data.data || [];
        const approvedPackages = dangKyData.filter(dk => dk.trang_thai === 'Đang hoạt động').length;
        const pendingPackages = dangKyData.filter(dk => dk.trang_thai === 'Đang xử lý').length;
        const rejectedPackages = dangKyData.filter(dk => dk.trang_thai === 'Đã từ chối').length;
        
        // Thống kê theo gói tập
        const packageStatsMap = {};
        dangKyData.filter(dk => dk.trang_thai === 'Đang hoạt động').forEach(dk => {
          if (!packageStatsMap[dk.ten_goi]) {
            packageStatsMap[dk.ten_goi] = { name: dk.ten_goi, count: 0, revenue: 0 };
          }
          packageStatsMap[dk.ten_goi].count++;
          packageStatsMap[dk.ten_goi].revenue += Number(dk.gia) || 0;
        });
        setPackageStats(Object.values(packageStatsMap).sort((a, b) => b.count - a.count));

        // Thống kê học viên đã đăng ký gói được duyệt
        const memberStatsMap = {};
        dangKyData.filter(dk => dk.trang_thai === 'Đang hoạt động').forEach(dk => {
          if (!memberStatsMap[dk.ma_hv]) {
            memberStatsMap[dk.ma_hv] = {
              ma_hv: dk.ma_hv,
              ten_hv: dk.ten_hv,
              email: dk.email,
              packages: [],
              totalSpent: 0
            };
          }
          memberStatsMap[dk.ma_hv].packages.push({
            ten_goi: dk.ten_goi,
            gia: dk.gia,
            ngay_bat_dau: dk.ngay_bat_dau,
            ngay_ket_thuc: dk.ngay_ket_thuc
          });
          memberStatsMap[dk.ma_hv].totalSpent += Number(dk.gia) || 0;
        });
        setMemberStats(Object.values(memberStatsMap).sort((a, b) => b.totalSpent - a.totalSpent));

        setStats(prev => ({
          ...prev,
          activePackages: approvedPackages,
          approvedPackages,
          pendingPackages,
          rejectedPackages,
        }));
      }

      // Xử lý dữ liệu hóa đơn
      if (hoaDonRes.data.success) {
        const hoaDonData = hoaDonRes.data.data || [];
        console.log('Hóa đơn data:', hoaDonData);
        const totalRevenue = hoaDonData.reduce((sum, hd) => {
          const amount = Number(hd.tong_tien) || 0;
          console.log('Hóa đơn:', hd.ma_hd, 'Tổng tiền:', hd.tong_tien, 'Parsed:', amount);
          return sum + amount;
        }, 0);
        console.log('Total Revenue:', totalRevenue);
        
        // Thống kê sản phẩm được mua
        const productPurchasesMap = {};
        hoaDonData.forEach(hd => {
          if (hd.chi_tiet && Array.isArray(hd.chi_tiet)) {
            hd.chi_tiet.forEach(ct => {
              if (ct.ten_sp) { // Chỉ tính sản phẩm, không tính gói tập
                if (!productPurchasesMap[ct.ten_sp]) {
                  productPurchasesMap[ct.ten_sp] = {
                    name: ct.ten_sp,
                    sold: 0,
                    revenue: 0,
                    buyers: new Set()
                  };
                }
                productPurchasesMap[ct.ten_sp].sold += Number(ct.so_luong) || 0;
                productPurchasesMap[ct.ten_sp].revenue += Number(ct.thanh_tien) || 0;
                productPurchasesMap[ct.ten_sp].buyers.add(hd.ten_hv);
              }
            });
          }
        });
        
        const productPurchasesArray = Object.values(productPurchasesMap).map(p => ({
          ...p,
          buyers: Array.from(p.buyers)
        })).sort((a, b) => b.sold - a.sold);
        
        setTopProducts(productPurchasesArray.slice(0, 10));
        setProductPurchases(productPurchasesArray);

        setStats(prev => ({
          ...prev,
          totalRevenue,
          totalProducts: productPurchasesArray.reduce((sum, p) => sum + p.sold, 0),
        }));
      }

      // Xử lý dữ liệu học viên
      if (hocVienRes.data.success) {
        const hocVienData = hocVienRes.data.data || [];
        setStats(prev => ({
          ...prev,
          totalMembers: hocVienData.length,
        }));
      }

    } catch (error) {
      console.error('Error fetching statistics:', error);
      setError('Không thể tải dữ liệu thống kê. Vui lòng kiểm tra kết nối server.');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    // Xử lý giá trị không hợp lệ
    const validAmount = Number(amount) || 0;
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(validAmount);
  };

  const StatCard = ({ title, value, icon: Icon, trend, trendValue, color }) => (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {trend && (
          <div className={`flex items-center space-x-1 text-sm font-semibold ${
            trend === 'up' ? 'text-green-600' : 'text-red-600'
          }`}>
            {trend === 'up' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
            <span>{trendValue}%</span>
          </div>
        )}
      </div>
      <h3 className="text-gray-600 text-sm font-medium mb-1">{title}</h3>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải dữ liệu thống kê...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <p className="font-bold">Lỗi tải dữ liệu</p>
            <p>{error}</p>
          </div>
          <button
            onClick={() => {
              setError(null);
              fetchStatistics();
            }}
            className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Thống kê & Báo cáo</h1>
          <p className="text-gray-600 mt-1">Học viên đăng ký gói được duyệt và sản phẩm đã mua</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="text-sm text-gray-500">
            Cập nhật lần cuối: {new Date().toLocaleTimeString('vi-VN')}
          </div>
          <button
            onClick={() => {
              setError(null);
              fetchStatistics();
            }}
            className="flex items-center space-x-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors"
          >
            <Activity className="w-5 h-5" />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Debug API Test - Chỉ hiển thị khi có lỗi */}
      {error && (
        <div className="mb-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-4">
            <div className="flex items-center space-x-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <h3 className="font-semibold text-yellow-900">Debug API Connection</h3>
            </div>
            <p className="text-yellow-700 text-sm mb-3">
              Kiểm tra kết nối đến các API endpoints để xác định nguyên nhân lỗi:
            </p>
          </div>
          <ApiTest />
        </div>
      )}

      {/* Thông báo hướng dẫn nếu chưa có dữ liệu */}
      {!error && stats.totalMembers === 0 && stats.totalRevenue === 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
          <div className="flex items-start space-x-3">
            <div className="bg-blue-500 rounded-full p-2">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-blue-900 mb-2">Chưa có dữ liệu thống kê</h3>
              <p className="text-blue-700 mb-3">
                Để có dữ liệu thống kê, hệ thống cần có:
              </p>
              <ul className="text-blue-700 space-y-1 text-sm">
                <li>• Học viên đăng ký gói tập và được admin duyệt</li>
                <li>• Khách hàng mua sản phẩm</li>
                <li>• Hóa đơn được tạo trong hệ thống</li>
              </ul>
              <div className="mt-4 space-x-3">
                <a href="/admin/dangkygoi" className="text-blue-600 hover:text-blue-800 font-medium">
                  → Quản lý đăng ký gói
                </a>
                <a href="/admin/hoadon" className="text-blue-600 hover:text-blue-800 font-medium">
                  → Quản lý hóa đơn
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Tổng doanh thu"
          value={formatCurrency(stats.totalRevenue)}
          icon={DollarSign}
          color="bg-gradient-to-br from-green-500 to-green-600"
        />
        <StatCard
          title="Tổng học viên"
          value={stats.totalMembers}
          icon={Users}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
        />
        <StatCard
          title="Gói đã duyệt"
          value={stats.approvedPackages}
          icon={Package}
          color="bg-gradient-to-br from-purple-500 to-purple-600"
        />
        <StatCard
          title="Gói chờ duyệt"
          value={stats.pendingPackages}
          icon={Clock}
          color="bg-gradient-to-br from-yellow-500 to-yellow-600"
        />
        <StatCard
          title="Sản phẩm bán ra"
          value={stats.totalProducts}
          icon={ShoppingCart}
          color="bg-gradient-to-br from-orange-500 to-orange-600"
        />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <Package className="w-8 h-8" />
            <div className="text-right">
              <p className="text-green-100 text-sm">Tỷ lệ duyệt gói</p>
              <p className="text-2xl font-bold">
                {stats.approvedPackages + stats.pendingPackages + stats.rejectedPackages > 0 
                  ? Math.round((stats.approvedPackages / (stats.approvedPackages + stats.pendingPackages + stats.rejectedPackages)) * 100)
                  : 0}%
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Đã duyệt: {stats.approvedPackages}</span>
              <span>Chờ duyệt: {stats.pendingPackages}</span>
            </div>
            <div className="w-full bg-green-400 rounded-full h-2">
              <div 
                className="bg-white rounded-full h-2 transition-all duration-500"
                style={{
                  width: `${stats.approvedPackages + stats.pendingPackages + stats.rejectedPackages > 0 
                    ? (stats.approvedPackages / (stats.approvedPackages + stats.pendingPackages + stats.rejectedPackages)) * 100 
                    : 0}%`
                }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <Users className="w-8 h-8" />
            <div className="text-right">
              <p className="text-blue-100 text-sm">Học viên có gói</p>
              <p className="text-2xl font-bold">{memberStats.length}</p>
            </div>
          </div>
          <div className="text-sm text-blue-100">
            Trung bình: {memberStats.length > 0 ? formatCurrency(memberStats.reduce((sum, m) => sum + (Number(m.totalSpent) || 0), 0) / memberStats.length) : formatCurrency(0)} / học viên
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <ShoppingCart className="w-8 h-8" />
            <div className="text-right">
              <p className="text-purple-100 text-sm">Sản phẩm khác nhau</p>
              <p className="text-2xl font-bold">{productPurchases.length}</p>
            </div>
          </div>
          <div className="text-sm text-purple-100">
            Tổng khách hàng mua: {productPurchases.reduce((sum, p) => sum + p.buyers.length, 0)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
            <Award className="w-6 h-6 text-orange-500" />
            <span>Sản phẩm bán chạy</span>
          </h2>
          
          {topProducts.length > 0 ? (
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div key={index} className="flex items-center space-x-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                    index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-orange-600' : 'bg-gray-300'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-600">{product.sold} đã bán • {product.buyers.length} khách hàng</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-orange-500">{formatCurrency(product.revenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <ShoppingCart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>Chưa có dữ liệu sản phẩm</p>
            </div>
          )}
        </div>

        {/* Package Statistics */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
            <Package className="w-6 h-6 text-orange-500" />
            <span>Gói tập đã duyệt</span>
          </h2>
          
          {packageStats.length > 0 ? (
            <div className="space-y-4">
              {packageStats.map((pkg, index) => (
                <div key={index} className="border-l-4 border-green-500 pl-4 py-2">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-900">{pkg.name}</h3>
                    <span className="text-sm font-bold text-green-500">{pkg.count} học viên</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <span>Doanh thu:</span>
                    <span className="font-semibold">{formatCurrency(pkg.revenue)}</span>
                  </div>
                  <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full transition-all duration-500"
                      style={{
                        width: `${(pkg.count / Math.max(...packageStats.map(p => p.count))) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>Chưa có gói tập nào được duyệt</p>
            </div>
          )}
        </div>
      </div>

      {/* Member Statistics - Học viên đã đăng ký gói được duyệt */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
          <Users className="w-6 h-6 text-blue-500" />
          <span>Học viên đã đăng ký gói được duyệt</span>
        </h2>
        
        {memberStats.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Học viên</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Gói đã đăng ký</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Tổng chi tiêu</th>
                </tr>
              </thead>
              <tbody>
                {memberStats.slice(0, 10).map((member, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                          {member.ten_hv?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{member.ten_hv}</p>
                          <p className="text-sm text-gray-600">{member.ma_hv}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{member.email}</td>
                    <td className="py-3 px-4">
                      <div className="space-y-1">
                        {member.packages.slice(0, 2).map((pkg, pkgIndex) => (
                          <div key={pkgIndex} className="text-sm">
                            <span className="font-medium text-gray-900">{pkg.ten_goi}</span>
                            <span className="text-gray-500 ml-2">({formatCurrency(pkg.gia)})</span>
                          </div>
                        ))}
                        {member.packages.length > 2 && (
                          <div className="text-sm text-gray-500">
                            +{member.packages.length - 2} gói khác
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="font-bold text-blue-600">{formatCurrency(member.totalSpent)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {memberStats.length > 10 && (
              <div className="text-center py-4 text-gray-500">
                Và {memberStats.length - 10} học viên khác...
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>Chưa có học viên nào đăng ký gói được duyệt</p>
          </div>
        )}
      </div>

      {/* Product Purchase Details - Chi tiết mua sản phẩm */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
          <ShoppingCart className="w-6 h-6 text-purple-500" />
          <span>Chi tiết mua sản phẩm</span>
        </h2>
        
        {productPurchases.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Sản phẩm</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Số lượng bán</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Khách hàng</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Doanh thu</th>
                </tr>
              </thead>
              <tbody>
                {productPurchases.slice(0, 15).map((product, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                          index < 3 ? 'bg-purple-500' : 'bg-gray-400'
                        }`}>
                          {index + 1}
                        </div>
                        <span className="font-semibold text-gray-900">{product.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-sm font-semibold">
                        {product.sold}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="text-sm text-gray-600">
                        {product.buyers.length} người
                        {product.buyers.length > 0 && (
                          <div className="text-xs text-gray-500 mt-1">
                            {product.buyers.slice(0, 2).join(', ')}
                            {product.buyers.length > 2 && ` +${product.buyers.length - 2}`}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="font-bold text-purple-600">{formatCurrency(product.revenue)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {productPurchases.length > 15 && (
              <div className="text-center py-4 text-gray-500">
                Và {productPurchases.length - 15} sản phẩm khác...
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <ShoppingCart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>Chưa có sản phẩm nào được mua</p>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl shadow-lg p-6 text-white">
        <h2 className="text-xl font-bold mb-4">Thao tác nhanh</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg p-4 text-left transition-colors">
            <Calendar className="w-6 h-6 mb-2" />
            <p className="font-semibold">Xuất báo cáo tháng</p>
            <p className="text-sm text-white/80">Tải báo cáo PDF</p>
          </button>
          <button className="bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg p-4 text-left transition-colors">
            <TrendingUp className="w-6 h-6 mb-2" />
            <p className="font-semibold">Phân tích chi tiết</p>
            <p className="text-sm text-white/80">Xem báo cáo đầy đủ</p>
          </button>
          <button className="bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg p-4 text-left transition-colors">
            <Activity className="w-6 h-6 mb-2" />
            <p className="font-semibold">Hoạt động gần đây</p>
            <p className="text-sm text-white/80">Xem lịch sử</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ThongKe;
