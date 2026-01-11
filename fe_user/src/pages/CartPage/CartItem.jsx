import React, { useState, useEffect } from "react";
import axios from "axios";
import { Trash2, Minus, Plus, AlertCircle, Loader2 } from "lucide-react"; // Thêm icons
import { useAuth } from "../../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const CartItem = ({
  isLoggedIn,
  maGH, // Mã Giỏ Hàng (cho logged-in)
  maSP, // Mã Sản Phẩm
  image,
  title,
  price = 0,
  quantity, // Số lượng từ backend (cho logged-in) hoặc session (guest)
  setIsChangeQuantity, // Trigger refetch cho parent (logged-in)
  isSelected,
  onSelect, // (identifier, isChecked) => void
  onQuantityChange, // (maSP, newQuantity) => void (chủ yếu cho guest UI update)
  onRemove, // (maSP) => void
}) => {
  const { token } = useAuth();
  const [localQuantity, setLocalQuantity] = useState(quantity); // Cho guest hoặc UI phản hồi nhanh
  const [isUpdatingQty, setIsUpdatingQty] = useState(false);
  const [updateError, setUpdateError] = useState(null);

  useEffect(() => {
    setLocalQuantity(quantity);
  }, [quantity]);

  const handleQuantityAction = async (type) => {
    if (isUpdatingQty) return;
    setUpdateError(null);

    const currentEffectiveQuantity = isLoggedIn ? quantity : localQuantity;
    let newQuantityAttempt =
      type === "increase"
        ? currentEffectiveQuantity + 1
        : currentEffectiveQuantity - 1;

    if (newQuantityAttempt < 1) {
      if (!isLoggedIn) return; // Guest không giảm dưới 1
      // Đối với người dùng đã đăng nhập, backend có thể xử lý xóa nếu số lượng về 0
    }

    if (!isLoggedIn) {
      setLocalQuantity(newQuantityAttempt < 1 ? 1 : newQuantityAttempt);
      onQuantityChange(maSP, newQuantityAttempt < 1 ? 1 : newQuantityAttempt);
      return;
    }

    // Logged-in user
    setIsUpdatingQty(true);
    try {
      const endpoint =
        type === "increase"
          ? `${API_URL}/giohangs/increase/${maGH}`
          : `${API_URL}/giohangs/decrease/${maGH}`; // Backend sẽ handle nếu quantity là 0 sau khi decrease

      await axios.put(
        endpoint,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsChangeQuantity((prev) => !prev); // Trigger parent refetch
    } catch (error) {
      console.error("Lỗi cập nhật số lượng:", error);
      setUpdateError(error.response?.data?.message || "Lỗi cập nhật số lượng.");
      // Không revert localQuantity vì parent sẽ refetch và cập nhật prop `quantity`
    } finally {
      setIsUpdatingQty(false);
    }
  };

  const handleDelete = () => {
    // onRemove sẽ gọi API hoặc xóa khỏi session storage và có confirm riêng
    onRemove(maSP, maGH); // Truyền cả maGH cho logged-in
  };

  const displayQuantity = isLoggedIn ? quantity : localQuantity;
  const finalPrice = (price || 0) * displayQuantity;

  return (
    <div className="flex flex-col sm:flex-row items-stretch gap-4 p-4 bg-white rounded-lg shadow-md border border-slate-200 mb-4 transition-all hover:shadow-lg">
      <div className="flex items-center flex-shrink-0 sm:mr-4">
        <input
          type="checkbox"
          className="form-checkbox h-5 w-5 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer flex-shrink-0"
          checked={isSelected}
          onChange={(e) => onSelect(isLoggedIn ? maGH : maSP, e.target.checked)}
          aria-label={`Chọn sản phẩm ${title}`}
        />
        <img
          src={
            image?.startsWith("http")
              ? image
              : image
              ? `${API_URL}${image}`
              : "/images/placeholder-ac.png"
          }
          alt={title || "Ảnh sản phẩm"}
          className="w-20 h-20 sm:w-24 sm:h-24 object-contain rounded-md ml-4 border border-slate-100 bg-slate-50"
          onError={(e) => {
            e.target.src = "/images/placeholder-ac.png";
          }}
        />
      </div>

      <div className="flex-grow flex flex-col justify-between py-1 min-w-0">
        <div>
          <h3
            className="text-sm sm:text-base font-semibold text-slate-800 line-clamp-2 hover:text-blue-600 transition-colors"
            title={title}
          >
            {/* <Link to={`/product/${maSP}`}>{title || 'Sản phẩm không tên'}</Link> */}{" "}
            {/* Optional: Link to product page */}
            {title || "Sản phẩm không tên"}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Mã SP: {maSP}</p>
        </div>
        {updateError && (
          <p className="text-xs text-red-600 mt-1 flex items-center">
            <AlertCircle size={14} className="mr-1" /> {updateError}
          </p>
        )}
        <div className="sm:hidden text-sm font-semibold text-blue-600 mt-2">
          {(price || 0).toLocaleString("vi-VN")} đ
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-3 sm:gap-6 mt-2 sm:mt-0 flex-shrink-0">
        <div className="hidden sm:block text-sm font-semibold text-blue-600 whitespace-nowrap self-center min-w-[90px] text-right">
          {(price || 0).toLocaleString("vi-VN")} đ
        </div>

        <div className="flex items-center border border-slate-300 rounded-md h-9 self-center">
          <button
            className="px-2.5 h-full flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none rounded-l-md transition-colors"
            onClick={() => handleQuantityAction("decrease")}
            disabled={isUpdatingQty || displayQuantity <= 1}
            aria-label="Giảm số lượng"
          >
            <Minus size={16} />
          </button>
          <span className="px-3 h-full flex items-center justify-center text-sm font-medium text-center w-10 border-l border-r border-slate-300 bg-white">
            {isUpdatingQty ? (
              <Loader2 size={16} className="animate-spin text-blue-500" />
            ) : (
              displayQuantity
            )}
          </span>
          <button
            className="px-2.5 h-full flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none rounded-r-md transition-colors"
            onClick={() => handleQuantityAction("increase")}
            disabled={isUpdatingQty}
            aria-label="Tăng số lượng"
          >
            <Plus size={16} />
          </button>
        </div>

        <div className="text-sm sm:text-base font-bold text-red-600 whitespace-nowrap self-center min-w-[100px] text-right">
          {finalPrice.toLocaleString("vi-VN")} đ
        </div>

        <button
          className="p-2 text-slate-500 hover:text-red-600 transition-colors focus:outline-none self-center"
          onClick={handleDelete}
          aria-label={`Xóa ${title}`}
          title="Xóa sản phẩm"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

export default CartItem;
