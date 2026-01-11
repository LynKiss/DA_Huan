import React from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ArrowRight } from 'lucide-react'; // Using lucide-react icons

// Sample news data relevant to an AC store
const newsData = [
  {
    id: 1,
    title: "5 Mẹo Sử Dụng Điều Hòa Tiết Kiệm Điện Tối Đa Mùa Nắng Nóng",
    excerpt: "Mùa hè đến, hóa đơn tiền điện tăng vọt là nỗi lo của nhiều gia đình. Áp dụng ngay những mẹo sau để giảm chi phí mà vẫn tận hưởng không khí mát mẻ.",
    image: "https://xiaomistorehanoi.com.vn/wp-content/uploads/2025/03/Xiaomi-Vino-247x247.jpg",
    date: "15 Tháng 7, 2024",
    category: "Mẹo Hay",
    categoryLink: "/tin-tuc/dieu-hoa",
    link: "/tin-tuc/meo-su-dung-dieu-hoa-tiet-kiem-dien",
  },
  {
    id: 2,
    title: "Hướng Dẫn Vệ Sinh Điều Hòa Tại Nhà Đúng Cách, An Toàn",
    excerpt: "Điều hòa bẩn không chỉ làm giảm hiệu suất làm mát mà còn có thể ảnh hưởng đến sức khỏe. Xem ngay hướng dẫn chi tiết các bước tự vệ sinh điều hòa.",
    image: "https://xiaomistorehanoi.com.vn/wp-content/uploads/2025/03/Binh-nuoc-nong-xiaomi--247x247.jpg",
    date: "10 Tháng 7, 2024",
    category: "Bảo Dưỡng",
    categoryLink: "/tin-tuc/bao-duong",
    link: "/tin-tuc/dieu-hoa",
  },
  {
    id: 3,
    title: "So Sánh Điều Hòa Inverter Và Non-Inverter: Nên Chọn Loại Nào?",
    excerpt: "Inverter hay Non-inverter? Đâu là lựa chọn tối ưu cho gia đình bạn? Cùng CoolComfort phân tích kỹ hơn về ưu nhược điểm của từng loại.",
    image: "https://xiaomistorehanoi.com.vn/wp-content/uploads/2025/04/Xiaomi-ZFSLFS01DM-247x247.jpg",
    date: "05 Tháng 7, 2024",
    category: "Tư Vấn Chọn Mua",
    categoryLink: "/tin-tuc/dieu-hoa",
    link: "/tin-tuc/so-sanh-dieu-hoa-inverter-non-inverter",
  },
];

const NewsCard = ({ news }) => {
  return (
    <article className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out flex flex-col group">
      <Link to={news.link} className="block overflow-hidden aspect-video"> {/* aspect-video for consistent image ratio */}
        <img
          src={news.image}
          alt={news.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </Link>
      <div className="p-5 md:p-6 flex flex-col flex-grow">
        <div className="mb-2">
          <Link 
            to={news.categoryLink}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 uppercase tracking-wider"
          >
            {news.category}
          </Link>
        </div>
        <h3 className="text-md md:text-lg font-bold text-slate-800 mb-2 leading-tight">
          <Link
            to={news.link}
            className="hover:text-blue-600 transition-colors line-clamp-2" // Limits title to 2 lines
          >
            {news.title}
          </Link>
        </h3>
        <p className="text-sm text-slate-600 mb-4 flex-grow line-clamp-3"> {/* Limits excerpt to 3 lines */}
          {news.excerpt}
        </p>
        <div className="mt-auto">
          <div className="flex items-center text-xs text-slate-500 mb-4">
            <CalendarDays size={14} className="mr-1.5 text-slate-400" />
            <span>{news.date}</span>
          </div>
          <Link
            to={news.link}
            className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700 group-hover:underline"
          >
            Đọc thêm <ArrowRight size={16} className="ml-1 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
};

const Tintuc = () => {
  return (
    <section className="w-full bg-slate-100 py-12 md:py-16 mt-8 md:mt-12"> {/* Added margin top */}
      <div className="container mx-auto max-w-screen-xl px-4">
        <div className="flex flex-col text-center sm:flex-row sm:text-left justify-between items-center mb-8 md:mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2 sm:mb-0">
            Tin Tức & Tư Vấn Hữu Ích
          </h2>
          <Link 
            to="/tin-tuc/dieu-hoa" 
            className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1"
          >
            Xem tất cả bài viết <ArrowRight size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {newsData.slice(0, 3).map((news) => ( // Displaying first 3 news items, adjust as needed
            <NewsCard key={news.id} news={news} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Tintuc;