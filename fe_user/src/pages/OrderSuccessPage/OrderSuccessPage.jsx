import React, { useState, useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import axios from "axios";
import PaymentMethod from "../../components/PaymentMethod/PaymentMethod";
import ZaloPayQR from "../../components/ZaloPayQR/ZaloPayQR";
import "./OrderSuccessPage.scss"; // Make sure this CSS file exists and is styled

const OrderSuccessPage = () => {
  const { maHoaDon } = useParams();
  const location = useLocation(); // Keep location for initial customer info display
  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isPaying, setIsPaying] = useState(false); // State for payment loading
  const [showZaloPayQR, setShowZaloPayQR] = useState(false);
  const [zaloPayData, setZaloPayData] = useState(null);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      if (!maHoaDon) {
        setError("Mã đơn hàng không hợp lệ.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const response = await axios.get(
          `http://localhost:3001/hoadonbans/${maHoaDon}`
        );
        if (response.data) {
          setOrderDetails(response.data);
          // Optionally update customer info from fetched order if more reliable
          // E.g., if location.state might be missing after a refresh
        } else {
          setError("Không tìm thấy thông tin đơn hàng.");
        }
      } catch (err) {
        console.error("Error fetching order details:", err);
        setError("Không thể tải thông tin đơn hàng. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [maHoaDon]);

  // Calculate total amount memoized or directly
  const totalAmount = orderDetails?.ChiTietHoaDon
    ? orderDetails.ChiTietHoaDon.reduce(
        (sum, item) => sum + item.SoLuongBan * item.DonGiaBan,
        0
      )
    : 0;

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
    setIsPaying(false);
  };

  // --- Render Logic ---

  if (loading)
    return <div className="loading">Đang tải thông tin đơn hàng...</div>;

  // Display error prominently if order details couldn't be loaded
  if (error && !orderDetails)
    return (
      <div className="order-success-container error-container">{error}</div>
    );

  // If orderDetails are loaded, proceed to render the page
  return (
    <div className="order-success-container">
      <div className="success-header">
        <h1>🎉 Đặt hàng thành công!</h1>
        <p>
          Cảm ơn bạn đã mua hàng. Vui lòng kiểm tra thông tin đơn hàng dưới đây.
        </p>
      </div>

      {/* Display error messages related to actions (like payment) */}
      {error && <div className="error-message">{error}</div>}

      <div className="order-summary">
        {/* Order Info */}
        <div className="order-info">
          <h2>Thông tin đơn hàng</h2>
          {orderDetails ? (
            <div className="info-grid">
              <div>
                <span>Mã đơn hàng:</span>
                <strong>#{orderDetails.MaHoaDonBan}</strong>
              </div>
              <div>
                <span>Ngày đặt:</span>
                <strong>
                  {new Date(orderDetails.NgayBan).toLocaleString("vi-VN")}
                </strong>
              </div>
              <div>
                <span>Trạng thái:</span>
                <strong
                  className={`status status-${
                    orderDetails.TrangThai?.toLowerCase().replace(
                      /\s+/g,
                      "-"
                    ) || "unknown"
                  }`}
                >
                  {orderDetails.TrangThai || "N/A"}
                </strong>
              </div>
            </div>
          ) : (
            <p>Không có thông tin đơn hàng.</p>
          )}
        </div>

        {/* Customer Info - Use fetched data if available, fallback to location state */}
        <div className="customer-info">
          <h2>Thông tin khách hàng</h2>
          <div className="info-grid">
            {/* Prefer fetched data if available */}
            <div>
              <span>Họ tên:</span>
              <strong>
                {orderDetails?.KhachHang?.TenKH ||
                  location.state?.khachhang?.TenKH ||
                  "Khách vãng lai"}
              </strong>
            </div>
            <div>
              <span>SĐT:</span>
              <strong>
                {orderDetails?.KhachHang?.SDTKH ||
                  location.state?.khachhang?.SDTKH ||
                  "N/A"}
              </strong>
            </div>
            <div>
              <span>Email:</span>
              <strong>
                {orderDetails?.KhachHang?.Email ||
                  location.state?.khachhang?.Email ||
                  "N/A"}
              </strong>
            </div>
            <div>
              <span>Địa chỉ:</span>
              <strong>
                {orderDetails?.KhachHang?.DiaChiKH ||
                  location.state?.khachhang?.DiaChiKH ||
                  "N/A"}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="order-items">
        <h2>Chi tiết đơn hàng</h2>
        {orderDetails?.ChiTietHoaDon?.length > 0 ? (
          <table className="order-table">
            <thead>
              <tr>
                <th className="product-col">Sản phẩm</th>
                <th>Số lượng</th>
                <th>Đơn giá</th>
                <th>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {orderDetails.ChiTietHoaDon.map((item) => (
                <tr
                  key={item.MaChiTietHoaDonBan || item.MaSanPham}
                  className="order-item"
                >
                  {" "}
                  {/* Use MaSanPham as fallback key if needed */}
                  <td>
                    <div className="product-info-order">
                      <img
                        src={
                          item.HinhAnh?.startsWith("http")
                            ? item.HinhAnh
                            : `http://localhost:3001${
                                item.HinhAnh || "/images/default-product.png"
                              }`
                        }
                        alt={item.TenSanPham || "Sản phẩm"}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "/images/default-product.png";
                        }}
                        className="product-thumbnail"
                      />
                      {/* Make sure TenSanPham is included in the API response */}
                      <span>
                        {item.TenSanPham || `Sản phẩm ID: ${item.MaSanPham}`}
                      </span>
                    </div>
                  </td>
                  <td className="quantity-col">{item.SoLuongBan}</td>
                  <td className="price-col">
                    {item.DonGiaBan?.toLocaleString()} ₫
                  </td>
                  <td className="total-col">
                    {(item.SoLuongBan * item.DonGiaBan)?.toLocaleString()} ₫
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>Không có chi tiết sản phẩm cho đơn hàng này.</p>
        )}
      </div>

      {/* Order Total */}
      {totalAmount > 0 && (
        <div className="order-total">
          <div className="total-row">
            <span>Tổng cộng:</span>
            <span className="total-amount">
              {totalAmount.toLocaleString()} ₫
            </span>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="next-steps">
        <p>
          Bạn có thể in hóa đơn hoặc tiến hành thanh toán online (nếu chưa thanh
          toán).
        </p>
        <div className="action-buttons">
          <button
            onClick={() => window.print()}
            className="print-button"
            disabled={isPaying}
          >
            <i className="fas fa-print"></i> In hóa đơn
          </button>
        </div>

        {/* Payment Method Selection */}
        {orderDetails &&
          (orderDetails.TrangThai === "Đang xử lý" ||
            orderDetails.TrangThai === "Chờ thanh toán") &&
          totalAmount > 0 && (
            <PaymentMethod
              onPaymentMethodSelect={handlePaymentMethodSelect}
              isPaying={isPaying}
              totalAmount={totalAmount}
              orderId={orderDetails.MaHoaDonBan}
            />
          )}
      </div>

      {/* ZaloPay QR Modal */}
      {showZaloPayQR && (
        <ZaloPayQR orderData={zaloPayData} onClose={handleCloseZaloPayQR} />
      )}
    </div>
  );
};

export default OrderSuccessPage;
