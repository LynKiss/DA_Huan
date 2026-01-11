import React, { useMemo, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { ShoppingCart, ArrowLeft, QrCode, Truck, Wallet } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const CheckoutPage = () => {
  const { token } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // ƯU TIÊN: lấy từ location.state (đi từ cart sang)
  // FALLBACK: lấy từ sessionStorage (quay về từ cổng thanh toán)
  const stateItems = location.state?.items || [];
  const storedItems = JSON.parse(
    sessionStorage.getItem("checkout_items") || "[]"
  );
  const items = stateItems.length ? stateItems : storedItems;

  const isLoggedIn = Boolean(token);

  const [paymentMethod, setPaymentMethod] = useState("COD"); // COD | MOMO
  const [momoType, setMomoType] = useState("WALLET"); // WALLET | ATM | CARD
  const [isSubmitting, setIsSubmitting] = useState(false);

  // nhận thông báo lỗi từ ResultPayment khi thanh toán fail
  const [error, setError] = useState(location.state?.checkoutError || "");

  const [customerInfo, setCustomerInfo] = useState({
    TenKH: "",
    SDTKH: "",
    Email: "",
    DiaChiKH: "",
  });

  useEffect(() => {
    // Nếu đi từ cart sang thì lưu items lại để còn dùng sau redirect MoMo
    if (stateItems.length) {
      sessionStorage.setItem("checkout_items", JSON.stringify(stateItems));
    }
  }, [stateItems]);

  const totalAmount = useMemo(() => {
    return items.reduce(
      (sum, it) => sum + Number(it.SoLuong || 0) * Number(it.DonGia || 0),
      0
    );
  }, [items]);

  const formatVND = (n) => Number(n || 0).toLocaleString("vi-VN") + " ₫";

  // ✅ FIX ẢNH
  const resolveImage = (src) => {
    if (!src) return `${API_URL}/images/default-product.png`;
    if (src.startsWith("http")) return src;
    if (src.startsWith("/")) return `${API_URL}${src}`;
    return `${API_URL}/${src}`; // nếu backend bạn lưu "images/xxx.png" thì OK
    // nếu backend chỉ lưu "xxx.png" thì bạn đổi thành: return `${API_URL}/images/${src}`;
  };

  if (!items || items.length === 0) {
    return (
      <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center mt-20">
        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-slate-700 mb-4">
            Không có sản phẩm để thanh toán.
          </p>
          <button
            onClick={() => navigate("/cart")}
            className="px-4 py-2 rounded bg-blue-600 text-white"
          >
            Quay về giỏ hàng
          </button>
        </div>
      </div>
    );
  }

  const handleChangeCustomer = (e) => {
    const { name, value } = e.target;
    setCustomerInfo((prev) => ({ ...prev, [name]: value }));
  };

  const removePurchasedItemsFromCart = async () => {
    try {
      if (token) {
        const selectedCartIds = items.map((it) => it.MaGH).filter(Boolean);
        await Promise.all(
          selectedCartIds.map((maGH) =>
            axios.delete(`${API_URL}/giohangs/${maGH}`, {
              headers: { Authorization: `Bearer ${token}` },
            })
          )
        );
      } else {
        const selectedProductIds = items.map((it) => it.MaSP).filter(Boolean);
        const current = JSON.parse(sessionStorage.getItem("cart") || "[]");
        const updated = current.filter(
          (it) => !selectedProductIds.includes(it.MaSP)
        );
        sessionStorage.setItem("cart", JSON.stringify(updated));
      }
    } catch (e) {
      console.warn("Không thể xóa item khỏi giỏ hàng:", e);
    }
  };

  const createOrder = async () => {
    const hoadonban = {
      NgayBan: new Date().toISOString(),
      TrangThai: "Đang xử lý",
    };

    const danhsachChitiethoadonban = items.map((it) => ({
      MaSanPham: it.MaSP,
      SoLuongBan: it.SoLuong,
      DonGiaBan: it.DonGia,
      HinhAnh: it.HinhAnh,
    }));

    if (isLoggedIn) {
      const resp = await axios.post(
        `${API_URL}/hoadonbans`,
        { hoadonban, danhsachChitiethoadonban },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return { orderId: resp.data?.hoadonban?.MaHoaDonBan };
    }

    const { TenKH, SDTKH, DiaChiKH } = customerInfo;
    if (!TenKH || !SDTKH || !DiaChiKH) {
      throw new Error("Vui lòng nhập Họ tên, SĐT và Địa chỉ giao hàng.");
    }

    const resp = await axios.post(`${API_URL}/hoadonbans/non-account`, {
      hoadonban,
      danhsachChitiethoadonban,
      khachhang: customerInfo,
    });

    return { orderId: resp.data?.hoadonban?.MaHoaDonBan };
  };

  const handleConfirm = async () => {
    if (isSubmitting) return;
    setError("");
    setIsSubmitting(true);

    try {
      // tạo đơn khi bấm nút
      const created = await createOrder();
      const orderId = created.orderId;
      if (!orderId) throw new Error("Không lấy được mã đơn hàng sau khi tạo.");

      // COD -> báo thành công -> nhảy order history
      if (paymentMethod === "COD") {
        await removePurchasedItemsFromCart();
        sessionStorage.removeItem("checkout_items");
        alert("Đặt hàng thành công!");
        navigate("/order");
        return;
      }

      // MOMO -> tạo payUrl -> redirect
      if (paymentMethod === "MOMO") {
        // lưu lại items để nếu fail quay về checkout vẫn còn
        sessionStorage.setItem("checkout_items", JSON.stringify(items));

        const payResp = await axios.post(`${API_URL}/momos/create`, {
          orderId,
          amount: totalAmount,
          orderDescription: `Thanh toán đơn hàng #${orderId}`,
          method: momoType,
        });

        const payUrl =
          payResp.data?.data ||
          payResp.data?.payUrl ||
          payResp.data?.momo?.payUrl ||
          payResp.data?.momo?.deeplink;

        if (!payUrl)
          throw new Error(
            payResp.data?.message || "Không thể tạo link thanh toán MoMo."
          );

        // có thể xóa cart trước (tránh double order). Nếu bạn muốn an toàn hơn, xóa sau khi success, mình có thể đổi.
        await removePurchasedItemsFromCart();

        window.location.href = payUrl;
        return;
      }

      throw new Error("Phương thức thanh toán không hợp lệ.");
    } catch (e) {
      console.error(e);
      setError(e?.message || "Có lỗi xảy ra khi xử lý thanh toán.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-100 min-h-screen py-8 mt-20 md:mt-24">
      <div className="container mx-auto max-w-screen-xl px-4">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <ShoppingCart className="text-blue-600" size={22} />
              <h1 className="text-3xl font-bold text-slate-900">Thanh Toán</h1>
            </div>
            <p className="text-slate-500 mt-1">
              Xác nhận thông tin đơn hàng và chọn phương thức thanh toán.
            </p>
          </div>

          <button
            onClick={() => navigate("/cart")}
            className="h-10 px-4 rounded-lg border bg-white text-slate-700 hover:bg-slate-50 flex items-center gap-2"
          >
            <ArrowLeft size={18} />
            Quay lại giỏ hàng
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* LEFT */}
          <div className="lg:col-span-2 space-y-6">
            {/* Sản phẩm đã chọn */}
            <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h2 className="text-center font-semibold text-slate-800">
                  Sản phẩm đã chọn
                </h2>
              </div>

              <div className="p-5 space-y-4">
                {items.map((it) => (
                  <div
                    key={it.MaGH || it.MaSP}
                    className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 shadow-sm"
                  >
                    <img
                      src={resolveImage(it.HinhAnh)}
                      alt={it.TenSanPham || "Sản phẩm"}
                      className="w-16 h-16 object-cover rounded-lg border"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = `${API_URL}/images/default-product.png`;
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-800 line-clamp-2">
                        {it.TenSanPham}
                      </div>
                      <div className="text-sm text-slate-500 mt-1">
                        {formatVND(it.DonGia)} × {it.SoLuong}
                      </div>
                    </div>
                    <div className="font-bold text-slate-900">
                      {formatVND(Number(it.DonGia) * Number(it.SoLuong))}
                    </div>
                  </div>
                ))}

                {!isLoggedIn && (
                  <div className="mt-2 p-4 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="font-semibold text-slate-800 mb-3">
                      Thông tin nhận hàng
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <input
                        name="TenKH"
                        value={customerInfo.TenKH}
                        onChange={handleChangeCustomer}
                        className="w-full border rounded-lg px-3 py-2 bg-white"
                        placeholder="Họ và tên *"
                      />
                      <input
                        name="SDTKH"
                        value={customerInfo.SDTKH}
                        onChange={handleChangeCustomer}
                        className="w-full border rounded-lg px-3 py-2 bg-white"
                        placeholder="Số điện thoại *"
                      />
                      <input
                        name="Email"
                        value={customerInfo.Email}
                        onChange={handleChangeCustomer}
                        className="w-full border rounded-lg px-3 py-2 bg-white md:col-span-2"
                        placeholder="Email (tuỳ chọn)"
                      />
                      <input
                        name="DiaChiKH"
                        value={customerInfo.DiaChiKH}
                        onChange={handleChangeCustomer}
                        className="w-full border rounded-lg px-3 py-2 bg-white md:col-span-2"
                        placeholder="Địa chỉ giao hàng *"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Xác nhận & thanh toán */}
            <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h2 className="text-center font-semibold text-slate-800">
                  Xác nhận &amp; thanh toán
                </h2>
                <p className="text-center text-sm text-slate-500 mt-1">
                  Chọn phương thức bên phải, sau đó bấm tạo đơn hàng.
                </p>
              </div>

              <div className="p-5">
                {error && (
                  <div className="mb-3 text-sm text-red-600">{error}</div>
                )}

                <button
                  onClick={handleConfirm}
                  disabled={isSubmitting}
                  className="w-full h-12 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-60"
                >
                  {isSubmitting ? "Đang xử lý..." : "Tạo đơn hàng"}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="text-center font-semibold text-slate-800">
                Tóm tắt thanh toán
              </h2>
            </div>

            <div className="p-5">
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex justify-between">
                  <span>Tạm tính:</span>
                  <span className="font-semibold text-slate-800">
                    {formatVND(totalAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Phí vận chuyển:</span>
                  <span className="font-semibold text-slate-800">
                    Thỏa thuận
                  </span>
                </div>
              </div>

              <div className="my-4 border-t border-slate-200" />

              <div className="flex justify-between items-end">
                <div className="font-semibold text-slate-800">Tổng cộng:</div>
                <div className="text-2xl font-extrabold text-red-600">
                  {formatVND(totalAmount)}
                </div>
              </div>

              <div className="my-4 border-t border-slate-200" />

              <div className="text-sm text-slate-700 font-semibold mb-2 flex items-center gap-2">
                <Wallet size={16} className="text-slate-500" />
                Hỗ trợ thanh toán online
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "MOMO"}
                    onChange={() => setPaymentMethod("MOMO")}
                  />
                  <QrCode size={16} className="text-slate-600" />
                  <span className="text-slate-700">QR / MoMo</span>
                </label>

                {paymentMethod === "MOMO" && (
                  <div className="ml-7 mt-1 space-y-2">
                    <label className="flex items-center gap-2 text-sm text-slate-600">
                      <input
                        type="radio"
                        name="momoType"
                        value="WALLET"
                        checked={momoType === "WALLET"}
                        onChange={(e) => setMomoType(e.target.value)}
                      />
                      Ví MoMo (QR)
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-600">
                      <input
                        type="radio"
                        name="momoType"
                        value="ATM"
                        checked={momoType === "ATM"}
                        onChange={(e) => setMomoType(e.target.value)}
                      />
                      ATM nội địa
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-600">
                      <input
                        type="radio"
                        name="momoType"
                        value="CARD"
                        checked={momoType === "CARD"}
                        onChange={(e) => setMomoType(e.target.value)}
                      />
                      Thẻ quốc tế
                    </label>
                  </div>
                )}

                <label className="flex items-center gap-3 cursor-pointer select-none mt-2">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                  />
                  <Truck size={16} className="text-slate-600" />
                  <span className="text-slate-700">
                    Thanh toán khi nhận hàng
                  </span>
                </label>
              </div>

              <button
                onClick={() => navigate("/products")}
                className="mt-5 w-full h-11 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium flex items-center justify-center gap-2"
              >
                <ArrowLeft size={16} />
                Tiếp tục mua sắm
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
