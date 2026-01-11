import { useState, useEffect } from "react";
import { Pencil, Eye, Printer, Check, Download, X } from "lucide-react";
import * as XLSX from "xlsx";
import { Link } from "react-router-dom";

export default function PurchaseBill() {
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editingOrder, setEditingOrder] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetchPurchaseOrders();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [filteredOrders, itemsPerPage]);

  const fetchPurchaseOrders = async () => {
    try {
      const response = await fetch("http://localhost:3001/hoadonnhaps");
      const data = await response.json();
      const ordersWithSuppliers = await Promise.all(
        data.map(async (order) => {
          const supplierResponse = await fetch(
            `http://localhost:3001/nhacungcaps/${order.MaNhaCungCap}`
          );
          const supplierData = await supplierResponse.json();
          const totalAmount = order.ChiTietHoaDon.reduce(
            (sum, item) => sum + item.SoLuongNhap * item.GiaNhap,
            0
          );
          return {
            ...order,
            NhaCungCap: supplierData[0],
            TongTien: totalAmount.toLocaleString("vi-VN") + " đ",
          };
        })
      );
      setPurchaseOrders(ordersWithSuppliers);
      setFilteredOrders(ordersWithSuppliers);
    } catch (error) {
      console.error("Error fetching purchase orders:", error);
    }
  };

  // Phân trang
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const paginatedOrders = filteredOrders.slice(
    indexOfFirstItem,
    indexOfLastItem
  );
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  const handlePageChange = (newPage) => {
    setCurrentPage(Math.max(1, Math.min(newPage, totalPages)));
  };

  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
  };

  const handleEditStatus = (order) => {
    setEditingOrder(order.MaHoaDonNhap);
    setNewStatus(order.TrangThai);
  };

  const handleSaveStatus = async (order) => {
    try {
      const response = await fetch(
        `http://localhost:3001/hoadonnhaps/${order.MaHoaDonNhap}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );
      if (response.ok) {
        order.TrangThai = newStatus;
        setEditingOrder(null);
        fetchPurchaseOrders();
      }
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredOrders);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "HoaDonNhap");
    XLSX.writeFile(workbook, "HoaDonNhap.xlsx");
  };

  const handleExportCSV = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      filteredOrders.map((order) => Object.values(order).join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "HoaDonNhap.csv");
    document.body.appendChild(link);
    link.click();
  };

  const handleSearchByDate = () => {
    const filtered = purchaseOrders.filter((order) => {
      const orderDate = new Date(order.NgayNhap);
      const start = new Date(startDate);
      const end = new Date(endDate);
      return orderDate >= start && orderDate <= end;
    });
    setFilteredOrders(filtered);
  };

  return (
    <div className="p-6 bg-sky-50 min-h-screen font-sans">
      <h1 className="text-3xl font-bold mb-4 text-slate-800">
        Quản lý hóa đơn nhập
      </h1>
      <button className="bg-blue-600 text-white py-2 px-4 mb-4 cursor-pointer rounded-md shadow-sm hover:bg-blue-700 transition-colors duration-200">
        <Link to={"/admin/pucharsebill-management/add"}>
          Tạo hóa đơn nhập
        </Link>
      </button>

      <div className="flex justify-between items-center mb-4">
        <div className="flex space-x-4 items-center">
          <select
            value={itemsPerPage}
            onChange={handleItemsPerPageChange}
            className="border border-slate-300 p-2 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="10">10 bản ghi/trang</option>
            <option value="20">20 bản ghi/trang</option>
            <option value="50">50 bản ghi/trang</option>
          </select>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border border-slate-300 p-2 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border border-slate-300 p-2 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            onClick={handleSearchByDate}
            className="bg-blue-600 text-white px-4 py-2 rounded-md shadow-sm hover:bg-blue-700 transition-colors duration-200"
          >
            Tìm kiếm
          </button>
        </div>
        <div className="flex space-x-4">
          <button
            onClick={handlePrint}
            className="bg-teal-500 text-white px-4 py-2 rounded-md flex items-center shadow-sm hover:bg-teal-600 transition-colors duration-200"
          >
            <Printer size={18} className="mr-2" /> In
          </button>
          <button
            onClick={handleExportExcel}
            className="bg-indigo-500 text-white px-4 py-2 rounded-md flex items-center shadow-sm hover:bg-indigo-600 transition-colors duration-200"
          >
            <Download size={18} className="mr-2" /> Xuất Excel
          </button>
          <button
            onClick={handleExportCSV}
            className="bg-sky-500 text-white px-4 py-2 rounded-md flex items-center shadow-sm hover:bg-sky-600 transition-colors duration-200"
          >
            <Download size={18} className="mr-2" /> Xuất CSV
          </button>
        </div>
      </div>

      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-blue-100 text-blue-900">
              <th className="p-3 border-b border-slate-200 font-semibold">
                Mã hóa đơn
              </th>
              <th className="p-3 border-b border-slate-200 font-semibold">
                Ngày nhập
              </th>
              <th className="p-3 border-b border-slate-200 font-semibold">
                Trạng thái
              </th>
              <th className="p-3 border-b border-slate-200 font-semibold">
                Nhà cung cấp
              </th>
              <th className="p-3 border-b border-slate-200 font-semibold">
                Tổng tiền
              </th>
              <th className="p-3 border-b border-slate-200 font-semibold text-center">
                Chức năng
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedOrders.map((order) => (
              <tr
                key={order.MaHoaDonNhap}
                className="hover:bg-sky-100/50 transition-colors duration-200"
              >
                <td className="p-3 border-b border-slate-200 text-slate-700">
                  {order.MaHoaDonNhap}
                </td>
                <td className="p-3 border-b border-slate-200 text-slate-700">
                  {new Date(order.NgayNhap).toLocaleDateString("vi-VN")}
                </td>
                <td className="p-3 border-b border-slate-200 text-slate-700 flex items-center">
                  {editingOrder === order.MaHoaDonNhap ? (
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="border border-slate-300 p-1 rounded-md focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="Chờ duyệt">Chờ duyệt</option>
                      <option value="Đã duyệt">Đã duyệt</option>
                      <option value="Hoàn thành">Hoàn thành</option>
                      <option value="Hủy">Hủy</option>
                    </select>
                  ) : (
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                      {order.TrangThai}
                    </span>
                  )}

                  {editingOrder === order.MaHoaDonNhap ? (
                    <button
                      className="ml-2 bg-teal-500 text-white p-1 rounded-md hover:bg-teal-600 transition-colors duration-200"
                      onClick={() => handleSaveStatus(order)}
                    >
                      <Check size={18} />
                    </button>
                  ) : (
                    <button
                      className="ml-2 bg-slate-400 text-white p-1 rounded-md hover:bg-slate-500 transition-colors duration-200"
                      onClick={() => handleEditStatus(order)}
                    >
                      <Pencil size={18} />
                    </button>
                  )}
                </td>
                <td className="p-3 border-b border-slate-200 text-slate-700">
                  {order.NhaCungCap.TenNhaCungCap}
                </td>
                <td className="p-3 border-b border-slate-200 text-slate-700">
                  {order.TongTien}
                </td>
                <td className="p-3 border-b border-slate-200 flex justify-center space-x-2">
                  <button
                    className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-colors duration-200"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <Eye size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center mt-4">
        <div className="text-sm text-slate-600">
          Hiển thị {indexOfFirstItem + 1} -{" "}
          {Math.min(indexOfLastItem, filteredOrders.length)} của{" "}
          {filteredOrders.length} bản ghi
        </div>
        <div className="flex space-x-1 items-center">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-2 border border-slate-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors"
          >
            Trước
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => handlePageChange(page)}
              className={`px-4 py-2 border border-slate-300 rounded-md transition-colors ${
                currentPage === page
                  ? "bg-blue-600 text-white"
                  : "hover:bg-slate-100"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-2 border border-slate-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors"
          >
            Sau
          </button>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50 p-4">
          <div className="bg-white shadow-2xl rounded-lg w-full max-w-2xl animate-fade-in-up">
            <div className="flex justify-between items-center border-b p-4">
              <h2 className="text-xl font-bold text-slate-800">
                Chi tiết hóa đơn {selectedOrder.MaHoaDonNhap}
              </h2>
              <button
                className="text-slate-500 hover:text-slate-800 p-1 rounded-full hover:bg-slate-200 transition-colors"
                onClick={() => setSelectedOrder(null)}
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-4">
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <p><strong>Nhà cung cấp:</strong> {selectedOrder.NhaCungCap.TenNhaCungCap}</p>
                    <p><strong>Số điện thoại:</strong> {selectedOrder.NhaCungCap.SDTNhaCungCap}</p>
                    <p><strong>Email:</strong> {selectedOrder.NhaCungCap.EmailNhaCungCap}</p>
                    <p><strong>Địa chỉ:</strong> {selectedOrder.NhaCungCap.DiaChiNhaCungCap}</p>
                </div>

              <h3 className="text-lg font-bold mt-4 text-slate-700 border-t pt-4">
                Chi tiết sản phẩm nhập:
              </h3>
              <ul className="max-h-60 overflow-y-auto mt-2 space-y-2">
                {selectedOrder.ChiTietHoaDon.map((detail) => (
                  <li
                    key={detail.MaChiTietHoaDonNhap}
                    className="border-b border-slate-200 p-2 flex justify-between items-center bg-slate-50/50 rounded"
                  >
                    <span>{detail.MaSanPham}</span>
                    <span>Số lượng: {detail.SoLuongNhap}</span>
                    <span className="font-semibold">
                      Giá nhập: {detail.GiaNhap.toLocaleString("vi-VN")} đ
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-end mt-6">
                <button
                  className="bg-slate-500 text-white px-4 py-2 rounded-lg hover:bg-slate-600 transition-colors duration-200"
                  onClick={() => setSelectedOrder(null)}
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}