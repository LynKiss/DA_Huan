import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

export default function PaymentResult() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const orderId = params.get("orderId");
    const vnpCode = params.get("vnp_code"); // "00" thành công
    const message = params.get("message");

    if (vnpCode === "00") {
      // thành công -> chuyển sang trang success
      navigate(`/order-success/${orderId}`);
    } else {
      // thất bại -> chuyển trang fail
      navigate(`/payment-failed/${orderId}?msg=${message || ""}`);
    }
  }, [params, navigate]);

  return <div className="p-6">Đang xử lý kết quả thanh toán...</div>;
}
