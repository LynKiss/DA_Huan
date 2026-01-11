import React, { useState, useEffect } from "react";
import axios from "axios";
import ProductCard from "./ProductCard"; // Assuming ProductCard is in the same directory
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom"; // Import Link for "View All"

const API_URL = "http://localhost:3001";

const SanPhamNoiBat = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(`${API_URL}/sanphams`);
        // Filter for products that are "SanPhamTop" (featured) and not deleted
        const filteredProducts = response.data.filter(
          (product) => product.SanPhamTop === 1 && product.isDeleted === 0
        );
        setProducts(filteredProducts.slice(0, 4)); // Displaying up to 4 featured products, adjust as needed
      } catch (err) {
        console.error("Lỗi khi tải sản phẩm nổi bật:", err);
        setError("Không thể tải sản phẩm. Vui lòng thử lại sau.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <section className="py-12 md:py-16 bg-white">
      {" "}
      {/* Changed background to white or light gray e.g., bg-slate-50 */}
      <div className="container mx-auto max-w-screen-xl px-4">
        <div className="flex flex-col text-center sm:flex-row sm:text-left justify-between items-center mb-8 md:mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2 sm:mb-0">
            Sản Phẩm Nổi Bật
          </h2>
          <Link
            to="/products" // Link to your main products page
            className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1"
          >
            Xem tất cả sản phẩm <ArrowRight size={16} />
          </Link>
        </div>

        {loading && (
          <div className="text-center py-10 text-slate-600">
            <p>Đang tải sản phẩm...</p>
            {/* Optional: Add a spinner here */}
          </div>
        )}

        {error && (
          <div className="text-center py-10 text-red-600">
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="text-center py-10 text-slate-600">
            <p>Hiện chưa có sản phẩm nổi bật nào.</p>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {products.map((product) => (
              <ProductCard
                key={product.MaSanPham}
                image={`${API_URL}${product.HinhAnh}`} // Ensure HinhAnh path is correct
                title={product.TenSanPham}
                price={product.Gia}
                id={product.MaSanPham}
                // Pass other relevant product details if needed for the card
                // e.g., brand={product.ThuongHieu}, rating={product.DanhGia}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default SanPhamNoiBat;
