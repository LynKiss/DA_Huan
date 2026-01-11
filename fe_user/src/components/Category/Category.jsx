import React from "react";

// Danh sách danh mục
const categories = [
  { id: 1, name: "Tay cầm", icon: "/images/logo.png" },
  { id: 2, name: "Play Station", icon: "/images/ps53_11zon.png" },
  { id: 3, name: "Xbox 360", icon: "/images/xboxxxx.jpg" },
  { id: 4, name: "Phụ kiện", icon: "/images/phukien.jpg" },
  { id: 5, name: "Khác", icon: "/images/3cham.png" },
];

const Category = () => {
  return (
    <div className=" w-[300px] h-[360px] bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg p-4 flex flex-col items-start overflow-hidden">
      {categories.map((item) => (
        <div 
          key={item.id} 
          className="w-full flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all duration-300 hover:bg-gray-100/50 hover:translate-x-2 active:scale-95"
        >
          <img 
            src={item.icon} 
            alt={item.name} 
            className="w-11 h-11 rounded-full object-cover transition-transform duration-300 hover:scale-110" 
          />
          <span className="text-gray-800 font-semibold text-sm transition-colors duration-300 hover:text-blue-600">
            {item.name}
          </span>
        </div>
      ))}
    </div>
  );
};

export default Category;
