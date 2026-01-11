import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaPlus, FaEdit, FaTrash, FaPrint, FaDownload } from "react-icons/fa";

// Đảm bảo biến môi trường này được cấu hình trong file .env của bạn
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function SupplierManagement() {
  const [suppliers, setSuppliers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Hàm để fetch danh sách nhà cung cấp chưa bị xóa mềm
  const fetchSuppliers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Thêm query param ?isDeleted=0 để chỉ lấy nhà cung cấp đang hoạt động
      const response = await fetch(`${API_URL}/nhacungcaps?isDeleted=0`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setSuppliers(data);
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu nhà cung cấp:", error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  // Hàm xử lý xóa mềm nhà cung cấp
  const handleSoftDelete = async (MaNhaCungCap) => {
    if (
      !window.confirm(
        `Bạn có chắc chắn muốn XÓA nhà cung cấp này (Mã: ${MaNhaCungCap}) không?`
      )
    ) {
      return;
    }
    try {
      // API của bạn dùng method DELETE để xóa mềm
      const response = await fetch(`${API_URL}/nhacungcaps/${MaNhaCungCap}`, {
        method: "DELETE",
      });
      if (response.ok) {
        fetchSuppliers(); // Tải lại danh sách để cập nhật
        alert("Xóa nhà cung cấp thành công!");
      } else {
        const errData = await response
          .json()
          .catch(() => ({ message: "Không thể đọc phản hồi lỗi" }));
        alert(
          `Lỗi khi xóa nhà cung cấp: ${errData.message || response.statusText}`
        );
      }
    } catch (error) {
      alert(`Lỗi khi xóa nhà cung cấp: ${error.message}`);
    }
  };

  const filteredSuppliers = suppliers.filter(
    (supplier) =>
      (supplier.TenNhaCungCap &&
        supplier.TenNhaCungCap.toLowerCase().includes(
          searchTerm.toLowerCase()
        )) ||
      (supplier.MaNhaCungCap &&
        String(supplier.MaNhaCungCap)
          .toLowerCase()
          .includes(searchTerm.toLowerCase())) ||
      (supplier.EmailNhaCungCap &&
        supplier.EmailNhaCungCap.toLowerCase().includes(
          searchTerm.toLowerCase()
        ))
  );

  const handlePrint = () => window.print();

  const handleExportCSV = () => {
    const csvHeaders = [
      "Ma NCC",
      "Ten Nha Cung Cap",
      "SDT",
      "Email",
      "Dia Chi",
    ];
    const csvRows = filteredSuppliers.map((s) => [
      `"${s.MaNhaCungCap || ""}"`,
      `"${s.TenNhaCungCap || ""}"`,
      `"${s.SDTNhaCungCap || ""}"`,
      `"${s.EmailNhaCungCap || ""}"`,
      `"${s.DiaChiNhaCungCap || ""}"`,
    ]);
    const csvContent = [
      csvHeaders.join(","),
      ...csvRows.map((row) => row.join(",")),
    ].join("\n");
    const blob = new Blob([`\uFEFF${csvContent}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "danh_sach_nha_cung_cap.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading)
    return <div className="p-6">Đang tải dữ liệu nhà cung cấp...</div>;
  if (error) return <div className="p-6 text-red-500">Lỗi: {error}</div>;

  return (
    <div className="p-6 bg-sky-50 min-h-screen">
      <h1 className="text-3xl font-bold text-sky-800 mb-8">
        Quản lý Nhà Cung Cấp
      </h1>

      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <Link to="/admin/supplier-management/add-supplier">
            <button className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-md shadow-md font-medium">
              <FaPlus /> Thêm Nhà Cung Cấp
            </button>
          </Link>
          <input
            type="text"
            placeholder="Tìm theo tên, mã, email..."
            className="border border-sky-300 px-4 py-2 rounded-md focus:ring-2 focus:ring-sky-500 w-full md:w-auto"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="mb-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 rounded-md shadow-md font-medium"
          >
            <FaPrint /> In dữ liệu
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center justify-center gap-2 bg-teal-500 hover:bg-teal-600 text-white px-5 py-2.5 rounded-md shadow-md font-medium"
          >
            <FaDownload /> Xuất CSV
          </button>
        </div>

        <div className="overflow-x-auto rounded-lg border border-sky-200">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-sky-700">
              <tr>
                <th className="p-3 text-left text-xs font-semibold text-white uppercase">
                  Mã NCC
                </th>
                <th className="p-3 text-left text-xs font-semibold text-white uppercase">
                  Tên Nhà Cung Cấp
                </th>
                <th className="p-3 text-left text-xs font-semibold text-white uppercase">
                  Số Điện Thoại
                </th>
                <th className="p-3 text-left text-xs font-semibold text-white uppercase">
                  Email
                </th>
                <th className="p-3 text-left text-xs font-semibold text-white uppercase">
                  Địa Chỉ
                </th>
                <th className="p-3 text-center text-xs font-semibold text-white uppercase">
                  Chức năng
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-sky-100">
              {filteredSuppliers.length > 0 ? (
                filteredSuppliers.slice(0, itemsPerPage).map((supplier) => (
                  <tr key={supplier.MaNhaCungCap} className="hover:bg-sky-50">
                    <td className="p-3 text-sm text-slate-700 whitespace-nowrap">
                      {supplier.MaNhaCungCap}
                    </td>
                    <td className="p-3 text-sm text-slate-700 whitespace-nowrap">
                      {supplier.TenNhaCungCap}
                    </td>
                    <td className="p-3 text-sm text-slate-700 whitespace-nowrap">
                      {supplier.SDTNhaCungCap}
                    </td>
                    <td className="p-3 text-sm text-slate-700 whitespace-nowrap">
                      {supplier.EmailNhaCungCap}
                    </td>
                    <td className="p-3 text-sm text-slate-700 max-w-xs truncate">
                      {supplier.DiaChiNhaCungCap}
                    </td>
                    <td className="p-3 text-center whitespace-nowrap space-x-2">
                      <button
                        onClick={() =>
                          navigate(
                            `/admin/supplier-management/update-supplier/${supplier.MaNhaCungCap}`
                          )
                        }
                        className="text-blue-500 hover:text-blue-700 p-1"
                        title="Sửa"
                      >
                        <FaEdit size={18} />
                      </button>
                      <button
                        onClick={() => handleSoftDelete(supplier.MaNhaCungCap)}
                        className="text-red-500 hover:text-red-700 p-1"
                        title="Xóa"
                      >
                        <FaTrash size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-4 text-center text-slate-500">
                    {searchTerm
                      ? "Không tìm thấy nhà cung cấp nào."
                      : "Chưa có dữ liệu."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
