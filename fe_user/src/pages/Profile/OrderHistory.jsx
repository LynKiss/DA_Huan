import React, { useState, useEffect } from "react";
import axios from "axios";
import PaymentMethod from "../../components/PaymentMethod/PaymentMethod";
import ZaloPayQR from "../../components/ZaloPayQR/ZaloPayQR";
// Removed SCSS import
// import { useAuth } from "../../context/AuthContext"; // Assuming useAuth provides context but token might not be needed here

const API_URL = "http://localhost:3001"; // Define API URL

const OrderHistory = ({ customer }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showZaloPayQR, setShowZaloPayQR] = useState(false);
  const [zaloPayData, setZaloPayData] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [error, setError] = useState(null); // State for fetch errors
  const [activeTab, setActiveTab] = useState("all");

  // Ensure customer object and MaKhachHang exist before fetching
  useEffect(() => {
    if (customer?.MaKhachHang) {
      fetchOrders(customer.MaKhachHang);
    } else {
      // setError("Thông tin khách hàng không hợp lệ để tải đơn hàng."); // More specific message
      // setLoading(false); // Set loading to false if customer is invalid
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer]); // Re-fetch if customer prop changes

  const fetchOrders = async (customerId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(
        `${API_URL}/hoadonbans/get-by-id-customer/${customerId}`
      );

      // Sort by date, newest first
      const sortedOrders = (response.data || []).sort((a, b) => {
        return new Date(b.NgayBan) - new Date(a.NgayBan);
      });

      setOrders(sortedOrders);
    } catch (error) {
      console.error("Lỗi khi lấy lịch sử đơn hàng:", error);
      setError("Không thể tải lịch sử đơn hàng. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  // --- Helper Functions ---
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch (e) {
      return "Ngày không hợp lệ";
    }
  };

  // Map status text to Tailwind color classes (Cool Blue Theme)
  const getStatusColorClass = (status) => {
    switch (status?.toLowerCase()) {
      case "đang xử lý":
        return "text-sky-600 bg-sky-100"; // Changed to sky
      case "đang giao":
        return "text-amber-600 bg-amber-100"; // Kept amber for "shipping" as it's distinct
      case "hoàn thành":
        return "text-green-600 bg-green-100"; // Kept green for "completed"
      case "đã hủy":
        return "text-red-600 bg-red-100"; // Kept red for "cancelled" as it's a negative state
      default:
        return "text-slate-500 bg-slate-100";
    }
  };
  const getStatusDotClass = (status) => {
    switch (status?.toLowerCase()) {
      case "đang xử lý":
        return "bg-sky-500";
      case "đang giao":
        return "bg-amber-500";
      case "hoàn thành":
        return "bg-green-500";
      case "đã hủy":
        return "bg-red-500";
      default:
        return "bg-slate-400";
    }
  };

  // --- Action Handlers ---
  const handleStatusUpdate = async (
    orderId,
    newStatus,
    confirmationMsg,
    successMsg,
    errorMsgPrefix
  ) => {
    if (window.confirm(confirmationMsg)) {
      try {
        await axios.put(`${API_URL}/hoadonbans/${orderId}`, {
          status: newStatus, // Ensure this matches your backend's expected field name for status
        });

        // Update state locally for immediate feedback
        setOrders((prevOrders) =>
          prevOrders.map((order) =>
            order.MaHoaDonBan === orderId
              ? { ...order, TrangThai: newStatus }
              : order
          )
        );
        alert(successMsg);
      } catch (error) {
        console.error(`${errorMsgPrefix} Error:`, error);
        alert(
          `Lỗi: ${
            error.response?.data?.message ||
            `Có lỗi xảy ra khi ${errorMsgPrefix.toLowerCase()}.`
          }`
        );
      }
    }
  };

  const handleCancelOrder = (orderId) => {
    handleStatusUpdate(
      orderId,
      "Đã hủy",
      "Bạn có chắc chắn muốn hủy đơn hàng này?",
      "Hủy đơn hàng thành công!",
      "Hủy đơn hàng"
    );
  };

  const handleReBuy = (orderId) => {
    // Note: "Re-buy" typically means creating a new order or adding items to cart.
    // Simply changing status might not be the desired "re-buy" UX.
    // This example just changes status. For a true re-buy, you'd interact with cart/checkout.
    handleStatusUpdate(
      orderId,
      "Đang xử lý",
      "Bạn có chắc chắn muốn đặt lại đơn hàng này (trạng thái sẽ thành 'Đang xử lý')?",
      "Đặt lại đơn hàng thành công! Đơn hàng đã được chuyển sang trạng thái 'Đang xử lý'.",
      "Đặt lại đơn hàng"
    );
  };

  // Function to handle payment method selection
  const handlePaymentMethodSelect = (method, data) => {
    if (method === "zalopay") {
      setZaloPayData(data);
      setShowZaloPayQR(true);
    }
  };

  // Function to close ZaloPay QR modal
  const handleCloseZaloPayQR = () => {
    setShowZaloPayQR(false);
    setZaloPayData(null);
    setSelectedOrder(null);
  };

  // Function to show payment options for an order
  const handleShowPaymentOptions = (order) => {
    setSelectedOrder(order);
  };

  // --- Render Logic ---

  if (!customer?.MaKhachHang && !loading) {
    // Check if customer is invalid and not loading
    return (
      <div className="text-center p-6 text-slate-500">
        Vui lòng đăng nhập để xem lịch sử đơn hàng.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center p-10 text-slate-500">
        <div className="w-5 h-5 border-2 border-sky-400 border-t-transparent rounded-full animate-spin mr-2"></div>
        Đang tải lịch sử đơn hàng...
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-6 text-red-500 bg-red-50 rounded-md">
        Lỗi: {error}
      </div>
    );
  }

  const filteredOrders = orders.filter(
    (order) =>
      activeTab === "all" || order.TrangThai?.toLowerCase() === activeTab
  );

  // Common button classes (Cool Blue Theme)
  const buttonBaseClasses =
    "px-3 py-1.5 rounded text-xs font-medium transition-colors border focus:outline-none focus:ring-2 focus:ring-offset-1 shadow-sm";
  const cancelButtonClasses = `${buttonBaseClasses} border-red-500 text-red-600 bg-white hover:bg-red-50 focus:ring-red-400`;
  const paymentButtonClasses = `${buttonBaseClasses} border-sky-500 text-sky-600 bg-white hover:bg-sky-50 focus:ring-sky-400`; // Changed to sky
  const rebuyButtonClasses = `${buttonBaseClasses} border-green-500 text-green-600 bg-white hover:bg-green-50 focus:ring-green-400`;

  return (
    <div className="w-full bg-white p-5 md:p-6 rounded-lg shadow-md">
      <h2 className="text-xl md:text-2xl font-bold text-sky-700 mb-6 border-b border-slate-200 pb-3">
        {" "}
        {/* Changed text color */}
        Đơn hàng của tôi
      </h2>

      {/* Tabs */}
      <div className="flex flex-wrap gap-x-3 gap-y-2 border-b border-slate-200 mb-6 pb-3">
        {" "}
        {/* Increased mb and pb */}
        {["all", "Đang xử lý", "Đang giao", "Hoàn thành", "Đã hủy"].map(
          (tab) => {
            const lowerTab = tab.toLowerCase();
            const isActive = activeTab === lowerTab;
            return (
              <button
                key={tab}
                className={`px-4 py-2 rounded-md text-sm font-medium border-b-2 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                  isActive
                    ? "border-sky-500 text-sky-600 bg-sky-50 focus:ring-sky-300" // Active state (Cool Blue)
                    : "border-transparent text-slate-500 hover:text-sky-600 hover:border-sky-300 hover:bg-sky-50 focus:ring-sky-300" // Inactive state
                }`}
                onClick={() => setActiveTab(lowerTab)}
              >
                {tab === "all" ? "Tất cả" : tab}
              </button>
            );
          }
        )}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mx-auto mb-3 text-slate-400"
          >
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
            <line x1="3" x2="21" y1="6" y2="6"></line>
            <path d="M16 10a4 4 0 0 1-8 0"></path>
          </svg>
          <p className="text-lg">
            {activeTab === "all"
              ? "Bạn chưa có đơn hàng nào."
              : `Không có đơn hàng nào ở trạng thái "${activeTab}".`}
          </p>
          <p className="text-sm text-slate-400 mt-1">
            Hãy bắt đầu mua sắm để xem đơn hàng của bạn tại đây.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => (
            <div
              key={order.MaHoaDonBan}
              className="border border-slate-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow duration-200 bg-white"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 pb-3 border-b border-slate-100">
                <div className="text-sm text-slate-600 mb-2 sm:mb-0">
                  <span className="font-medium text-slate-700">
                    Mã đơn:{" "}
                    <span className="text-sky-600">#{order.MaHoaDonBan}</span>
                  </span>
                  <span className="mx-1.5 text-slate-300">•</span>
                  <span>{formatDate(order.NgayBan)}</span>
                </div>
                <div
                  className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full ${getStatusColorClass(
                    order.TrangThai
                  )}`}
                >
                  <span
                    className={`w-2 h-2 mr-1.5 rounded-full ${getStatusDotClass(
                      order.TrangThai
                    )}`}
                  ></span>
                  {order.TrangThai || "Không xác định"}
                </div>
              </div>

              <div className="space-y-3 mb-4">
                {(order.ChiTietHoaDon || []).map((item) => (
                  <div
                    key={item.MaChiTietHoaDonBan || item.MaSanPham}
                    className="flex items-start sm:items-center gap-3 py-2 border-b border-slate-100 last:border-b-0"
                  >
                    <img
                      src={
                        item.HinhAnh?.startsWith("http")
                          ? item.HinhAnh
                          : `${API_URL}${
                              item.HinhAnh || "/images/default-product.png"
                            }`
                      }
                      alt={item.TenSanPham || "Sản phẩm"}
                      className="w-16 h-16 sm:w-20 sm:h-20 object-contain border border-slate-200 bg-slate-50 rounded-md flex-shrink-0 p-1"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `${API_URL}/images/default-product.png`;
                      }}
                    />
                    <div className="flex-grow min-w-0">
                      <p
                        className="text-sm font-medium text-slate-800 hover:text-sky-600 transition-colors line-clamp-2"
                        title={item.TenSanPham}
                      >
                        {item.TenSanPham || "Sản phẩm không tên"}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Số lượng: {item.SoLuongBan || "N/A"}
                      </p>
                      <p className="text-xs text-slate-500">
                        Giá: {(item.DonGiaBan || 0).toLocaleString()} ₫
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-sky-700 whitespace-nowrap flex-shrink-0 ml-2 sm:text-right">
                      {" "}
                      {/* Price on right for larger screens */}
                      {(
                        (item.DonGiaBan || 0) * (item.SoLuongBan || 0)
                      ).toLocaleString()}{" "}
                      ₫
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-slate-200 gap-3">
                <p className="text-base font-semibold text-slate-800 order-2 sm:order-1">
                  Tổng tiền:{" "}
                  <span className="text-sky-700 text-lg">
                    {" "}
                    {/* Changed color and size */}
                    {(order.ChiTietHoaDon || [])
                      .reduce(
                        (sum, item) =>
                          sum + (item.DonGiaBan * item.SoLuongBan || 0),
                        0
                      )
                      .toLocaleString()}{" "}
                    ₫
                  </span>
                </p>

                <div className="flex items-center gap-2 order-1 sm:order-2">
                  {order.TrangThai?.toLowerCase() === "đang xử lý" && (
                    <>
                      <button
                        onClick={() => handleCancelOrder(order.MaHoaDonBan)}
                        className={cancelButtonClasses}
                      >
                        Hủy đơn
                      </button>
                      <button
                        onClick={() => handleShowPaymentOptions(order)}
                        className={paymentButtonClasses}
                      >
                        Thanh toán
                      </button>
                    </>
                  )}
                  {order.TrangThai?.toLowerCase() === "đã hủy" && (
                    <button
                      onClick={() => handleReBuy(order.MaHoaDonBan)}
                      className={rebuyButtonClasses}
                    >
                      Mua lại
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Payment Method Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">
              Chọn phương thức thanh toán
            </h3>
            <PaymentMethod
              onPaymentMethodSelect={handlePaymentMethodSelect}
              isPaying={false}
              totalAmount={
                selectedOrder.ChiTietHoaDon?.reduce(
                  (sum, item) => sum + (item.DonGiaBan * item.SoLuongBan || 0),
                  0
                ) || 0
              }
              orderId={selectedOrder.MaHoaDonBan}
            />
            <button
              onClick={() => setSelectedOrder(null)}
              className="mt-4 w-full px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      {/* ZaloPay QR Modal */}
      {showZaloPayQR && (
        <ZaloPayQR orderData={zaloPayData} onClose={handleCloseZaloPayQR} />
      )}
    </div>
  );
};

export default OrderHistory;
