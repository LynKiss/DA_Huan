import React, { useState } from 'react';
import emailjs from '@emailjs/browser';
import { MapPin, Phone, Mail, Send, Facebook, Instagram, MessageSquare, Loader2 } from 'lucide-react'; // Added Loader2

const Contact = () => {
  const [formData, setFormData] = useState({
    from_name: '', // Changed 'name' to 'from_name' to match EmailJS template variables
    from_email: '', // Changed 'email' to 'from_email'
    message: ''
  });
  const [isSending, setIsSending] = useState(false);
  const [responseMessage, setResponseMessage] = useState('');
  const [errors, setErrors] = useState({}); // For form validation

  // Replace with your actual EmailJS credentials
  const EMAILJS_PUBLIC_KEY = 'YOUR_EMAILJS_PUBLIC_KEY'; // IMPORTANT: Replace this
  const EMAILJS_SERVICE_ID = 'YOUR_EMAILJS_SERVICE_ID'; // IMPORTANT: Replace this
  const EMAILJS_TEMPLATE_ID = 'YOUR_EMAILJS_TEMPLATE_ID'; // IMPORTANT: Replace this

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear validation error for the field being typed into
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
    setResponseMessage(''); // Clear response message on input change
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.from_name.trim()) newErrors.from_name = 'Vui lòng nhập họ và tên của bạn.';
    if (!formData.from_email.trim()) newErrors.from_email = 'Vui lòng nhập địa chỉ email.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.from_email.trim())) newErrors.from_email = 'Địa chỉ email không hợp lệ.';
    if (!formData.message.trim()) newErrors.message = 'Vui lòng nhập nội dung tin nhắn.';
    else if (formData.message.trim().length < 10) newErrors.message = 'Tin nhắn cần ít nhất 10 ký tự.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResponseMessage('');
    if (!validateForm()) return;

    setIsSending(true);

    // Prepare template parameters based on your EmailJS template
    const templateParams = {
      from_name: formData.from_name,
      from_email: formData.from_email,
      to_name: 'CoolComfort Team', // Or whatever recipient name you use in your template
      message: formData.message,
    };

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        templateParams, // Use the templateParams object
        EMAILJS_PUBLIC_KEY
      );

      setResponseMessage('Cảm ơn bạn! Tin nhắn của bạn đã được gửi thành công.');
      setFormData({ from_name: '', from_email: '', message: '' });
      setErrors({});
    } catch (error) {
      setResponseMessage('Rất tiếc, đã có lỗi xảy ra khi gửi tin nhắn. Vui lòng thử lại sau.');
      console.error('EmailJS sending error:', error);
    } finally {
      setIsSending(false);
    }
  };

  const getInputClasses = (fieldName) => {
    const baseClasses = "block w-full px-4 py-2.5 border rounded-lg shadow-sm placeholder-slate-400 sm:text-sm focus:outline-none focus:ring-2 transition duration-150 ease-in-out";
    const errorClasses = "border-red-500 focus:ring-red-500 focus:border-red-500";
    const defaultClasses = "border-slate-300 focus:ring-blue-500 focus:border-blue-500";
    return `${baseClasses} ${errors[fieldName] ? errorClasses : defaultClasses}`;
  };


  return (
    <section className="py-16 sm:py-20 md:py-24 bg-slate-50 mt-24 md:mt-32"> {/* Increased mt for larger header */}
      <div className="container mx-auto max-w-screen-xl px-4">
        <header className="text-center mb-12 md:mb-16">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-800">
            Liên Hệ Với CoolComfort
          </h1>
          <p className="mt-3 sm:mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
            Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn. Vui lòng điền vào biểu mẫu bên dưới hoặc sử dụng thông tin liên hệ trực tiếp.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-start">

          {/* Contact Info Column (Span 5 on large screens) */}
          <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-xl shadow-lg space-y-8">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-blue-700 mb-4">Thông Tin Liên Hệ</h2>
              <ul className="space-y-3 text-slate-700">
                <li className="flex items-start">
                  <MapPin size={20} className="text-blue-600 mr-3 mt-1 flex-shrink-0" />
                  <span>123 Đường ABC, Phường DEF, Quận GHI, Thành phố Cool, Việt Nam</span>
                </li>
                <li className="flex items-center">
                  <Phone size={20} className="text-blue-600 mr-3 flex-shrink-0" />
                  <a href="tel:+84123456789" className="hover:text-blue-600 transition-colors ml-4">(+84) 123 456 789</a>
                </li>
                <li className="flex items-center">
                  <Mail size={20} className="text-blue-600 mr-3 flex-shrink-0" />
                  <a href="mailto:support@coolcomfort.vn" className="hover:text-blue-600 transition-colors ml-4">support@coolcomfort.vn</a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-blue-700 mb-4">Kết Nối Xã Hội</h2>
              <div className="flex space-x-4 ml-36">
                {[
                  { Icon: Facebook, href: "https://facebook.com/yourpage", label: "Facebook" },
                  { Icon: Instagram, href: "https://instagram.com/yourpage", label: "Instagram" },
                  { Icon: MessageSquare, href: "https://zalo.me/yournumber", label: "Zalo" }, // Using MessageSquare for Zalo
                ].map(({ Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="text-slate-500 hover:text-blue-600 p-2 bg-slate-100 rounded-full transition-all duration-300 hover:bg-blue-100"
                  >
                    <Icon size={22} />
                  </a>
                ))}
              </div>
            </div>
            
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-blue-700 mb-4">Vị Trí Cửa Hàng</h2>
              <div className="mt-4 rounded-lg overflow-hidden shadow-md aspect-video"> {/* aspect-video for responsive map */}
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3724.676952055063!2d105.84113227591815!3d21.00555388063801!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ac76ccab6dd7%3A0x55e92a5b07a97d03!2sHanoi%20University%20of%20Science%20and%20Technology!5e0!3m2!1sen!2s!4v1717754472972!5m2!1sen!2s" // Example map, replace with yours
                  className="w-full h-full block border-0"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Vị trí cửa hàng CoolComfort trên Google Maps"
                ></iframe>
              </div>
            </div>
          </div>

          {/* Contact Form Column (Span 7 on large screens) */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 md:p-10 rounded-xl shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-800 mb-6 sm:mb-8 text-center">Gửi Yêu Cầu Hỗ Trợ</h2>
            
            {responseMessage && (
              <div className={`mb-6 p-3 rounded-md text-sm font-medium text-center ${responseMessage.includes('lỗi') || responseMessage.includes('Rất tiếc') ? 'bg-red-50 border-l-4 border-red-500 text-red-700' : 'bg-green-50 border-l-4 border-green-500 text-green-700'}`}>
                {responseMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="from_name" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Họ và Tên <span className="text-red-500">*</span>
                </label>
                <input
                  type="text" id="from_name" name="from_name"
                  value={formData.from_name} onChange={handleInputChange}
                  required className={getInputClasses('from_name')}
                  placeholder="Nguyễn Văn An"
                />
                {errors.from_name && <p className="mt-1 text-xs text-red-600">{errors.from_name}</p>}
              </div>

              <div>
                <label htmlFor="from_email" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Địa chỉ Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email" id="from_email" name="from_email"
                  value={formData.from_email} onChange={handleInputChange}
                  required className={getInputClasses('from_email')}
                  placeholder="you@example.com"
                />
                {errors.from_email && <p className="mt-1 text-xs text-red-600">{errors.from_email}</p>}
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Nội dung tin nhắn <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="message" name="message" rows="5"
                  value={formData.message} onChange={handleInputChange}
                  required className={`${getInputClasses('message')} resize-y min-h-[140px]`}
                  placeholder="Vui lòng mô tả chi tiết yêu cầu của bạn..."
                ></textarea>
                {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSending}
                  className="w-full flex justify-center items-center gap-2 py-3 px-6 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSending ? (
                    <>
                      <Loader2 size={20} className="animate-spin mr-2" />
                      Đang gửi...
                    </>
                  ) : (
                    <>
                      <Send size={18} className="mr-1.5" />
                      Gửi Tin Nhắn
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;