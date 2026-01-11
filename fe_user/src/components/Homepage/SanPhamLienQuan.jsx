import React from "react";
import ProductCard from "./ProductCard";

const SanPhamLienQuan = () => {
  const fakeProducts = [
    {
      id: 1,
      image: "/images/ps5spider_1_11zon.png",
      title: "Sony Playstation 5 Spiderman 2",
      price: 13000000,
    },
    {
      id: 2,
      image: "/images/xbox1_30_11zon.png",
      title: "Xbox Series X Limited Edition",
      price: 12000000,
    },
    {
      id: 3,
      image: "/images/xbox2_31_11zon.png",
      title: "Nintendo Switch OLED",
      price: 9000000,
    },
    {
      id: 4,
      image: "/images/xbox2_31_11zon.png",
      title: "Nintendo Switch OLED",
      price: 9000000,
    },
  ];
  

  return (
    <div className="m-[30px]">
      {/* Nội dung chính */}
      <div className="text-center text-gray-800 mb-8">
        <h2 className="text-3xl font-bold">SẢN PHẨM TƯƠNG TỰ</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 max-w-[1000px] mx-auto">
        {fakeProducts.map((product) => (
          <ProductCard
            key={product.id}
            image={product.image}
            title={product.title}
            price={product.price}
          />
        ))}
      </div>
    </div>
  );
};

export default SanPhamLienQuan;