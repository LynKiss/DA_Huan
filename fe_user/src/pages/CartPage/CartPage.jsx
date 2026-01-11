import React, { useState, useEffect } from "react";
import axios from "axios";
import CartItem from "./CartItem";
import CartSummary from "./CartSummary";
import { useAuth } from "../../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { Loader2, ShoppingCart, AlertCircle, ArrowLeft } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const CartPage = () => {
  const { token } = useAuth();

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isChangeQuantity, setIsChangeQuantity] = useState(false); // trigger refetch (logged-in)
  const [selectedItems, setSelectedItems] = useState([]); // MaGH (logged-in) hoặc MaSP (guest)

  const [purchaseError, setPurchaseError] = useState(null); // lỗi khi bấm thanh toán

  const navigate = useNavigate();

  useEffect(() => {
    const fetchCartData = async () => {
      setLoading(true);
      setError(null);
      setPurchaseError(null);

      try {
        if (token) {
          // logged-in: lấy giỏ hàng từ backend
          sessionStorage.removeItem("cart"); // nếu đã login thì bỏ cart session của guest
          const response = await axios.get(
            `${API_URL}/giohangs/get-by-id-customer`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          setCartItems(response.data || []);
        } else {
          // guest: lấy giỏ hàng từ sessionStorage
          const cartSession = JSON.parse(
            sessionStorage.getItem("cart") || "[]"
          );
          setCartItems(cartSession);
        }
      } catch (err) {
        console.error("Fetch cart error:", err);
        setError(
          err.response?.data?.message ||
            "Không thể tải giỏ hàng. Vui lòng thử lại."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCartData();
  }, [token, isChangeQuantity]);

  const handleSelectItem = (identifier, isChecked) => {
    setSelectedItems((prev) =>
      isChecked ? [...prev, identifier] : prev.filter((id) => id !== identifier)
    );
  };

  const handleSelectAll = (isChecked) => {
    if (isChecked) {
      const allItemIds = cartItems.map((item) =>
        token ? item.MaGH : item.MaSP
      );
      setSelectedItems(allItemIds);
    } else {
      setSelectedItems([]);
    }
  };

  const isAllSelected =
    cartItems.length > 0 && selectedItems.length === cartItems.length;

  // Guest: update số lượng ngay tại UI + sessionStorage
  const handleQuantityChangeForGuest = (maSP, newQuantity) => {
    const updatedCart = cartItems.map((item) =>
      item.MaSP === maSP ? { ...item, SoLuong: newQuantity } : item
    );
    setCartItems(updatedCart);
    sessionStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  const handleRemoveItem = async (maSPToRemove, maGHToRemove) => {
    if (
      !window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này khỏi giỏ hàng?")
    )
      return;

    setError(null);
    setPurchaseError(null);

    try {
      if (token) {
        // logged-in: xóa bằng API (theo MaGH)
        await axios.delete(`${API_URL}/giohangs/${maGHToRemove}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        // cập nhật UI
        setCartItems((prev) => prev.filter((it) => it.MaGH !== maGHToRemove));
        setSelectedItems((prev) => prev.filter((id) => id !== maGHToRemove));
      } else {
        // guest: xóa trong sessionStorage
        const updated = cartItems.filter((it) => it.MaSP !== maSPToRemove);
        setCartItems(updated);
        sessionStorage.setItem("cart", JSON.stringify(updated));
        setSelectedItems((prev) => prev.filter((id) => id !== maSPToRemove));
      }
    } catch (err) {
      console.error("Remove item error:", err);
      setError(
        err.response?.data?.message || "Không thể xóa sản phẩm khỏi giỏ hàng."
      );
    }
  };

  // ✅ NEW: chuyển sang trang /checkout để chọn phương thức thanh toán
  const handleProceedToCheckout = () => {
    setPurchaseError(null);

    if (selectedItems.length === 0) {
      setPurchaseError("Vui lòng chọn ít nhất một sản phẩm để thanh toán.");
      return;
    }

    const selectedData = cartItems
      .filter((item) => selectedItems.includes(token ? item.MaGH : item.MaSP))
      .map((item) => ({
        MaGH: item.MaGH, // có thể undefined nếu guest
        MaSP: item.MaSP,
        TenSanPham: item.TenSanPham,
        SoLuong: item.SoLuong,
        DonGia: item.DonGia,
        HinhAnh: item.HinhAnh,
      }));

    navigate("/checkout", { state: { items: selectedData } });
  };

  const calculateTotal = () =>
    cartItems
      .filter((item) => selectedItems.includes(token ? item.MaGH : item.MaSP))
      .reduce((sum, item) => sum + item.SoLuong * item.DonGia, 0);

  const totalSelectedPrice = calculateTotal();

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-10rem)] text-slate-500 mt-20">
        <Loader2 size={32} className="animate-spin mr-3" />
        Đang tải giỏ hàng của bạn...
      </div>
    );
  }

  return (
    <div className="bg-slate-100 min-h-screen py-8 mt-20 md:mt-24">
      <div className="container mx-auto max-w-screen-xl px-4">
        <header className="mb-8 text-center lg:text-left">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 flex items-center justify-center lg:justify-start">
            <ShoppingCart size={36} className="mr-3 text-blue-600" />
            Giỏ Hàng Của Bạn
          </h1>
        </header>

        {error && (
          <div className="mb-6 p-4 bg-red-100 text-red-700 border border-red-300 rounded-lg flex items-center gap-2 shadow">
            <AlertCircle size={20} /> {error}
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-lg">
            <ShoppingCart size={64} className="mx-auto text-slate-300 mb-4" />
            <p className="text-xl text-slate-600 mb-2">
              Giỏ hàng của bạn hiện đang trống.
            </p>
            <p className="text-sm text-slate-500 mb-6">
              Hãy lựa chọn những sản phẩm tốt nhất cho gia đình bạn!
            </p>
            <Link
              to="/products"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm inline-flex items-center gap-2"
            >
              <ArrowLeft size={18} /> Tiếp Tục Mua Sắm
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white p-4 rounded-lg shadow-md flex justify-between items-center border-b border-slate-200">
                <label
                  htmlFor="select-all-items"
                  className="flex items-center text-sm text-slate-600 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    id="select-all-items"
                    className="form-checkbox h-5 w-5 text-blue-600 border-slate-300 rounded focus:ring-blue-500 mr-3"
                    checked={isAllSelected}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  />
                  Chọn tất cả ({cartItems.length} sản phẩm)
                </label>
              </div>

              {cartItems.map((item) => (
                <CartItem
                  key={item.MaGH ?? item.MaSP}
                  isLoggedIn={!!token}
                  maGH={item.MaGH}
                  maSP={item.MaSP}
                  image={item.HinhAnh}
                  title={item.TenSanPham}
                  price={item.DonGia}
                  quantity={item.SoLuong}
                  setIsChangeQuantity={setIsChangeQuantity}
                  isSelected={selectedItems.includes(item.MaGH ?? item.MaSP)}
                  onSelect={handleSelectItem}
                  onQuantityChange={handleQuantityChangeForGuest}
                  onRemove={handleRemoveItem}
                />
              ))}
            </div>

            {/* Cart Summary */}
            <div className="lg:col-span-1">
              <CartSummary
                total={totalSelectedPrice}
                finalPrice={totalSelectedPrice}
                onPurchase={handleProceedToCheckout}
                disablePurchase={selectedItems.length === 0}
                purchaseError={purchaseError}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
