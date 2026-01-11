import { useState, useEffect } from "react";
import { Pencil, Eye, Check, Search, Download } from "lucide-react";
import * as XLSX from "xlsx";

export default function SaleBill() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editingOrder, setEditingOrder] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [customerInfo, setCustomerInfo] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetch("http://localhost:3001/hoadonbans")
      .then((response) => response.json())
      .then((data) => {
        const ordersWithTotal = data.map((order) => ({
          ...order,
          ThanhTien: order.ChiTietHoaDon.reduce(
            (total, item) => total + item.SoLuongBan * item.DonGiaBan,
            0
          ),
        }));
        setOrders(ordersWithTotal);
      });

    fetch("http://localhost:3001/khachhangs")
      .then((response) => response.json())
      .then((data) => setCustomers(data));
  }, []);

  // Phân trang
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentOrders = orders.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(orders.length / itemsPerPage);

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const handleEditStatus = (order) => {
    setEditingOrder(order.MaHoaDonBan);
    setNewStatus(order.TrangThai);
  };

  const handleSaveStatus = async (order) => {
    try {
      const response = await fetch(
        `http://localhost:3001/hoadonbans/${order.MaHoaDonBan}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (!response.ok) throw new Error("Cập nhật trạng thái thất bại");

      const updatedOrders = orders.map((o) =>
        o.MaHoaDonBan === order.MaHoaDonBan ? { ...o, TrangThai: newStatus } : o
      );
      setOrders(updatedOrders);
      setEditingOrder(null);
      alert("Cập nhật trạng thái thành công!");
    } catch (error) {
      console.error("Lỗi khi cập nhật trạng thái:", error);
      alert("Có lỗi xảy ra khi cập nhật trạng thái");
    }
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    fetch(`http://localhost:3001/khachhangs/${order.MaKhachHang}`)
      .then((response) => response.json())
      .then((data) => setCustomerInfo(data[0]));
  };

  const handleSearch = () => {
    fetch("http://localhost:3001/hoadonbans")
      .then((response) => response.json())
      .then((data) => {
        const filteredOrders = data.filter((order) => {
          const orderDate = new Date(order.NgayBan);
          // Adjust for timezone issues if necessary, ensure dates are compared correctly
          const start = startDate ? new Date(startDate + "T00:00:00") : null;
          const end = endDate ? new Date(endDate + "T23:59:59") : null;

          if (start && end) {
            return orderDate >= start && orderDate <= end;
          } else if (start) {
            return orderDate >= start;
          } else if (end) {
            return orderDate <= end;
          }
          return true; // No date filter applied
        });
        const ordersWithTotal = filteredOrders.map((order) => ({
          ...order,
          ThanhTien: order.ChiTietHoaDon.reduce(
            (total, item) => total + item.SoLuongBan * item.DonGiaBan,
            0
          ),
        }));
        setOrders(ordersWithTotal);
        setCurrentPage(1);
      });
  };

  const handleExport = () => {
    const exportData = [];
    exportData.push([
      "Mã HĐ",
      "Ngày bán",
      "Trạng thái",
      "Khách hàng",
      "Điện thoại",
      "Tổng tiền",
      "Sản phẩm",
      "Số lượng",
      "Đơn giá",
      "Thành tiền",
      "Hình ảnh",
    ]);

    orders.forEach((order) => {
      const customer = customers.find(
        (c) => c.MaKhachHang === order.MaKhachHang
      );
      exportData.push([
        order.MaHoaDonBan,
        new Date(order.NgayBan).toLocaleDateString("vi-VN"),
        order.TrangThai,
        customer?.TenKH || "Không xác định",
        customer?.SDTKH || "",
        order.ThanhTien.toLocaleString("vi-VN") + " đ",
        "",
        "",
        "",
        "",
        "",
      ]);

      order.ChiTietHoaDon.forEach((detail) => {
        exportData.push([
          "",
          "",
          "",
          "",
          "",
          "",
          detail.TenSanPham,
          detail.SoLuongBan,
          detail.DonGiaBan.toLocaleString("vi-VN") + " đ",
          (detail.SoLuongBan * detail.DonGiaBan).toLocaleString("vi-VN") + " đ",
          detail.HinhAnh,
        ]);
      });
      exportData.push(new Array(11).fill("")); // Empty row for spacing
    });

    const ws = XLSX.utils.aoa_to_sheet(exportData);
    ws["!cols"] = [
      { wch: 12 },
      { wch: 12 },
      { wch: 15 },
      { wch: 25 },
      { wch: 15 },
      { wch: 15 },
      { wch: 30 },
      { wch: 10 },
      { wch: 15 },
      { wch: 15 },
      { wch: 30 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "BaoCaoHoaDon");
    XLSX.writeFile(
      wb,
      `BaoCaoHoaDon_${new Date().toISOString().split("T")[0]}.xlsx`
    );
  };

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Hoàn thành":
        return "bg-green-100 text-green-700";
      case "Đang xử lý":
        return "bg-yellow-100 text-yellow-700";
      case "Đã hủy":
        return "bg-red-100 text-red-700";
      default:
        return "bg-sky-100 text-sky-700";
    }
  };

  return (
    <div className="p-6 bg-sky-50 min-h-screen font-sans">
      <h1 className="text-3xl font-bold mb-6 text-sky-700">
        Quản lý hóa đơn bán
      </h1>

      <div className="mb-6 p-4 bg-white shadow-lg rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div className="flex flex-col sm:flex-row gap-3">
            <div>
              <label
                htmlFor="startDate"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Từ ngày
              </label>
              <input
                type="date"
                id="startDate"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border border-sky-300 p-2 rounded-md w-full focus:ring-sky-500 focus:border-sky-500"
              />
            </div>
            <div>
              <label
                htmlFor="endDate"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Đến ngày
              </label>
              <input
                type="date"
                id="endDate"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border border-sky-300 p-2 rounded-md w-full focus:ring-sky-500 focus:border-sky-500"
              />
            </div>
            <button
              className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-md flex items-center justify-center sm:self-end h-10 mt-2 sm:mt-0"
              onClick={handleSearch}
            >
              <Search size={18} className="mr-2" />
              Tìm kiếm
            </button>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-start md:justify-end">
            <div>
              <label
                htmlFor="itemsPerPage"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Hiển thị
              </label>
              <select
                id="itemsPerPage"
                value={itemsPerPage}
                onChange={handleItemsPerPageChange}
                className="border border-sky-300 p-2 rounded-md w-full sm:w-auto focus:ring-sky-500 focus:border-sky-500 h-10"
              >
                <option value={5}>5 / trang</option>
                <option value={10}>10 / trang</option>
                <option value={15}>15 / trang</option>
                <option value={20}>20 / trang</option>
              </select>
            </div>
            <button
              className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-md flex items-center justify-center sm:self-end h-10 mt-2 sm:mt-0"
              onClick={handleExport}
            >
              <Download size={18} className="mr-2" />
              Xuất Excel
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white shadow-xl rounded-lg overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-sky-100 border-b border-sky-300">
              <th className="p-3 text-sm font-semibold text-sky-700">
                Mã hóa đơn
              </th>
              <th className="p-3 text-sm font-semibold text-sky-700">
                Ngày bán
              </th>
              <th className="p-3 text-sm font-semibold text-sky-700">
                Trạng thái
              </th>
              <th className="p-3 text-sm font-semibold text-sky-700">
                Khách hàng
              </th>
              <th className="p-3 text-sm font-semibold text-sky-700">
                Thành Tiền
              </th>
              <th className="p-3 text-sm font-semibold text-sky-700 text-center">
                Chức năng
              </th>
            </tr>
          </thead>
          <tbody>
            {currentOrders.map((order) => {
              const customer = customers.find(
                (c) => c.MaKhachHang === order.MaKhachHang
              );
              return (
                <tr
                  key={order.MaHoaDonBan}
                  className="border-b border-sky-200 hover:bg-sky-50 transition-colors"
                >
                  <td className="p-3 text-sm text-gray-700">
                    {order.MaHoaDonBan}
                  </td>
                  <td className="p-3 text-sm text-gray-700">
                    {new Date(order.NgayBan).toLocaleDateString("vi-VN")}
                  </td>
                  <td className="p-3 text-sm text-gray-700">
                    <div className="flex items-center space-x-2">
                      {editingOrder === order.MaHoaDonBan ? (
                        <select
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value)}
                          className="border border-sky-300 p-1 rounded-md text-sm focus:ring-sky-500 focus:border-sky-500"
                        >
                          <option value="Đang xử lý">Đang xử lý</option>
                          <option value="Hoàn thành">Hoàn thành</option>
                          <option value="Đã hủy">Đã hủy</option>
                        </select>
                      ) : (
                        <span
                          className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusClass(
                            order.TrangThai
                          )}`}
                        >
                          {order.TrangThai}
                        </span>
                      )}
                      {editingOrder === order.MaHoaDonBan ? (
                        <button
                          className="p-1.5 bg-green-500 hover:bg-green-600 text-white rounded-md"
                          onClick={() => handleSaveStatus(order)}
                          title="Lưu"
                        >
                          <Check size={16} />
                        </button>
                      ) : (
                        <button
                          className="p-1.5 bg-sky-500 hover:bg-sky-600 text-white rounded-md"
                          onClick={() => handleEditStatus(order)}
                          title="Sửa trạng thái"
                        >
                          <Pencil size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="p-3 text-sm text-gray-700">
                    {customer?.TenKH || "Không xác định"}
                  </td>
                  <td className="p-3 text-sm text-gray-700 whitespace-nowrap">
                    {order.ThanhTien.toLocaleString("vi-VN")} đ
                  </td>
                  <td className="p-3 text-sm text-gray-700 text-center">
                    <button
                      className="p-2 bg-sky-600 hover:bg-sky-700 text-white rounded-md"
                      onClick={() => handleViewDetails(order)}
                      title="Xem chi tiết"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 0 && (
        <div className="flex justify-center items-center mt-6 space-x-1">
          <button
            onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
            className={`px-3 py-1.5 rounded-md text-sm font-medium ${
              currentPage === 1
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-sky-600 hover:bg-sky-700 text-white"
            }`}
          >
            Trước
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
            <button
              key={number}
              onClick={() => paginate(number)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium ${
                currentPage === number
                  ? "bg-sky-700 text-white"
                  : "bg-sky-200 hover:bg-sky-300 text-sky-700"
              }`}
            >
              {number}
            </button>
          ))}

          <button
            onClick={() => paginate(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
            className={`px-3 py-1.5 rounded-md text-sm font-medium ${
              currentPage === totalPages || totalPages === 0
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-sky-600 hover:bg-sky-700 text-white"
            }`}
          >
            Sau
          </button>
        </div>
      )}

      {selectedOrder && customerInfo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="mt-6 p-6 bg-white shadow-2xl rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-sky-700">
                Chi tiết hóa đơn {selectedOrder.MaHoaDonBan}
              </h2>
              <button
                className="text-gray-500 hover:text-red-600"
                onClick={() => setSelectedOrder(null)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-7 h-7"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 border-b border-sky-200 pb-4">
              <div>
                <p className="text-sm text-gray-600">Khách hàng:</p>
                <p className="font-semibold text-sky-800">
                  {customerInfo.TenKH}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Điện thoại:</p>
                <p className="font-semibold text-sky-800">
                  {customerInfo.SDTKH}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email:</p>
                <p className="font-semibold text-sky-800">
                  {customerInfo.Email || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Địa chỉ:</p>
                <p className="font-semibold text-sky-800">
                  {customerInfo.DiaChiKH}
                </p>
              </div>
            </div>

            <h3 className="text-xl font-semibold mt-4 mb-3 text-sky-700">
              Chi tiết sản phẩm:
            </h3>
            <ul className="space-y-4">
              {selectedOrder.ChiTietHoaDon.map((detail) => (
                <li
                  key={detail.MaChiTietHoaDonBan}
                  className="border-b border-sky-100 p-3 flex items-start sm:items-center gap-4 hover:bg-sky-50 rounded-md"
                >
                  <img
                    src={`http://localhost:3001/${detail.HinhAnh}`}
                    alt={detail.TenSanPham}
                    className="w-20 h-20 object-contain rounded-md border border-sky-200 bg-white flex-shrink-0"
                  />
                  <div className="flex-grow">
                    <p className="font-semibold text-md text-sky-800">
                      {detail.TenSanPham}
                    </p>
                    <p className="text-sm text-gray-600">
                      Số lượng: {detail.SoLuongBan}
                    </p>
                    <p className="text-sm text-gray-600">
                      Đơn giá: {detail.DonGiaBan.toLocaleString("vi-VN")} đ
                    </p>
                    <p className="text-sky-600 font-medium mt-1">
                      Thành tiền:{" "}
                      {(detail.SoLuongBan * detail.DonGiaBan).toLocaleString(
                        "vi-VN"
                      )}{" "}
                      đ
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-6 pt-4 border-t border-sky-200 flex flex-col sm:flex-row justify-between items-center gap-3">
              <p className="text-xl font-bold text-sky-700">
                Tổng cộng:{" "}
                <span className="text-red-600">
                  {selectedOrder.ThanhTien.toLocaleString("vi-VN")} đ
                </span>
              </p>
              <button
                className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2.5 rounded-md"
                onClick={() => setSelectedOrder(null)}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
