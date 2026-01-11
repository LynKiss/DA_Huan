import React from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, Star } from 'lucide-react'; // Example icons

const ProductCard = ({ image, title, price, id /*, other props like rating, brand */ }) => {
  // Format price to VND
  const formattedPrice = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  return (
    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 ease-in-out flex flex-col group">
      <Link to={`/product/${id}`} className="block overflow-hidden aspect-[4/3] relative"> {/* Aspect ratio for image container */}
        <img
          src={image}
          alt={title}
          className="w-full h-full object-contain p-2 md:p-4 group-hover:scale-105 transition-transform duration-300" // object-contain to see full AC unit
        />
        {/* Optional: New/Sale Badge */}
        {/* <span className="absolute top-3 right-3 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded">SALE</span> */}
      </Link>

      <div className="p-4 md:p-5 flex flex-col flex-grow">
        {/* Optional: Brand */}
        {/* <span className="text-xs text-slate-500 mb-1">BRAND_NAME</span> */}
        <h3 className="text-sm md:text-base font-semibold text-slate-800 mb-2 leading-snug min-h-[40px] md:min-h-[48px] line-clamp-2">
          <Link to={`/product/${id}`} className="hover:text-blue-600 transition-colors">
            {title}
          </Link>
        </h3>

        {/* Optional: Rating */}
        {/* <div className="flex items-center mb-2">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={16} className={i < 4 ? "text-amber-400 fill-amber-400" : "text-slate-300"} />
          ))}
          <span className="text-xs text-slate-500 ml-1.5">(12 Reviews)</span>
        </div> */}

        <p className="text-lg md:text-xl font-bold text-blue-600 mb-3">
          {formattedPrice}
        </p>
        
        {/* Optional: Old price for discount display */}
        {/* <p className="text-sm text-slate-400 line-through mb-3">
          {(price * 1.15).toLocaleString()} VND
        </p> */}

        <div className="mt-auto pt-3 border-t border-slate-100">
          <Link
            to={`/buy-now/${id}`} // Assuming this route exists, or link to cart/add-to-cart functionality
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ShoppingCart size={16} />
            Mua ngay
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;