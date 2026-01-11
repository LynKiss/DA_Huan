import React from "react";
import { ShoppingBag, AlertCircle } from "lucide-react"; // Thêm icon

const CartSummary = ({ total = 0, finalPrice = 0, onPurchase, disablePurchase, purchaseError }) => {
  return (
    <div className="p-6 bg-white rounded-lg shadow-xl border border-slate-200 sticky top-28"> {/* Sticky for scroll */}
      <h3 className="text-xl font-semibold mb-5 text-slate-800 border-b border-slate-200 pb-3">
        Tóm Tắt Đơn Hàng
      </h3>

      <div className="space-y-2.5 text-sm mb-4">
        <div className="flex justify-between text-slate-600">
          <span>Tạm tính:</span>
          <span className="font-medium text-slate-700">{total.toLocaleString('vi-VN')} đ</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Phí vận chuyển:</span>
          <span className="font-medium text-slate-700">Thỏa thuận</span> {/* Hoặc tính toán sau */}
        </div>
        {/* Thêm các dòng khác nếu cần ( giảm giá, voucher) */}
      </div>

      <div className="border-t border-slate-200 my-4"></div>

      <div className="flex justify-between items-center py-2 text-lg font-bold text-slate-900">
        <span>Tổng cộng:</span>
        <span className="text-2xl text-red-600">{finalPrice.toLocaleString('vi-VN')} đ</span>
      </div>
      <p className="text-xs text-slate-500 text-right mb-5">(Đã bao gồm VAT nếu có)</p>

        {purchaseError && (
            <div className="my-3 p-2.5 bg-red-50 text-red-700 border border-red-300 rounded-md text-xs flex items-center gap-2">
                <AlertCircle size={16} /> {purchaseError}
            </div>
        )}

      <button
        className={`
          w-full mt-4 px-6 py-3 bg-blue-600 text-white rounded-lg
          text-base font-semibold cursor-pointer
          transition-all duration-200 ease-in-out
          hover:bg-blue-700 hover:shadow-md
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
          disabled:bg-slate-400 disabled:cursor-not-allowed disabled:opacity-80 flex items-center justify-center gap-2
        `}
        onClick={onPurchase}
        disabled={disablePurchase}
      >
        <ShoppingBag size={20} />
        {disablePurchase && total > 0 ? "Vui lòng chọn sản phẩm" : "Tiến Hành Đặt Hàng"}
      </button>
       <p className="text-xs text-slate-500 mt-3 text-center">
            Bằng việc Đặt hàng, bạn đồng ý với <a href="/terms" className="text-blue-600 hover:underline">Điều khoản dịch vụ</a> của CoolComfort.
        </p>
    </div>
  );
};

export default CartSummary;