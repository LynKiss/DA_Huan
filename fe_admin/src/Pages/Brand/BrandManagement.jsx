import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaTrashRestore,
  FaPrint,
  FaDownload,
} from "react-icons/fa"; // FaTrashRestore for soft delete restore (optional)

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function BrandManagement() {
  const [brands, setBrands] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchBrands = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/thuonghieus`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      // Backend already filters for non-deleted, so no frontend filter needed for that
      setBrands(data);
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu thương hiệu:", error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleHardDelete = async (MaThuongHieu) => {
    if (
      !window.confirm(
        `Bạn có chắc chắn muốn XOÁ VĨNH VIỄN thương hiệu này (${MaThuongHieu}) không? Hành động này không thể hoàn tác.`
      )
    ) {
      return;
    }
    try {
      const response = await fetch(`${API_URL}/thuonghieus/${MaThuongHieu}`, {
        method: "DELETE",
      });
      if (response.ok) {
        fetchBrands(); // Re-fetch to update the list
        alert("Xóa vĩnh viễn thương hiệu thành công!");
      } else {
        const errData = await response.json();
        alert(
          `Lỗi khi xóa vĩnh viễn thương hiệu: ${
            errData.message || response.statusText
          }`
        );
        console.error("Lỗi khi xóa vĩnh viễn thương hiệu:", errData);
      }
    } catch (error) {
      alert(`Lỗi khi xóa vĩnh viễn thương hiệu: ${error.message}`);
      console.error("Lỗi khi xóa vĩnh viễn thương hiệu:", error);
    }
  };

  const handleSoftDelete = async (MaThuongHieu) => {
    if (
      !window.confirm(
        `Bạn có chắc chắn muốn XOÁ MỀM thương hiệu này (${MaThuongHieu}) không?`
      )
    ) {
      return;
    }
    try {
      const response = await fetch(
        `${API_URL}/thuonghieus/delete-soft/${MaThuongHieu}`,
        {
          method: "PUT",
        }
      );
      if (response.ok) {
        fetchBrands(); // Re-fetch to update the list
        alert("Xóa mềm thương hiệu thành công!");
      } else {
        const errData = await response.json();
        alert(
          `Lỗi khi xóa mềm thương hiệu: ${
            errData.message || response.statusText
          }`
        );
        console.error("Lỗi khi xóa mềm thương hiệu:", errData);
      }
    } catch (error) {
      alert(`Lỗi khi xóa mềm thương hiệu: ${error.message}`);
      console.error("Lỗi khi xóa mềm thương hiệu:", error);
    }
  };

  // Placeholder for restore if you implement that on backend
  // const handleRestore = async (MaThuongHieu) => { ... }

  const filteredBrands = brands.filter(
    (brand) =>
      (brand.TenThuongHieu &&
        brand.TenThuongHieu.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (brand.MaThuongHieu &&
        String(brand.MaThuongHieu)
          .toLowerCase()
          .includes(searchTerm.toLowerCase()))
  );

  const handlePrint = () => window.print();

  const handleExportCSV = () => {
    const csvHeaders = ["Mã TH", "Tên Thương Hiệu", "Mô Tả", "Hình Ảnh"];
    const csvRows = filteredBrands.map((brand) => [
      `"${brand.MaThuongHieu || ""}"`,
      `"${brand.TenThuongHieu || ""}"`,
      `"${brand.MoTa || ""}"`,
      `"${brand.HinhAnh || ""}"`,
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
    link.setAttribute("download", "danh_sach_thuong_hieu.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (isLoading)
    return <div className="p-6">Đang tải dữ liệu thương hiệu...</div>;
  if (error) return <div className="p-6 text-red-500">Lỗi: {error}</div>;

  return (
    <div className="p-6 bg-sky-50 min-h-screen">
      <h1 className="text-3xl font-bold text-sky-800 mb-8">
        Quản lý Thương Hiệu
      </h1>

      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <Link to="/admin/brand-management/add-brand">
            <button className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-md shadow-md hover:shadow-lg transition-all duration-150 text-sm font-medium">
              <FaPlus /> Thêm Thương Hiệu
            </button>
          </Link>
          <input
            type="text"
            placeholder="Tìm kiếm theo tên hoặc mã..."
            className="border border-sky-300 px-4 py-2 rounded-md focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors w-full md:w-auto"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center text-sm text-slate-600 mb-4">
          <span>Hiện</span>
          <select
            value={itemsPerPage}
            onChange={(e) => setItemsPerPage(Number(e.target.value))}
            className="mx-2 border border-sky-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <span>thương hiệu</span>
        </div>

        <div className="mb-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 rounded-md shadow-md hover:shadow-lg transition-all duration-150 text-sm font-medium"
          >
            <FaPrint /> In dữ liệu
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center justify-center gap-2 bg-teal-500 hover:bg-teal-600 text-white px-5 py-2.5 rounded-md shadow-md hover:shadow-lg transition-all duration-150 text-sm font-medium"
          >
            <FaDownload /> Xuất CSV
          </button>
        </div>

        <div className="overflow-x-auto rounded-lg border border-sky-200">
          <table className="w-full min-w-[800px]">
            <thead className="bg-sky-700">
              <tr>
                <th className="p-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  Mã TH
                </th>
                <th className="p-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  Tên Thương Hiệu
                </th>
                <th className="p-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  Mô Tả
                </th>
                <th className="p-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  Hình Ảnh (URL)
                </th>
                <th className="p-3 text-center text-xs font-semibold text-white uppercase tracking-wider">
                  Chức năng
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-sky-100">
              {filteredBrands.length > 0 ? (
                filteredBrands.slice(0, itemsPerPage).map((brand) => (
                  <tr
                    key={brand.MaThuongHieu}
                    className="hover:bg-sky-50 transition-colors duration-150"
                  >
                    <td className="p-3 text-sm text-slate-700 whitespace-nowrap">
                      {brand.MaThuongHieu}
                    </td>
                    <td className="p-3 text-sm text-slate-700 whitespace-nowrap">
                      {brand.TenThuongHieu}
                    </td>
                    <td className="p-3 text-sm text-slate-700 max-w-xs truncate">
                      {brand.MoTa}
                    </td>
                    <td className="p-3 text-sm text-slate-700 max-w-xs truncate">
                      {brand.HinhAnh}
                    </td>
                    <td className="p-3 text-center whitespace-nowrap space-x-2">
                      <button
                        onClick={() =>
                          navigate(
                            `/admin/brand-management/update-brand/${brand.MaThuongHieu}`
                          )
                        }
                        className="text-blue-500 hover:text-blue-700 p-1 rounded-full hover:bg-blue-100 transition-colors"
                        title="Sửa"
                      >
                        <FaEdit size={18} />
                      </button>
                      <button
                        onClick={() => handleSoftDelete(brand.MaThuongHieu)}
                        className="text-yellow-500 hover:text-yellow-700 p-1 rounded-full hover:bg-yellow-100 transition-colors"
                        title="Xóa mềm"
                      >
                        <FaTrash size={18} />
                      </button>
                      <button
                        onClick={() => handleHardDelete(brand.MaThuongHieu)}
                        className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 transition-colors"
                        title="Xóa vĩnh viễn"
                      >
                        <FaTrash size={18} />
                      </button>
                      {/* Optional: Restore button if brand.isDeleted is true and you have a restore endpoint */}
                      {/* {brand.isDeleted && (
                        <button
                          onClick={() => handleRestore(brand.MaThuongHieu)}
                          className="text-green-500 hover:text-green-700 p-1 rounded-full hover:bg-green-100 transition-colors"
                          title="Khôi phục"
                        >
                          <FaTrashRestore size={18} />
                        </button>
                      )} */}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-slate-500">
                    {searchTerm
                      ? "Không tìm thấy thương hiệu nào."
                      : "Chưa có dữ liệu thương hiệu."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {/* Basic Pagination Placeholder */}
        {filteredBrands.length > itemsPerPage && (
          <div className="mt-6 flex justify-center">
            <p className="text-sm text-slate-600">
              Đang hiển thị {Math.min(itemsPerPage, filteredBrands.length)} trên{" "}
              {filteredBrands.length} thương hiệu.
            </p>
            {/* Add actual pagination controls here if needed */}
          </div>
        )}
      </div>
    </div>
  );
}
