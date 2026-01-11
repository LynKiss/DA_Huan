import React from "react";
import ProductCard from "./ProductCard";

// API_URL can be removed if ProductCard handles full image URLs or gets it from context/props
// const API_URL = "http://localhost:3000";

const ProductList = ({ products }) => {
  console.log(products);
  if (!products || products.length === 0) {
    return (
      <div className="text-center py-16 text-slate-500">
        <p className="text-xl mb-2">😕</p>
        <p>Không tìm thấy sản phẩm nào phù hợp với lựa chọn của bạn.</p>
        <p className="text-sm mt-1">
          Vui lòng thử thay đổi bộ lọc hoặc tìm kiếm từ khóa khác.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
      {/* Note: Changed xl:grid-cols-4 to xl:grid-cols-3. Adjust if 4 columns are desired on XL.
          If FilterSidebar is present, 3 columns might look better than 4 for product list.
          If FilterSidebar is not present on this page, or layout changes, 4 columns could be fine.
      */}
      {products.map((product) => (
        <ProductCard
          key={product.MaSanPham}
          name={product.TenSanPham}
          price={typeof product.Gia === "string" ? product.Gia : 0}
          image={product.HinhAnh} // ProductCard now handles API_URL prefixing
          id={product.MaSanPham}
        />
      ))}
    </div>
  );
};

export default ProductList;
