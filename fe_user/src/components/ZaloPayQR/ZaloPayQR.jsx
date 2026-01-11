import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import './ZaloPayQR.css';

const ZaloPayQR = ({ orderData, onClose }) => {
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes in seconds

  useEffect(() => {
    if (orderData && orderData.order_url) {
      generateQRCode(orderData.order_url);
    }
  }, [orderData]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const generateQRCode = async (url) => {
    try {
      setIsLoading(true);
      const qrCodeDataURL = await QRCode.toDataURL(url, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      setQrCodeUrl(qrCodeDataURL);
    } catch (error) {
      console.error('Error generating QR code:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleOpenZaloPay = () => {
    if (orderData && orderData.order_url) {
      window.open(orderData.order_url, '_blank');
    }
  };

  if (!orderData) {
    return null;
  }

  return (
    <div className="zalopay-qr-overlay">
      <div className="zalopay-qr-modal">
        <div className="zalopay-qr-header">
          <h3>Thanh toán ZaloPay</h3>
          <button className="close-button" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="zalopay-qr-content">
          <div className="qr-instructions">
            <p>Quét mã QR bằng ứng dụng ZaloPay để thanh toán</p>
            <div className="timer">
              <i className="fas fa-clock"></i>
              <span>Thời gian còn lại: {formatTime(timeLeft)}</span>
            </div>
          </div>

          <div className="qr-code-container">
            {isLoading ? (
              <div className="qr-loading">
                <i className="fas fa-spinner fa-spin"></i>
                <p>Đang tạo mã QR...</p>
              </div>
            ) : (
              <div className="qr-code">
                <img src={qrCodeUrl} alt="ZaloPay QR Code" />
              </div>
            )}
          </div>

          <div className="zalopay-actions">
            <button 
              className="open-zalopay-btn"
              onClick={handleOpenZaloPay}
              disabled={isLoading}
            >
              <i className="fas fa-external-link-alt"></i>
              Mở ZaloPay
            </button>
            <button 
              className="cancel-btn"
              onClick={onClose}
            >
              <i className="fas fa-times"></i>
              Hủy thanh toán
            </button>
          </div>

          <div className="payment-info">
            <p><strong>Mã đơn hàng:</strong> {orderData.app_trans_id}</p>
            <p><strong>Trạng thái:</strong> Chờ thanh toán</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ZaloPayQR;



