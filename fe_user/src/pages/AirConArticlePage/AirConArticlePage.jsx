import React from 'react';
// Removed Link import as it's not directly used in this component's JSX output
// import { Link } from "react-router-dom"; // Only needed if you add actual navigation links within the component

// --- Placeholder Data for Related Air Conditioner News ---
const relatedAirConNews = [
 {
    title: "Hướng Dẫn Chọn Công Suất Điều Hòa Phù Hợp Với Diện Tích Phòng",
    category: "Mẹo Vặt",
    link: "#", // Replace with actual link
    imageUrl: "https://images.pexels.com/photos/3771076/pexels-photo-3771076.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1", // Replace with relevant AC image
  },
  {
    title: "Top 5 Thương Hiệu Điều Hòa Inverter Tiết Kiệm Điện Nhất 2024",
    category: "Đánh Giá",
    link: "#", // Replace with actual link
    imageUrl: "https://images.pexels.com/photos/713297/pexels-photo-713297.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1", // Replace with relevant AC image
  },
  {
    title: "Cách Vệ Sinh Điều Hòa Tại Nhà Đơn Giản, Hiệu Quả",
    category: "Bảo Dưỡng",
    link: "#", // Replace with actual link
    imageUrl: "https://images.pexels.com/photos/4009402/pexels-photo-4009402.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1", // Replace with relevant AC image
  },
  {
    title: "Công Nghệ Lọc Không Khí Mới Trên Điều Hòa: Bảo Vệ Sức Khỏe Gia Đình",
    category: "Công Nghệ Mới",
    link: "#", // Replace with actual link
    imageUrl: "https://images.pexels.com/photos/3771076/pexels-photo-3771076.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1", // Replace with relevant AC image
  },
];


const AirConArticlePage = () => {
  const article = {
    headline: "CoolTech Ra Mắt Dòng Điều Hòa Thông Minh AI+: Tối Ưu Hóa Tiện Nghi và Tiết Kiệm Năng Lượng",
    subheadline: "Công nghệ trí tuệ nhân tạo đột phá tự động điều chỉnh nhiệt độ, độ ẩm và luồng gió, mang lại không gian sống lý tưởng.",
    author: "Minh Anh (Chuyên gia CoolTech)",
    publishDate: "Ngày 28 tháng 07 năm 2024",
    imageUrl: "https://cdn.mediamart.vn/images/banner/dieu-hoa-inverter-gia-chi-tu-5490000d_7fa95bdb.webp", // Main AC article image
    imageCaption: "Dòng điều hòa thông minh AI+ mới từ CoolTech (Ảnh minh họa: Pexels)",
    paragraphs: [
        "Trong bối cảnh biến đổi khí hậu và nhu cầu tiết kiệm năng lượng ngày càng trở nên cấp thiết, CoolTech Việt Nam hôm nay đã chính thức giới thiệu dòng sản phẩm điều hòa không khí thông minh thế hệ mới mang tên **AI+ Series**. Sự kiện ra mắt thu hút sự chú ý của đông đảo giới truyền thông và người tiêu dùng, hứa hẹn một cuộc cách mạng trong việc kiểm soát không gian sống.",
        "Điểm nổi bật nhất của AI+ Series chính là việc tích hợp sâu rộng công nghệ **trí tuệ nhân tạo (AI)** và **học máy (Machine Learning)**. Hệ thống cảm biến đa điểm tiên tiến liên tục thu thập dữ liệu về nhiệt độ phòng, độ ẩm, số lượng người trong phòng, thậm chí cả thói quen sinh hoạt của người dùng. Dựa trên đó, AI sẽ tự động phân tích và đưa ra các điều chỉnh tối ưu cho luồng gió, nhiệt độ và chế độ hoạt động, đảm bảo sự thoải mái tối đa mà vẫn tiết kiệm điện năng vượt trội.",
        "\"Với AI+ Series, chúng tôi không chỉ bán một chiếc điều hòa, mà chúng tôi mang đến một giải pháp không khí thông minh toàn diện,\" Ông Trần Văn Hùng, Giám đốc Nghiên cứu và Phát triển của CoolTech Việt Nam, chia sẻ. \"Công nghệ AI của chúng tôi có khả năng học hỏi và thích ứng với từng không gian và từng người dùng cụ thể, tạo ra một môi trường sống cá nhân hóa và thực sự tiện nghi.\"",
        "Bên cạnh khả năng tự động hóa thông minh, AI+ Series còn được trang bị công nghệ **lọc không khí đa tầng PlasmaShield**, có khả năng loại bỏ đến 99.9% bụi mịn PM2.5, vi khuẩn, virus và các tác nhân gây dị ứng, mang lại không khí trong lành và an toàn cho sức khỏe. Thiết kế của dòng sản phẩm này cũng được chau chuốt với vẻ ngoài hiện đại, tinh tế, phù hợp với nhiều không gian nội thất khác nhau.",
        "Người dùng có thể dễ dàng điều khiển AI+ Series thông qua ứng dụng di động CoolHome, cho phép tùy chỉnh cài đặt, theo dõi mức tiêu thụ năng lượng và nhận các báo cáo phân tích chi tiết. Khả năng kết nối với các trợ lý ảo thông minh như Google Assistant và Amazon Alexa cũng được tích hợp, mang lại sự tiện lợi tối đa.",
        "Dòng điều hòa thông minh AI+ Series sẽ chính thức có mặt trên thị trường từ đầu tháng 8 năm 2024, với nhiều lựa chọn công suất khác nhau, phù hợp cho cả gia đình và văn phòng. CoolTech kỳ vọng sản phẩm này sẽ đặt ra một tiêu chuẩn mới cho ngành công nghiệp điều hòa không khí tại Việt Nam, hướng tới một tương lai tiện nghi, bền vững và thân thiện với môi trường."
      ],
      tags: ["Điều Hòa Thông Minh", "CoolTech", "AI+", "Tiết Kiệm Năng Lượng", "Công Nghệ AI", "Lọc Không Khí", "Nhà Thông Minh"]
  };

  const formatDate = (dateString) => {
    try {
      const parts = dateString.match(/Ngày (\d+) tháng (\d+) năm (\d+)/);
      if (parts) {
        const day = parseInt(parts[1], 10);
        const month = parseInt(parts[2], 10) - 1; // Month is 0-indexed in JS Date
        const year = parseInt(parts[3], 10);
        const dateObj = new Date(year, month, day);
        return dateObj.toISOString(); // Format for <time> dateTime attribute
      }
    } catch (e) { console.error("Error parsing date:", e); }
    return new Date().toISOString(); // Fallback
  };

  return (
    // Changed primary color from indigo to sky (a cool blue)
    <div className="bg-slate-50 min-h-screen py-16 md:py-20 lg:py-24 mt-18">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:gap-12">

          {/* --- Left Column: Main Article --- */}
          <main className="w-full lg:w-3/4 mb-12 lg:mb-0">
            <article className="bg-white p-8 md:p-10 lg:p-12 rounded-xl shadow-xl border border-slate-200"> {/* Enhanced shadow and border */}
              <header className="mb-8 border-b border-slate-200 pb-8">
                 <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-sky-800 leading-tight mb-4 tracking-tight"> {/* Changed text color */}
                   {article.headline}
                 </h1>
                 <p className="text-xl md:text-2xl text-slate-600 font-light mb-6"> {/* Changed text color */}
                   {article.subheadline}
                 </p>
                 <div className="flex items-center text-sm text-slate-500 space-x-2">
                   <span>Bởi <a href="#" className="font-medium text-sky-700 hover:text-sky-900 cursor-pointer transition-colors duration-200">{article.author}</a></span> {/* Changed text color */}
                   <span className="text-slate-400">•</span>
                   <time dateTime={formatDate(article.publishDate)}>
                     {article.publishDate}
                   </time>
                 </div>
               </header>

               <figure className="mb-8 lg:mb-10">
                 <img
                   src={article.imageUrl}
                   alt={article.headline}
                   className="w-full h-auto object-cover rounded-lg shadow-md border border-slate-100"
                 />
                 {article.imageCaption && (
                   <figcaption className="text-center text-sm text-slate-500 mt-4 italic">
                     {article.imageCaption}
                   </figcaption>
                 )}
               </figure>

               {/* Updated prose colors for better contrast and theme alignment */}
               <div className="prose prose-lg max-w-none text-slate-700 prose-headings:font-semibold prose-headings:text-sky-800 prose-strong:font-semibold prose-strong:text-slate-800 prose-a:text-sky-600 hover:prose-a:text-sky-800 prose-blockquote:border-l-4 prose-blockquote:border-sky-500 prose-blockquote:text-slate-700 prose-blockquote:font-medium prose-blockquote:text-lg prose-blockquote:not-italic prose-blockquote:pl-5 prose-blockquote:my-8">
                 {article.paragraphs.map((paragraph, index) => {
                   const isQuote = paragraph.startsWith('"') && paragraph.endsWith('"');
                   const content = isQuote ? paragraph.slice(1, -1) : paragraph;
                   // Basic strong tag replacement
                   const formattedContent = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

                   if (isQuote) {
                     return (
                       <blockquote key={index}>
                         <p dangerouslySetInnerHTML={{ __html: formattedContent }}></p>
                       </blockquote>
                     );
                   }
                   return <p key={index} dangerouslySetInnerHTML={{ __html: formattedContent }}></p>;
                 })}
               </div>

               {article.tags && article.tags.length > 0 && (
                 <footer className="mt-12 pt-8 border-t border-slate-200">
                   <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Chủ đề liên quan</h3>
                   <div className="flex flex-wrap gap-3">
                     {article.tags.map((tag, index) => (
                       <span
                         key={index}
                         className="inline-block bg-sky-50 text-sky-700 text-sm font-medium px-4 py-1.5 rounded-full cursor-pointer hover:bg-sky-100 hover:text-sky-800 transition-colors duration-200 ease-in-out" // Changed tag colors
                       >
                         # {tag}
                       </span>
                     ))}
                   </div>
                 </footer>
               )}
            </article>
          </main>

          {/* --- Right Column: Sidebar --- */}
          <aside className="w-full lg:w-1/4">
            <div className="lg:sticky lg:top-24 space-y-10"> {/* Ensure top value matches your header height + some margin */}

              {/* Related News Section */}
              <div className="bg-white p-6 rounded-xl shadow-xl border border-slate-200"> {/* Enhanced shadow */}
                <h3 className="text-xl font-semibold text-sky-800 mb-6 border-b border-slate-200 pb-4"> {/* Changed color */}
                  Tin tức liên quan
                </h3>
                <div className="space-y-5">
                  {relatedAirConNews.map((item, index) => ( // Using updated related news data
                    <a
                      href={item.link}
                      key={index}
                      className="group block p-1 rounded-lg transition-colors duration-150 ease-in-out hover:bg-slate-50"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-16 h-16 md:w-20 md:h-20 object-cover rounded-md border border-slate-100"
                            loading="lazy"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                           <p className="text-xs font-semibold text-sky-600 uppercase tracking-wide mb-1 truncate"> {/* Changed color */}
                             {item.category}
                           </p>
                           <h4 className="font-semibold text-sm text-slate-800 group-hover:text-sky-700 leading-snug line-clamp-3"> {/* Changed hover color */}
                             {item.title}
                           </h4>
                         </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              {/* Optional: Newsletter Signup Block */}
              <div className="bg-white p-6 rounded-xl shadow-xl border border-slate-200 text-center">
                <h3 className="text-xl font-semibold text-sky-800 mb-3">Nhận Tin Mới Nhất</h3>
                <p className="text-sm text-slate-600 mb-5">
                  Đăng ký để không bỏ lỡ các ưu đãi và mẹo sử dụng điều hòa hiệu quả.
                </p>
                <form className="flex flex-col gap-3">
                  <input
                    type="email"
                    placeholder="Địa chỉ email của bạn"
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full bg-sky-600 text-white font-semibold py-2.5 rounded-md hover:bg-sky-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
                  >
                    Đăng Ký Ngay
                  </button>
                </form>
              </div>

            </div>
          </aside>

        </div>
      </div>
    </div>
  );
};

export default AirConArticlePage;