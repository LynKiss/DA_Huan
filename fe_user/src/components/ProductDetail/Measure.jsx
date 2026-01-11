import React from 'react';
import { Settings, Thermometer, Droplet, Zap, Square, Package, Info, CalendarDays, MapPin, AlertTriangle } from "lucide-react"; // Relevant icons

const Measure = ({ details, product }) => { // Can also receive product for basic info if details are missing

  const renderSpecItem = (IconComponent, label, value, unit = "") => {
    if (value === null || value === undefined || String(value).trim() === "") {
        return null; // Don't render if value is not meaningful
    }
    return (
      <div className="flex py-2.5 border-b border-slate-200 last:border-b-0">
        <dt className="w-2/5 text-sm text-slate-600 font-medium flex items-center">
          {IconComponent && <IconComponent size={16} className="mr-2 text-slate-500 flex-shrink-0" />}
          {label}
        </dt>
        <dd className="w-3/5 text-sm text-slate-800">{value} {unit}</dd>
      </div>
    );
  };

  // Combine data from product and details, giving precedence to details if available
  const displayData = {
    CongSuatLamLanh: details?.CongSuatLamLanh,
    LoaiGas: details?.LoaiGas,
    CongNgheInverter: details?.CongNgheInverter,
    DienTichPhong: details?.DienTichPhong,
    TinhNangNoiBat: details?.TinhNangNoiBat,
    KichThuocDanLanh: details?.KichThuocDanLanh,
    KichThuocDanNong: details?.KichThuocDanNong,
    TrongLuongDanLanh: details?.TrongLuongDanLanh,
    TrongLuongDanNong: details?.TrongLuongDanNong,
    XuatXu: details?.XuatXu,
    ThoiGianBaoHanh: details?.ThoiGianBaoHanh,
    VideoLink: details?.Video, // If you want to display it here
    MoTaChiTiet: details?.MoTaChiTiet,
    // You can also add fields from `product` if they are considered "specs"
    ThuongHieu: product?.ThuongHieu,
  };

  const hasAnySpec = Object.values(displayData).some(val => val !== null && val !== undefined && String(val).trim() !== "");

  if (!hasAnySpec) {
    return (
        <div className="text-sm text-slate-500 p-4 bg-slate-50 rounded-md flex items-center gap-2">
            <AlertTriangle size={18} /> Chưa có thông số kỹ thuật chi tiết cho sản phẩm này.
        </div>
    );
  }


  return (
    <div className="space-y-3">
        <dl>
            {renderSpecItem(Thermometer, "Công suất làm lạnh", displayData.CongSuatLamLanh)}
            {renderSpecItem(Zap, "Công nghệ Inverter", displayData.CongNgheInverter)}
            {renderSpecItem(Droplet, "Loại Gas", displayData.LoaiGas)}
            {renderSpecItem(Square, "Diện tích phòng", displayData.DienTichPhong, "m²")}
            {renderSpecItem(Package, "K.thước dàn lạnh", displayData.KichThuocDanLanh, "(CxRxS cm)")}
            {renderSpecItem(Package, "K.thước dàn nóng", displayData.KichThuocDanNong, "(CxRxS cm)")}
            {renderSpecItem(Info, "Tr.lượng dàn lạnh", displayData.TrongLuongDanLanh, "kg")}
            {renderSpecItem(Info, "Tr.lượng dàn nóng", displayData.TrongLuongDanNong, "kg")}
            {renderSpecItem(MapPin, "Xuất xứ", displayData.XuatXu)}
            {renderSpecItem(CalendarDays, "Bảo hành", displayData.ThoiGianBaoHanh)}
        </dl>

        {displayData.TinhNangNoiBat && (
            <div className="pt-3 mt-3 border-t border-slate-200">
                <h4 className="text-sm font-semibold text-slate-700 mb-1.5 flex items-center">
                    <Zap size={16} className="mr-2 text-slate-500" /> Tính Năng Nổi Bật
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {/* Assuming TinhNangNoiBat is a comma-separated string, split and list */}
                    {displayData.TinhNangNoiBat.split(',').map(feature => feature.trim()).join(' • ')}
                </p>
            </div>
        )}

        {displayData.MoTaChiTiet && (
            <div className="pt-3 mt-3 border-t border-slate-200">
                <h4 className="text-sm font-semibold text-slate-700 mb-1.5 flex items-center">
                    <Info size={16} className="mr-2 text-slate-500" /> Mô Tả Chi Tiết
                </h4>
                <div className="prose prose-sm text-slate-600 max-w-none" dangerouslySetInnerHTML={{ __html: displayData.MoTaChiTiet }} />
                 {/* Using prose for potentially rich text. If it's plain text:
                 <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{displayData.MoTaChiTiet}</p>
                 */}
            </div>
        )}
         {/* You can add Video display here if needed */}
    </div>
  );
};

export default Measure;