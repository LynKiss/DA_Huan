import React, { useState } from "react";

const gameNewsData = [
  {
    title: "Player Unknown Battle Ground (PUBG)",
    description: "Đấu trường khốc liệt, không khoan nhượng. Ai sẽ là kẻ sống sót cuối cùng.",
    image: "/images/baner1.png",
    details: "PUBG sử dụng Unreal Engine 4 để tái hiện chiến trường rộng lớn với hiệu ứng ánh sáng, đổ bóng và phản chiếu chân thực. Các bản đồ đa dạng như Erangel, Miramar, Sanhok và Vikendi mang phong cách riêng, từ rừng nhiệt đới đến sa mạc và tuyết phủ. Tuy nhiên, game vẫn gặp vấn đề tối ưu hóa trên thiết bị cũ.\nDù không có cốt truyện chính thức, PUBG hé lộ lịch sử của từng bản đồ: Erangel từng là khu thử nghiệm quân sự, Miramar là vùng xung đột Nam Mỹ, Vikendi mang dấu ấn khoa học bí ẩn. Những yếu tố này được gợi mở qua trailer và sự kiện trong game.\nLối chơi battle royale của PUBG mang đến trải nghiệm sinh tồn căng thẳng: người chơi nhảy dù, thu thập trang bị, chiến đấu để trở thành kẻ sống sót cuối cùng. Hệ thống vũ khí chân thực, tương tác môi trường đa dạng và chế độ chơi phong phú giúp game luôn hấp dẫn.PUBG liên tục cải tiến với bản cập nhật mới nhất, mang đến nhiều nâng cấp quan trọng. Hiệu suất được tối ưu, giúp giảm lag và tăng tốc độ khung hình. Đồ họa cũng được cải thiện với hiệu ứng ánh sáng và phản chiếu sắc nét hơn. Ngoài ra, game bổ sung vũ khí mới, chế độ chơi giới hạn thời gian và cân bằng lại súng đạn để đảm bảo trải nghiệm công bằng hơn. Tuy nhiên, hacker vẫn là vấn đề nhức nhối, một số lỗi kỹ thuật phát sinh và hệ thống Gacha khiến vật phẩm hiếm khó tiếp cận. Dù vậy, PUBG vẫn giữ vững vị thế nhờ những cải tiến liên tục, mang đến trải nghiệm sinh tồn chân thực và kịch tính."
  },
  {
    title: "Black Myth Wukong",
    description: "Thần thoại hắc ám, những câu chuyện chưa kể về chuyến Tây du của bốn thầy trò Đường Tăng.",
    image: "/images/wukong.png",
    details: "Game nhập vai độc đáo, kết hợp phong cách võ thuật và thần thoại Trung Hoa. Dự kiến phát hành vào [Ngày/Năm], Black Myth: Wukong hứa hẹn đồ họa Unreal Engine 5 đỉnh cao và cơ chế chiến đấu linh hoạt, lấy cảm hứng từ các game soulslike."
  },
  {
    title: "Angry Birds",
    description: "Những chú chim nổi giận và hành trình đi tìm lại những quả trứng bị lấy cắp.",
    image: "/images/baner2.png",
    details: "Trò chơi giải đố vui nhộn kinh điển. Các bản cập nhật gần đây tiếp tục bổ sung màn chơi mới, nhân vật độc đáo và sự kiện theo mùa, giữ cho lối chơi luôn tươi mới."
  },
  {
    title: "League Of Legends",
    description: "Nhập vai vào một trong các vị tướng của lục địa Runterra và tham gia vào đấu trường 5 vs 5.",
    image: "/images/lol.png",
    details: "Liên Minh Huyền Thoại không ngừng cập nhật với tướng mới, trang phục, làm lại tướng cũ và các chế độ chơi sự kiện đặc sắc như URF hay Đấu Trường Chân Lý. Mùa giải mới luôn mang đến những thay đổi meta thú vị."
  }
];

const hotReviews = [
  {
    title: "The Last Of Us Part I (PC/PS5)",
    image: "/images/game_11zon.png",
    score: "9.5/10",
    platform: "PC, PS5"
  },
  {
    title: "Genshin Impact",
    image: "/images/ghenshin.jpg",
    score: "9.0/10",
    platform: "PC, Mobile, PS"
  },
  {
    title: "Resident Evil 4 Remake",
    image: "/images/resident.jpg",
    score: "9.8/10",
    platform: "PC, PS, Xbox"
  },
  {
    title: "Elden Ring: Shadow of the Erdtree",
    image: "/images/elden.png",
    score: "9.0/10",
    platform: "PC, PS, Xbox"
  }
];

const upcomingGames = [
    { title: "Star Wars Outlaws", release: "Dự kiến 2024", platform: "PC, PS5, Xbox Series X/S" },
    { title: "Grand Theft Auto VI", release: "Dự kiến 2025", platform: "PS5, Xbox Series X/S" },
    { title: "Assassin's Creed Codename Red", release: "Dự kiến 2024/2025", platform: "Chưa công bố" },
    { title: "Hades II (Early Access)", release: "Đang Early Access", platform: "PC" },
];

const GameNews = () => {
  const [expanded, setExpanded] = useState({});

  const toggleReadMore = (index) => {
    setExpanded((prevState) => ({
      ...prevState,
      [index]: !prevState[index],
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 mt-16">
      <div className="flex flex-col lg:flex-row gap-8">

        <div className="w-full lg:w-2/3 space-y-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 text-left">
            Tin Tức Mới Nhất
          </h2>
          {gameNewsData.map((game, index) => (
            <div className="bg-white rounded-lg shadow-lg overflow-hidden transition-shadow duration-300 hover:shadow-xl" key={index}>
              <div className="w-full h-64">
                 <img
                    src={game.image}
                    alt={game.title}
                    className="w-full h-full object-cover"
                 />
              </div>
              <div className="p-5 md:p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {game.title}
                </h3>
                <p className="text-gray-600 text-sm md:text-base mb-4">
                  {game.description}
                </p>
                <button
                  className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors duration-300 ease-in-out hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  onClick={() => toggleReadMore(index)}
                >
                  {expanded[index] ? "Thu Gọn" : "Đọc Thêm"}
                </button>
                {expanded[index] && (
                  <p className="mt-4 text-gray-700 text-sm leading-relaxed whitespace-pre-line">
                    {game.details}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="w-full lg:w-1/3 space-y-8">

          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 text-left">
              Đánh Giá Hot
            </h2>
            <div className="space-y-4">
              {hotReviews.map((review, index) => (
                <div
                  className="flex items-center gap-4 bg-white p-3 rounded-lg shadow-md transition-shadow duration-300 hover:shadow-lg"
                  key={index}
                >
                  <img
                    src={review.image}
                    alt={review.title}
                    className="w-24 h-16 object-cover rounded-md flex-shrink-0"
                  />
                  <div className="flex-grow">
                    <h3 className="text-sm font-semibold text-gray-900 text-left leading-tight">
                      {review.title}
                    </h3>
                    <p className="text-sm text-red-600 font-medium text-left mt-1">
                       UserScore: {review.score}
                    </p>
                     <p className="text-xs text-gray-500 text-left mt-1">
                       Platform: {review.platform}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

           <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 text-left">
              Game Sắp Ra Mắt
            </h2>
            <div className="space-y-3 bg-white p-4 rounded-lg shadow-md">
              {upcomingGames.map((game, index) => (
                <div className="pb-2 border-b border-gray-200 last:border-b-0" key={index}>
                   <h4 className="text-sm font-semibold text-gray-800">{game.title}</h4>
                   <p className="text-xs text-gray-500 mt-0.5">Phát hành: {game.release}</p>
                   <p className="text-xs text-gray-500">Nền tảng: {game.platform}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default GameNews;