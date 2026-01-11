import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom"; // Added Link
import axios from "axios";
import {
  ChevronLeft,
  ChevronRight,
  Star,
  MessageSquare,
  ThumbsUp,
  ShoppingCart,
  Zap,
  PackageCheck,
  ShieldCheck,
  Settings,
  Wind,
} from "lucide-react"; // Added more icons

import ProductInfo from "./ProductInfo"; // Will be updated
import Measure from "./Measure"; // Will be updated
import PromotionWarranty from "./PromotionWarranty"; // Will be updated
import RatingSummary from "./RatingSummary"; // Will be updated
import CommentSection from "./CommentSection"; // Will be updated
// import SanPhamLienQuan from "../Homepage/SanPhamLienQuan"; // Keep if needed

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const ProductDetail = () => {
  const { id } = useParams();
  const [productData, setProductData] = useState(null);
  const [productDetailData, setProductDetailData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const [allImages, setAllImages] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      setLoading(true);
      setError(null);
      setProductData(null);
      setProductDetailData(null);
      setAllImages([]);
      setCurrentImageIndex(0);

      try {
        const productResponse = await axios.get(`${API_URL}/sanphams/${id}`);
        if (!productResponse.data) {
          // Assuming backend now returns single object or null
          throw new Error("Sản phẩm không tồn tại.");
        }
        const product = productResponse.data;

        let details = null;
        try {
          const detailResponse = await axios.get(
            `${API_URL}/chitietsanphams/${id}`
          );
          details = detailResponse.data?.[0] || null;
        } catch (detailError) {
          console.warn("Không thể tải chi tiết sản phẩm:", detailError);
        }

        setProductData(product);
        setProductDetailData(details);

        // Prepare allImages array
        const images = [
          product?.HinhAnh,
          details?.Anh1,
          details?.Anh2,
          details?.Anh3,
          details?.Anh4,
        ].filter(
          (imgUrl) =>
            imgUrl && typeof imgUrl === "string" && imgUrl.trim() !== ""
        );
        setAllImages(images);
      } catch (err) {
        console.error("Lỗi tải dữ liệu sản phẩm:", err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Không thể tải dữ liệu sản phẩm."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleNextImage = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex + 1) % allImages.length);
  };

  const handlePrevImage = () => {
    setCurrentImageIndex(
      (prevIndex) => (prevIndex - 1 + allImages.length) % allImages.length
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen text-slate-500">
        Đang tải thông tin sản phẩm...
      </div>
    );
  }
  if (error) {
    return (
      <div className="text-center py-20 text-red-600 bg-red-50 p-6 rounded-lg shadow-md">
        Lỗi: {error}
      </div>
    );
  }
  if (!productData) {
    return (
      <div className="text-center py-20 text-slate-600">
        Không tìm thấy thông tin sản phẩm.
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen mt-20 md:mt-24 py-8">
      {" "}
      {/* Adjusted top margin */}
      <div className="container mx-auto max-w-screen-xl px-4">
        {/* Breadcrumbs (Optional) */}
        <nav className="text-sm mb-6 text-slate-600">
          <Link to="/" className="hover:text-blue-600">
            Trang chủ
          </Link>
          <span className="mx-2">/</span>
          <Link to="/products" className="hover:text-blue-600">
            Sản phẩm
          </Link>
          {productData.TenDanhMuc && (
            <>
              <span className="mx-2">/</span>
              {/* Link to category page if you have one */}
              <span className="hover:text-blue-600">
                {productData.TenDanhMuc}
              </span>
            </>
          )}
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-800">
            {productData.TenSanPham}
          </span>
        </nav>

        {/* Main Product Section: Image Gallery and Info */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 mb-12 bg-white p-6 md:p-8 rounded-xl shadow-lg">
          {/* Image Gallery */}
          <div className="w-full">
            <div className="relative aspect-square rounded-lg overflow-hidden border border-slate-200 shadow-sm bg-white">
              {allImages.length > 0 ? (
                <img
                  src={`${API_URL}${allImages[currentImageIndex]}`}
                  alt={`${productData.TenSanPham} - ảnh ${
                    currentImageIndex + 1
                  }`}
                  className="w-full h-full object-contain transition-opacity duration-300 ease-in-out"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                  <Wind size={64} />
                </div>
              )}
              {allImages.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    className="absolute top-1/2 left-2 -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full transition-colors z-10"
                    aria-label="Ảnh trước"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute top-1/2 right-2 -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full transition-colors z-10"
                    aria-label="Ảnh kế tiếp"
                  >
                    <ChevronRight size={24} />
                  </button>
                </>
              )}
            </div>
            {allImages.length > 1 && (
              <div className="mt-4 flex space-x-2 overflow-x-auto pb-2">
                {allImages.map((imgUrl, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-md border-2 p-0.5 overflow-hidden transition-all focus:outline-none
                                            ${
                                              index === currentImageIndex
                                                ? "border-blue-500 ring-2 ring-blue-500 ring-offset-1"
                                                : "border-slate-200 hover:border-blue-400"
                                            }`}
                  >
                    <img
                      src={`${API_URL}${imgUrl}`}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="w-full">
            <ProductInfo
              product={productData}
              // details={productDetailData} // Pass if ProductInfo needs it directly
            />
          </div>
        </section>

        {/* Tabs or Sections for Details, Specs, Reviews */}
        {/* For simplicity, I'll make them separate sections for now. You can implement tabs if preferred. */}

        {/* Technical Specifications (Measure) & Promotion/Warranty */}
        {(productDetailData || productData) && ( // Show if either product or details exist
          <section className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-12">
            <div className="md:col-span-7 bg-white p-6 md:p-8 rounded-xl shadow-lg">
              <h2 className="text-2xl font-semibold text-slate-800 mb-6 border-b pb-3 flex items-center">
                <Settings size={24} className="mr-3 text-blue-600" /> Thông Số
                Kỹ Thuật
              </h2>
              <Measure details={productDetailData} product={productData} />
            </div>
            <div className="md:col-span-5 bg-white p-6 md:p-8 rounded-xl shadow-lg">
              <PromotionWarranty product={productData} />
            </div>
          </section>
        )}

        {/* Ratings & Reviews Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          <div className="lg:col-span-5 bg-white p-6 md:p-8 rounded-xl shadow-lg">
            <h2 className="text-2xl font-semibold text-slate-800 mb-6 border-b pb-3 flex items-center">
              <Star size={24} className="mr-3 text-amber-500" /> Đánh Giá Sản
              Phẩm
            </h2>
            <RatingSummary productId={id} />
          </div>
          <div className="lg:col-span-7 bg-white p-6 md:p-8 rounded-xl shadow-lg">
            <h2 className="text-2xl font-semibold text-slate-800 mb-6 border-b pb-3 flex items-center">
              <MessageSquare size={24} className="mr-3 text-green-600" /> Bình
              Luận
            </h2>
            <CommentSection productId={id} />
          </div>
        </section>

        {/* Related Products Section (Optional) */}
        {/* <section className="mb-12">
                    <h2 className="text-2xl font-semibold text-slate-800 mb-6 text-center">Sản Phẩm Tương Tự</h2>
                    <SanPhamLienQuan currentProductId={id} categoryId={productData?.MaDanhMuc} />
                </section> */}
      </div>
    </div>
  );
};

export default ProductDetail;
