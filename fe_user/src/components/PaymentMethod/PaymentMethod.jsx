import React, { useState } from "react";
import "./PaymentMethod.css";

const PaymentMethod = ({ totalAmount, orderId }) => {
  const [selectedMethod, setSelectedMethod] = useState("vnpay");
  const [momoType, setMomoType] = useState("WALLET"); // WALLET | ATM | CARD
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = async () => {
    if (isProcessing) return;
    setIsProcessing(true);

    try {
      let endpoint = "";
      let requestData = {};

      if (selectedMethod === "vnpay") {
        endpoint = "http://localhost:3001/thanhtoans/create_payment_url";
        requestData = {
          amount: totalAmount,
          orderId,
          orderDescription: `Thanh toán cho đơn hàng #${orderId}`,
        };
      } else if (selectedMethod === "zalopay") {
        endpoint = "http://localhost:3001/zalopays/create_payment_url";
        requestData = {
          amount: totalAmount,
          orderId,
          description: `Thanh toán cho đơn hàng #${orderId}`,
        };
      } else if (selectedMethod === "momo") {
        endpoint = "http://localhost:3001/momos/create";
        requestData = {
          amount: totalAmount,
          orderId,
          orderDescription: `Thanh toán đơn hàng #${orderId}`,
          method: momoType, // ✅ WALLET | ATM | CARD
        };
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });

      // nếu backend trả HTML lỗi (404/500), .json() sẽ crash => check trước
      const contentType = res.headers.get("content-type") || "";
      const payload = contentType.includes("application/json")
        ? await res.json()
        : { message: await res.text() };

      if (!res.ok) {
        throw new Error(payload?.message || "Không thể tạo thanh toán");
      }

      // --- VNPay ---
      if (selectedMethod === "vnpay") {
        if (payload.code === "00" && payload.data) {
          window.location.href = payload.data;
          return;
        }
      }

      // --- ZaloPay ---
      if (selectedMethod === "zalopay") {
        const payUrl =
          payload.order_url || payload.data?.order_url || payload.data;
        if (payUrl) {
          window.open(payUrl, "_blank");
          return;
        }
      }

      // --- MoMo ---
      if (selectedMethod === "momo") {
        // controller mình trả { code:"00", data: payUrl, momo: {...} }
        const payUrl =
          payload.data ||
          payload.payUrl ||
          payload.momo?.payUrl ||
          payload.momo?.deeplink;
        if (payUrl) {
          window.location.href = payUrl;
          return;
        }
      }

      throw new Error(payload.message || "Không thể tạo thanh toán");
    } catch (e) {
      console.error(e);
      alert("Lỗi tạo thanh toán: " + e.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="payment-method-container">
      <h3>Chọn phương thức thanh toán</h3>

      <div className="payment-methods">
        <label>
          <input
            type="radio"
            value="vnpay"
            checked={selectedMethod === "vnpay"}
            onChange={(e) => setSelectedMethod(e.target.value)}
            disabled={isProcessing}
          />
          VNPay
        </label>

        <label>
          <input
            type="radio"
            value="zalopay"
            checked={selectedMethod === "zalopay"}
            onChange={(e) => setSelectedMethod(e.target.value)}
            disabled={isProcessing}
          />
          ZaloPay
        </label>

        <label>
          <input
            type="radio"
            value="momo"
            checked={selectedMethod === "momo"}
            onChange={(e) => setSelectedMethod(e.target.value)}
            disabled={isProcessing}
          />
          MoMo
        </label>
      </div>

      {/* ✅ CHỈ HIỆN KHI CHỌN MOMO */}
      {selectedMethod === "momo" && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>
            Chọn hình thức thanh toán MoMo
          </div>

          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <label>
              <input
                type="radio"
                name="momoType"
                value="WALLET"
                checked={momoType === "WALLET"}
                onChange={(e) => setMomoType(e.target.value)}
                disabled={isProcessing}
              />
              Ví / QR (MoMo)
            </label>

            <label>
              <input
                type="radio"
                name="momoType"
                value="ATM"
                checked={momoType === "ATM"}
                onChange={(e) => setMomoType(e.target.value)}
                disabled={isProcessing}
              />
              ATM nội địa
            </label>

            <label>
              <input
                type="radio"
                name="momoType"
                value="CARD"
                checked={momoType === "CARD"}
                onChange={(e) => setMomoType(e.target.value)}
                disabled={isProcessing}
              />
              Thẻ quốc tế (Visa/Master)
            </label>
          </div>
        </div>
      )}

      <button onClick={handlePayment} disabled={isProcessing}>
        {isProcessing
          ? "Đang xử lý..."
          : selectedMethod === "momo"
          ? `Thanh toán MoMo (${momoType})`
          : `Thanh toán với ${selectedMethod}`}
      </button>
    </div>
  );
};

export default PaymentMethod;
