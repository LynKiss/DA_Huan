import React from "react";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:3001";

const ProductCard = ({ name, price, image, id }) => {
  const productName = name || "Sản phẩm";
  const productPrice = typeof price === "string" ? price : 0;
  const productImage = image
    ? image.startsWith("http://") || image.startsWith("https://")
      ? image
      : `${API_URL}${image}`
    : "https://via.placeholder.com/300x300?text=Cool+Air"; // Updated placeholder text

  const productId = id;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-lg border border-sky-100 bg-white shadow-sm hover:shadow-lg hover:border-sky-200 transition-all duration-300 ease-in-out text-center">
      {" "}
      {/* Changed border colors */}
      <Link
        to={`/product/${productId}`}
        className="block bg-sky-50 aspect-w-1 aspect-h-1 overflow-hidden"
      >
        {" "}
        {/* Changed image background */}
        <img
          src={productImage}
          alt={productName}
          className="max-h-48 w-full object-cover object-center transition-transform duration-300 ease-in-out group-hover:scale-105"
          loading="lazy"
        />
      </Link>
      <div className="flex flex-1 flex-col p-3 md:p-4 space-y-2">
        <h3 className="text-sm font-medium text-slate-800 h-10 leading-tight line-clamp-2">
          <Link
            to={`/product/${productId}`}
            className="hover:text-sky-600 transition-colors"
          >
            {" "}
            {/* Changed hover text color */}
            <span aria-hidden="true" className="absolute inset-0" />
            {productName}
          </Link>
        </h3>

        <p className="text-base font-bold text-sky-700">
          {" "}
          {/* Changed price text color */}
          {productPrice.toLocaleString("vi-VN", {
            style: "currency",
            currency: "VND",
          })}
        </p>

        <div className="mt-auto pt-2">
          <button
            // onClick={() => handleAddToCart(productId)}
            className="w-full rounded-md bg-sky-500 py-2 px-3 text-sm font-medium text-white shadow-sm hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 transition-all duration-150 ease-in-out" // Changed button colors
          >
            Xem chi tiết
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
