import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  ShoppingCart,
  CreditCard,
  Tag,
  Info,
  AlertCircle,
  Loader2,
} from "lucide-react"; // Thêm Loader2

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const ProductInfo = ({ product: initialProduct }) => {
  const { user, token } = useAuth();
  const [product, setProduct] = useState(initialProduct); // Sử dụng state nội bộ cho product
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [actionError, setActionError] = useState(null);
  const navigate = useNavigate();

  // Cập nhật state product nếu prop initialProduct thay đổi
  useEffect(() => {
    setProduct(initialProduct);
  }, [initialProduct]);

  // Hàm này phải được đặt bên ngoài component hoặc truyền vào như một prop nếu không dùng product từ state
  // Tuy nhiên, với cấu trúc này, nó nên ở trong component để truy cập product từ state
  const handleAddToCart = async () => {
    // Kiểm tra lại product từ state vì prop có thể chưa cập nhật nếu component cha không re-render đúng lúc
    if (!product || !product.MaSanPham) {
      setActionError("Thông tin sản phẩm không hợp lệ để thêm vào giỏ.");
      return;
    }
    setIsAddingToCart(true);
    setActionError(null);

    try {
      if (!user && !token) {
        // Guest user
        let cart = JSON.parse(sessionStorage.getItem("cart") || "[]");
        const existingItemIndex = cart.findIndex(
          (item) => item.MaSP === product.MaSanPham
        );

        if (existingItemIndex > -1) {
          cart[existingItemIndex].SoLuong =
            (cart[existingItemIndex].SoLuong || 0) + 1;
        } else {
          cart.push({
            MaSP: product.MaSanPham,
            SoLuong: 1,
            DonGia: product.Gia, // Đảm bảo Gia là số
            HinhAnh: product.HinhAnh,
            TenSanPham: product.TenSanPham,
          });
        }
        sessionStorage.setItem("cart", JSON.stringify(cart));
        alert("Đã thêm vào giỏ hàng!"); // Tạm thời, nên dùng toast
        window.dispatchEvent(new CustomEvent("cartUpdated")); // Gửi event để header cập nhật
        // Không cần navigate hay reload, React sẽ re-render nếu state thay đổi
      } else {
        // Logged-in user
        const cartItem = {
          MaSP: product.MaSanPham,
          SoLuong: 1,
          DonGia: product.Gia, // Đảm bảo Gia là số
          // Các trường khác HinhAnh, TenSanPham có thể không cần gửi lên nếu backend tự lấy từ MaSP
          // Nhưng gửi cũng không sao nếu backend chấp nhận
          HinhAnh: product.HinhAnh,
          TenSanPham: product.TenSanPham,
        };
        await axios.post(`${API_URL}/giohangs`, cartItem, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        alert("Thêm vào giỏ hàng thành công!"); // Tạm thời, nên dùng toast
        window.dispatchEvent(new CustomEvent("cartUpdated"));
      }
    } catch (error) {
      console.error("Lỗi khi thêm vào giỏ hàng:", error);
      let errorMessage = "Có lỗi xảy ra. Vui lòng thử lại.";
      if (error.response) {
        errorMessage = error.response.data?.message || "Lỗi từ máy chủ.";
        if (error.response.status === 401) {
          // Thay vì setActionError, chúng ta hiển thị modal đăng nhập
          // và có thể thông báo cho người dùng rằng họ cần đăng nhập
          setShowLoginModal(true);
          // Có thể không setActionError ở đây nếu modal đã đủ thông tin
          // setActionError("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.");
          return; // Dừng hàm sớm nếu cần đăng nhập
        }
      } else if (error.request) {
        errorMessage = "Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng.";
      } else {
        errorMessage = "Có lỗi khi thiết lập yêu cầu: " + error.message;
      }
      setActionError(errorMessage);
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleLoginConfirm = () => {
    navigate("/login", {
      state: { from: window.location.pathname + window.location.search },
    }); // Thêm search params nếu có
    setShowLoginModal(false);
  };

  // Component render khi product chưa được tải (từ state)
  if (!product) {
    return (
      <div className="p-6 text-center text-slate-500 flex items-center justify-center min-h-[300px]">
        <Loader2 size={28} className="animate-spin mr-2 text-blue-500" />
        Đang tải thông tin sản phẩm...
      </div>
    );
  }
  // Kiểm tra các trường bắt buộc của product trước khi render
  // Ví dụ, nếu TenSanPham là bắt buộc:
  if (!product.TenSanPham) {
    return (
      <div className="p-6 text-center text-red-500">
        <AlertCircle size={24} className="mx-auto mb-2" />
        Không thể hiển thị thông tin sản phẩm. Dữ liệu không đầy đủ.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl md:text-3xl font-bold text-slate-800 leading-tight">
        {product.TenSanPham || "Sản phẩm không tên"}
      </h1>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
        <span>
          Mã SP:{" "}
          <span className="font-medium text-slate-700">
            {product.MaSanPham || "N/A"}
          </span>
        </span>
        <span className="text-slate-300 hidden sm:inline">|</span>
        <span>
          Thương hiệu:{" "}
          <span className="font-medium text-blue-600">
            {product.ThuongHieu || "Chưa rõ"}
          </span>
        </span>
      </div>

      <div className="py-3">
        <span className="text-3xl md:text-4xl font-bold text-red-600">
          {typeof product.Gia === "string"
            ? product.Gia.toLocaleString("vi-VN")
            : "Liên hệ"}{" "}
          đ
        </span>

        {/* Ví dụ giá cũ
        {typeof product.GiaGoc === 'number' && product.GiaGoc > product.Gia && (
          <span className="ml-3 text-lg text-slate-400 line-through">
            {product.GiaGoc.toLocaleString('vi-VN')} đ
          </span>
        )} */}
      </div>

      <div className="flex items-center">
        <span className="text-sm font-medium text-slate-700 mr-2">
          Tình trạng:
        </span>
        {typeof product.SoLuong === "number" && product.SoLuong > 0 ? (
          <span className="px-2.5 py-0.5 text-xs font-semibold text-green-700 bg-green-100 border border-green-200 rounded-full">
            Còn Hàng ({product.SoLuong} sản phẩm)
          </span>
        ) : (
          <span className="px-2.5 py-0.5 text-xs font-semibold text-red-700 bg-red-100 border border-red-200 rounded-full">
            Hết Hàng
          </span>
        )}
      </div>

      {product.MoTaNgan && (
        <div className="pt-2">
          <h3 className="text-md font-semibold text-slate-700 mb-1 flex items-center">
            <Info size={18} className="mr-2 text-slate-500 shrink-0" /> Mô Tả
            Ngắn
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            {product.MoTaNgan}
          </p>
        </div>
      )}

      {actionError && (
        <div className="my-3 p-3 bg-red-50 text-red-700 border border-red-300 rounded-md text-sm flex items-center gap-2">
          <AlertCircle size={18} className="shrink-0" />{" "}
          <span>{actionError}</span>
        </div>
      )}

      <div className="pt-4 space-y-3 sm:space-y-0 sm:flex sm:flex-wrap sm:gap-4">
        <button
          onClick={handleAddToCart}
          disabled={
            isAddingToCart ||
            (typeof product.SoLuong === "number" && product.SoLuong === 0)
          }
          className="w-full sm:flex-1 flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-150 ease-in-out disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {isAddingToCart ? (
            <Loader2 size={20} className="animate-spin mr-2" />
          ) : (
            <ShoppingCart size={20} className="mr-2" />
          )}
          {isAddingToCart ? "Đang thêm..." : "Thêm vào giỏ"}
        </button>
        <button
          onClick={() => {
            if (!user && !token) {
              // Check cả token cho chắc chắn
              setShowLoginModal(true);
              return;
            }
            if (product && product.MaSanPham) {
              navigate(`/buy-now/${product.MaSanPham}&quantity=1`); // Sử dụng query params
            } else {
              setActionError(
                "Không thể mua ngay, thông tin sản phẩm bị thiếu."
              );
            }
          }}
          disabled={
            typeof product.SoLuong === "number" && product.SoLuong === 0
          }
          className="w-full sm:flex-1 flex items-center justify-center px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors duration-150 ease-in-out disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
        >
          <CreditCard size={20} className="mr-2" />
          Mua Ngay
        </button>
      </div>

      {showLoginModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          aria-labelledby="login-modal-title"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0"
            onClick={() => setShowLoginModal(false)}
            aria-hidden="true"
          />
          <div className="relative bg-white p-6 rounded-lg shadow-xl max-w-sm w-full mx-auto z-10 text-center">
            <h3
              id="login-modal-title"
              className="text-xl font-semibold mb-3 text-slate-800"
            >
              Yêu Cầu Đăng Nhập
            </h3>
            <p className="text-slate-600 mb-5 text-sm">
              Bạn cần đăng nhập để thực hiện hành động này. Chuyển đến trang
              đăng nhập?
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <button
                className="w-full order-1 sm:order-none sm:w-auto bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                onClick={handleLoginConfirm}
              >
                Đăng nhập
              </button>
              <button
                className="w-full order-2 sm:order-none sm:w-auto bg-slate-200 text-slate-700 px-5 py-2 rounded-md hover:bg-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-1"
                onClick={() => setShowLoginModal(false)}
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductInfo;
