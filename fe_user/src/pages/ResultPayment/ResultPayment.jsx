import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

const ResultPayment = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    // Hỗ trợ 2 kiểu:
    // - kiểu bạn tự đặt: momo_code
    // - kiểu MoMo trả về chuẩn: resultCode
    const momoCode = searchParams.get("momo_code");
    const resultCode = searchParams.get("resultCode");
    const message = searchParams.get("message") || "";

    // Lấy mã code ưu tiên momo_code, nếu không có thì dùng resultCode
    const code =
      momoCode !== null
        ? String(momoCode)
        : resultCode !== null
        ? String(resultCode)
        : null;

    // orderId hệ thống: nếu backend return redirect thì có orderId; nếu MoMo direct về FE thì orderId là momoOrderId (cũng ok để hiển thị)
    const orderId = searchParams.get("orderId") || "";

    if (code === null) {
      // Không có code => người dùng vào trực tiếp /payment hoặc redirect thiếu query
      navigate("/checkout", {
        state: { checkoutError: "Không tìm thấy kết quả thanh toán." },
        replace: true,
      });
      return;
    }

    if (code === "0") {
      // Thành công
      sessionStorage.removeItem("checkout_items");
      alert("Đặt hàng thành công! Đơn hàng đã được xác nhận.");
      navigate("/order", { replace: true });
      return;
    }

    // Thất bại / hủy
    const msg = message || `Thanh toán MoMo thất bại (code: ${code})`;
    navigate("/checkout", {
      state: { checkoutError: msg, lastOrderId: orderId },
      replace: true,
    });
  }, [searchParams, navigate]);

  return null;
};

export default ResultPayment;
