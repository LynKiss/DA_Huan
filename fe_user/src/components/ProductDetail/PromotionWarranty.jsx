import React from "react";
import { Gift, ShieldCheck, CreditCard, Truck } from "lucide-react"; // Using Lucide for consistency

const PromotionWarranty = ({ product }) => { // product might be useful for product-specific promos
  // Placeholder data - replace with dynamic data from product or global settings
  const promotions = [
    { Icon: Truck, text: "Miễn phí vận chuyển toàn quốc cho đơn hàng từ 2.000.000đ." },
    { Icon: CreditCard, text: "Hỗ trợ trả góp 0% lãi suất qua thẻ tín dụng (Xem chi tiết)." },
    { Icon: Gift, text: "Tặng gói vật tư lắp đặt cơ bản trị giá 500.000đ." },
  ];

  const warrantyInfo = {
    Icon: ShieldCheck,
    text: "Bảo hành chính hãng 24 tháng tại nhà, máy nén 10 năm (theo chính sách hãng).",
  };

  return (
    <div className="space-y-6">
      {/* Promotions Section */}
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center">
          <Gift size={20} className="mr-2 text-red-500" /> Ưu Đãi & Khuyến Mãi
        </h3>
        {promotions.length > 0 ? (
          <ul className="space-y-2.5 pl-1">
            {promotions.map((promo, index) => (
              <li key={index} className="flex items-start text-sm">
                <promo.Icon size={18} className="text-green-600 mr-2.5 mt-0.5 flex-shrink-0" />
                <span className="text-slate-700">{promo.text}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">Hiện chưa có ưu đãi đặc biệt cho sản phẩm này.</p>
        )}
      </div>

      {/* Warranty Section */}
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center">
          <warrantyInfo.Icon size={20} className="mr-2 text-blue-600" /> Chính Sách Bảo Hành
        </h3>
        <div className="flex items-start text-sm">
            <ShieldCheck size={18} className="text-blue-600 mr-2.5 mt-0.5 flex-shrink-0 opacity-0" /> {/* Hidden icon for alignment */}
            <span className="text-slate-700">{warrantyInfo.text}</span>
        </div>
        <p className="text-xs text-slate-500 mt-2 pl-8">
            (Vui lòng liên hệ hotline <a href="tel:18001234" className="text-blue-600 hover:underline">1800-1234</a> để biết thêm chi tiết về điều kiện bảo hành.)
        </p>
      </div>
    </div>
  );
};

export default PromotionWarranty;