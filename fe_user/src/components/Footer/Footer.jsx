import React from "react";
import { FaCcVisa, FaCcMastercard, FaCcPaypal, FaCreditCard } from "react-icons/fa"; // Added FaCreditCard as a generic option
import { FaFacebookF, FaYoutube, FaInstagram, FaTiktok } from "react-icons/fa"; // More specific social icons

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { href: "#", Icon: FaFacebookF, label: "Facebook" },
    { href: "#", Icon: FaYoutube, label: "YouTube" },
    { href: "#", Icon: FaInstagram, label: "Instagram" },
    { href: "#", Icon: FaTiktok, label: "TikTok" }, // Changed Zalo to Instagram for broader appeal
  ];

  const aboutLinks = [
    { href: "#", text: "Giới thiệu CoolComfort" },
    { href: "#", text: "Hệ thống cửa hàng" },
    { href: "#", text: "Tin tức & Sự kiện" },
    { href: "#", text: "Tuyển dụng" },
    { href: "#", text: "Điều khoản sử dụng" },
    { href: "#", text: "Blog tư vấn chọn điều hòa" },
  ];

  const policyLinks = [
    { href: "#", text: "Chính sách bảo hành" },
    { href: "#", text: "Chính sách đổi trả" },
    { href: "#", text: "Chính sách bảo mật" },
    { href: "#", text: "Chính sách trả góp 0%" },
    { href: "#", text: "Giao hàng & Lắp đặt tận nơi" },
    { href: "#", text: "Câu hỏi thường gặp (FAQ)" },
  ];

  const paymentMethods = [
    { Icon: FaCcVisa, label: "Visa" },
    { Icon: FaCcMastercard, label: "Mastercard" },
    { Icon: FaCcPaypal, label: "PayPal" },
    { Icon: FaCreditCard, label: "Thẻ tín dụng khác" }, // Generic card
  ];

  return (
    <footer className="bg-slate-50 text-slate-700 pt-16 pb-8 mt-16 border-t border-slate-200">
      <div className="container mx-auto max-w-screen-xl px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10 mb-12">
          {/* Kết nối & Liên hệ */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold uppercase text-blue-700 tracking-wider mb-3">
              Kết nối với CoolComfort
            </h3>
            <div className="flex space-x-4 ml-18">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="text-slate-500 hover:text-blue-600 transition-colors"
                >
                  <social.Icon size={22} />
                </a>
              ))}
            </div>
            <h3 className="text-base font-semibold uppercase text-blue-700 tracking-wider pt-4 mb-1">
              Tổng đài hỗ trợ
            </h3>
            <div className="text-sm space-y-1">
              <p>
                <strong className="font-medium text-slate-800">1800 1234</strong> (Miễn phí)
                <br />
                <span className="text-xs text-slate-500">Tư vấn mua hàng & Lắp đặt (8h-22h)</span>
              </p>
              <p>
                <strong className="font-medium text-slate-800">1800 5678</strong> (Miễn phí)
                <br />
                <span className="text-xs text-slate-500">Hỗ trợ kỹ thuật & Bảo hành (8h-21h)</span>
              </p>
              <p>
                <a href="mailto:hotro@coolcomfort.vn" className="hover:text-blue-600">hotro@coolcomfort.vn</a>
              </p>
            </div>
          </div>

          {/* Về CoolComfort */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold uppercase text-blue-700 tracking-wider mb-3">
              Về CoolComfort
            </h3>
            <ul className="space-y-2">
              {aboutLinks.map((link) => (
                <li key={link.text}>
                  <a href={link.href} className="text-sm text-slate-600 hover:text-blue-600 transition-colors">
                    {link.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Chính sách & Hỗ trợ */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold uppercase text-blue-700 tracking-wider mb-3">
              Chính sách & Dịch vụ
            </h3>
            <ul className="space-y-2">
              {policyLinks.map((link) => (
                <li key={link.text}>
                  <a href={link.href} className="text-sm text-slate-600 hover:text-blue-600 transition-colors">
                    {link.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Thanh toán & Chứng nhận */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold uppercase text-blue-700 tracking-wider mb-3">
              Phương thức thanh toán
            </h3>
            <div className="flex flex-wrap gap-3 ml-18">
              {paymentMethods.map((method) => (
                <method.Icon key={method.label} className="text-slate-400 text-4xl" title={method.label} />
              ))}
            </div>
            <p className="text-xs text-slate-500 pt-2">
              Chấp nhận thanh toán COD, Chuyển khoản ngân hàng, Ví điện tử và các loại thẻ quốc tế.
            </p>
             <h3 className="text-base font-semibold uppercase text-blue-700 tracking-wider pt-4 mb-1">
              Chứng nhận
            </h3>
            {/* Placeholder for certification logos if any */}
          </div>
        </div>
      </div>

      {/* Footer bottom */}
      <div className="border-t border-slate-200 pt-6 pb-2">
        <div className="container mx-auto max-w-screen-xl px-4 text-center sm:text-left">
          <div className="sm:flex sm:justify-between sm:items-center">
            <p className="text-xs text-slate-500 mb-2 sm:mb-0">
              © {currentYear} CoolComfort. Bảo lưu mọi quyền.
            </p>
            <p className="text-xs text-slate-500">
              Địa chỉ: 123 Đường ABC, Phường DEF, Quận GHI, Thành phố JKL. MST: 0123456789.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;