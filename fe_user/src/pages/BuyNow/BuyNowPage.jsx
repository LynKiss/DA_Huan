import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom"; // Import useNavigate
import axios from "axios";

const BuyNowPage = () => {
  const { id } = useParams();
  const navigate = useNavigate(); // Initialize useNavigate
  const [productData, setProductData] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [customerInfo, setCustomerInfo] = useState({
    TenKH: "",
    SDTKH: "",
    Email: "",
    DiaChiKH: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false); // State for loading during submission
  const [error, setError] = useState(null); // State for handling errors

  useEffect(() => {
    const fetchData = async () => {
      setError(null); // Reset error on ID change
      try {
        // Assuming the API returns an array even for a single ID, like [product]
        const productResponse = await axios.get(
          `http://localhost:3001/sanphams/${id}`
        );
        if (productResponse.data) {
          setProductData(productResponse.data);
        } else {
          // Handle case where product is not found
          setError("Không tìm thấy sản phẩm.");
          setProductData(null);
        }
      } catch (err) {
        console.error("API Error fetching product:", err);
        setError("Lỗi khi tải dữ liệu sản phẩm.");
        setProductData(null);
      }
    };

    fetchData();
  }, [id]);

  const handleIncrease = () => setQuantity((prev) => prev + 1);
  const handleDecrease = () => setQuantity((prev) => Math.max(1, prev - 1));

  const handleCustomerInfoChange = (e) => {
    const { name, value } = e.target;
    setCustomerInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault(); // Prevent default form submission
    setError(null); // Clear previous errors
    setIsSubmitting(true);

    if (!productData) {
      setError("Dữ liệu sản phẩm không hợp lệ.");
      setIsSubmitting(false);
      return;
    }

    // Basic validation (optional, but recommended)
    if (!customerInfo.TenKH || !customerInfo.SDTKH || !customerInfo.DiaChiKH) {
      setError(
        "Vui lòng điền đầy đủ thông tin bắt buộc (Họ tên, SĐT, Địa chỉ)."
      );
      setIsSubmitting(false);
      return;
    }

    const payload = {
      hoadonban: {
        NgayBan: new Date().toISOString(),
        TrangThai: "Đang xử lý", // Or your desired initial status
      },
      danhsachChitiethoadonban: [
        // Array with one item for the buy now product
        {
          MaSanPham: productData.MaSanPham, // Ensure MaSP is available in productData
          SoLuongBan: quantity,
          DonGiaBan: productData.Gia, // Use the current product price
          HinhAnh: productData.HinhAnh, // Include image if needed by backend/order history
        },
      ],
      khachhang: customerInfo, // Customer details
    };

    try {
      // Call the non-account API endpoint
      const result = await axios.post(
        "http://localhost:3001/hoadonbans/non-account",
        payload
      );

      // Navigate to order success page on successful order creation
      // Pass MaHoaDonBan and customer info if needed on the success page
      navigate(`/order-success/${result.data.hoadonban.MaHoaDonBan}`, {
        state: {
          khachhang: result.data.khachhang, // Pass customer data returned by API
          refresh: true, // Optional: flag for potential actions on success page
        },
      });
      // No need to clear session storage here as we are not using it for buy now
    } catch (err) {
      console.error("Lỗi khi tạo đơn hàng:", err);
      setError(
        err.response?.data?.message ||
          "Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại."
      );
    } finally {
      setIsSubmitting(false); // Re-enable button
    }
  };

  // Calculate total price
  const totalPrice = productData ? productData.Gia * quantity : 0;

  // --- Render Logic ---
  if (!productData && !error)
    return <div className="mt-52 p-4 text-center">Đang tải...</div>;
  if (error && !productData)
    return <div className="mt-52 p-4 text-center text-red-600">{error}</div>;
  if (!productData) return null; // Should not happen if error handling is correct, but good practice

  return (
    <div className="max-w-4xl mx-auto mt-28 p-4 mb-10">
      <h1 className="text-2xl font-bold mb-6 text-center">
        Thông tin đơn hàng
      </h1>

      {/* Product Summary Section */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4 border-b pb-2">Sản phẩm</h2>
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <img
            src={`http://localhost:3001${productData.HinhAnh}`}
            alt={productData.TenSP}
            className="w-24 h-24 sm:w-32 sm:h-32 object-contain rounded-lg border flex-shrink-0"
            onError={(e) => {
              e.target.onerror = null; // Prevent infinite loop if default also fails
              e.target.src = "/images/default-product.png"; // Path to your default image
            }}
          />

          <div className="flex-1 text-center sm:text-left">
            <h3 className="text-lg font-semibold mb-1">{productData.TenSP}</h3>
            <div className="text-gray-600 text-sm mb-2">
              Đơn giá: {productData.Gia.toLocaleString()} ₫
            </div>
            {/* Quantity Controls */}
            <div className="flex items-center justify-center sm:justify-start gap-4 mb-3">
              <span className="text-gray-700">Số lượng:</span>
              <div className="flex items-center border rounded-lg">
                <button
                  onClick={handleDecrease}
                  className="px-3 py-1 hover:bg-gray-100 disabled:opacity-50 rounded-l-lg"
                  disabled={quantity === 1 || isSubmitting}
                >
                  -
                </button>
                <span className="px-4 py-1 border-x w-12 text-center">
                  {quantity}
                </span>
                <button
                  onClick={handleIncrease}
                  className="px-3 py-1 hover:bg-gray-100 rounded-r-lg"
                  disabled={isSubmitting}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Total Price for the item */}
          <div className="text-right flex-shrink-0 mt-4 sm:mt-0">
            <div className="text-gray-700">Thành tiền:</div>
            <div className="text-red-600 font-bold text-xl">
              {totalPrice.toLocaleString()} ₫
            </div>
          </div>
        </div>
      </div>

      {/* Customer Information Form Section */}
      <form
        onSubmit={handleSubmitOrder}
        className="bg-white p-6 rounded-lg shadow-md"
      >
        <h2 className="text-xl font-semibold mb-4 border-b pb-2">
          Thông tin khách hàng
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Name Input */}
          <div className="form-group">
            <label
              htmlFor="TenKH"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Họ và tên <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="TenKH"
              name="TenKH"
              required
              value={customerInfo.TenKH}
              onChange={handleCustomerInfoChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              disabled={isSubmitting}
            />
          </div>

          {/* Phone Input */}
          <div className="form-group">
            <label
              htmlFor="SDTKH"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Số điện thoại <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              id="SDTKH"
              name="SDTKH"
              required
              value={customerInfo.SDTKH}
              onChange={handleCustomerInfoChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              disabled={isSubmitting}
            />
          </div>
        </div>

        {/* Email Input */}
        <div className="form-group mb-4">
          <label
            htmlFor="Email"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Email{" "}
            <span className="text-gray-500 text-xs">(không bắt buộc)</span>
          </label>
          <input
            type="email"
            id="Email"
            name="Email"
            value={customerInfo.Email}
            onChange={handleCustomerInfoChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            disabled={isSubmitting}
          />
        </div>

        {/* Address Input */}
        <div className="form-group mb-6">
          <label
            htmlFor="DiaChiKH"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Địa chỉ nhận hàng <span className="text-red-500">*</span>
          </label>
          <textarea
            id="DiaChiKH"
            name="DiaChiKH"
            required
            rows="3"
            value={customerInfo.DiaChiKH}
            onChange={handleCustomerInfoChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            disabled={isSubmitting}
          />
        </div>

        {/* Submit Button */}
        <div className="text-right">
          <button
            type="submit"
            className="bg-red-600 text-white px-8 py-3 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isSubmitting || !productData} // Disable if submitting or product data isn't loaded
          >
            {isSubmitting ? "Đang xử lý..." : "Xác nhận Mua hàng"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BuyNowPage;
