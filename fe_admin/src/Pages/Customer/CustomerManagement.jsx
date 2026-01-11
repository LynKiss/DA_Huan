import { useState, useEffect } from "react";
import { FaTrash, FaDownload, FaPrint } from "react-icons/fa";

// ✅ SỬA LỖI API: Sử dụng đúng port backend
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function CustomerTable() {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  // State for pagination (not implemented in logic, just for UI)
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const fetchCustomers = async () => {
    try {
      const response = await fetch(`${API_URL}/khachhangs`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      // Assuming 'inActive' is a property to filter out, otherwise adjust as needed
      setCustomers(data.filter((customer) => customer.inActive !== 1 && !customer.isDeleted));
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu khách hàng:", error);
      // Optionally, set an error state here to display to the user
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleDeleteCustomer = async (MaKhachHang) => {
    // Optional: Add a confirmation dialog here
    // if (!window.confirm("Bạn có chắc chắn muốn xoá khách hàng này?")) {
    //   return;
    // }
    try {
      // Assuming your API uses PUT for soft delete/block and expects MaKhachHang in the URL
      const response = await fetch(`${API_URL}/khachhangs/block/${MaKhachHang}`, {
        method: "PUT",
        // body: JSON.stringify({ inActive: 1 }), // Or whatever your API expects
        // headers: { 'Content-Type': 'application/json' },
      });

      if (response.ok) {
        fetchCustomers(); // Re-fetch to update the list
        // Or, for a more optimistic update:
        // setCustomers(customers.filter((customer) => customer.MaKhachHang !== MaKhachHang));
      } else {
        console.error("Lỗi khi xóa khách hàng:", await response.text());
      }
    } catch (error) {
      console.error("Lỗi khi xóa khách hàng:", error);
    }
  };

  const filteredCustomers = customers.filter((customer) =>
    customer.TenKH && customer.TenKH.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handlePrint = () => {
    // You might want to hide non-relevant parts of the page for printing
    // e.g., by adding a 'print-hidden' class to them and using @media print { .print-hidden { display: none; } }
    window.print();
  };

  const handleExportCSV = () => {
    const csvHeaders = ["Mã KH", "Tên khách hàng", "Số điện thoại", "Email", "Địa chỉ"];
    const csvRows = filteredCustomers.map((customer) => [
      `"${customer.MaKhachHang || ""}"`, // Enclose in quotes to handle potential commas in data
      `"${customer.TenKH || ""}"`,
      `"${customer.SDTKH || ""}"`,
      `"${customer.Email || ""}"`,
      `"${customer.DiaChiKH || ""}"`,
    ]);

    const csvContent = [
      csvHeaders.join(","),
      ...csvRows.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([`\uFEFF${csvContent}`], { type: "text/csv;charset=utf-8;" }); // Added BOM for Excel compatibility
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "danh_sach_khach_hang.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 bg-sky-50 min-h-screen">
      <h1 className="text-3xl font-bold text-sky-800 mb-8">
        Quản lý Khách hàng
      </h1>

      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <div className="flex items-center text-sm text-slate-600">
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
            <span>khách hàng</span>
          </div>
          <input
            type="text"
            placeholder="Tìm kiếm theo tên khách hàng..."
            className="border border-sky-300 px-4 py-2 rounded-md focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors w-full md:w-auto"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="mb-6 flex flex-col sm:flex-row gap-3">
          <button
            className="flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 rounded-md shadow-md hover:shadow-lg transition-all duration-150 text-sm font-medium"
            onClick={handlePrint}
          >
            <FaPrint /> In dữ liệu
          </button>
          <button
            className="flex items-center justify-center gap-2 bg-teal-500 hover:bg-teal-600 text-white px-5 py-2.5 rounded-md shadow-md hover:shadow-lg transition-all duration-150 text-sm font-medium"
            onClick={handleExportCSV}
          >
            <FaDownload /> Xuất CSV
          </button>
        </div>

        <div className="overflow-x-auto rounded-lg border border-sky-200">
          <table className="w-full min-w-[700px]">
            <thead className="bg-sky-700">
              <tr>
                <th className="p-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  Mã KH
                </th>
                <th className="p-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  Tên khách hàng
                </th>
                <th className="p-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  Số điện thoại
                </th>
                <th className="p-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  Email
                </th>
                <th className="p-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  Địa chỉ
                </th>
                <th className="p-3 text-center text-xs font-semibold text-white uppercase tracking-wider">
                  Chức năng
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-sky-100">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.slice(0, itemsPerPage).map((customer) => (
                  <tr key={customer.MaKhachHang} className="hover:bg-sky-50 transition-colors duration-150">
                    <td className="p-3 text-sm text-slate-700 whitespace-nowrap">{customer.MaKhachHang}</td>
                    <td className="p-3 text-sm text-slate-700 whitespace-nowrap">{customer.TenKH}</td>
                    <td className="p-3 text-sm text-slate-700 whitespace-nowrap">{customer.SDTKH}</td>
                    <td className="p-3 text-sm text-slate-700 whitespace-nowrap">{customer.Email}</td>
                    <td className="p-3 text-sm text-slate-700">{customer.DiaChiKH}</td>
                    <td className="p-3 text-center whitespace-nowrap">
                      <button
                        className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 transition-colors"
                        onClick={() => handleDeleteCustomer(customer.MaKhachHang)}
                        title="Xóa khách hàng"
                      >
                        <FaTrash size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-4 text-center text-slate-500">
                    {searchTerm ? "Không tìm thấy khách hàng nào." : "Không có dữ liệu khách hàng."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {/* Basic Pagination Placeholder - Logic not implemented */}
        {/* {filteredCustomers.length > itemsPerPage && (
          <div className="mt-6 flex justify-center">
            <p className="text-sm text-slate-600">Đang hiển thị {Math.min(itemsPerPage, filteredCustomers.length)} trên {filteredCustomers.length} khách hàng.</p>
             Add actual pagination controls here 
          </div>
        )} */}
      </div>
    </div>
  );
}