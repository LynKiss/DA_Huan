import React, { useState } from "react";

const categories = [
  "Iphone giá rẻ",
  "Máy tính HP",
  "Máy tính Lenover",
  "Đa dạng", 
  "Smart phone cho bé",
];

const promotions = [
  { title: "iPhone 11 series", desc: "Giá mới Siêu HOT", img: "iphone.png" },
  { title: "Samsung Galaxy S21 Series", desc: "Giảm đến 5Tr + Trả góp 0%", img: "s21.png" },
  { title: "Laptop Gaming", desc: "Giảm đến 2 Triệu\nTặng quà Gaming", img: "laptop.png" },
  { title: "Tai nghe Galaxy Buds+ R175", desc: "Giảm sốc 39%\n1.290.000đ", img: "buds.png" },
];

const FeaturedProducts = () => {
  const [selectedCategory, setSelectedCategory] = useState("Máy tính HP");

  return (
    <div className="p-5 font-sans">
      {/* Banner */}
      <div className="bg-gray-100 p-5 text-center relative">
        <h2 className="text-2xl font-bold mb-3">CHUYÊN TRANG HP</h2>
        
        <div className="bg-red-600 text-yellow-300 inline-block px-3 py-1 font-bold mb-2">
          GIÁ RẺ QUÁ
        </div>
        
        <p className="text-lg">
          Giảm đến <span className="text-blue-600 font-bold">7 Triệu</span> hoặc Trả góp 
          <span className="text-blue-600 font-bold">0%</span>
        </p>
        
        <img 
          src="laptop-hp.png" 
          alt="Laptop HP" 
          className="max-w-full mt-3 mx-auto"
        />
      </div>

      {/* Category Tabs */}
      <div className="flex justify-center mt-3 gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`px-4 py-2 bg-white font-bold ${
              selectedCategory === cat 
                ? "border-b-2 border-yellow-300" 
                : ""
            }`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Promotion Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
        {promotions.map((promo, index) => (
          <div key={index} className="bg-black text-white p-4 rounded-lg text-center">
            <img 
              src={promo.img} 
              alt={promo.title} 
              className="max-w-full mx-auto mb-3"
            />
            <h3 className="text-xl font-bold mb-2">{promo.title}</h3>
            <p className="whitespace-pre-line mb-4">{promo.desc}</p>
            <button className="bg-yellow-300 text-black px-3 py-1 rounded hover:bg-yellow-400 transition-colors">
              Xem ngay
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeaturedProducts;