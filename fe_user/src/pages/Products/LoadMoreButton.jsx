import React from "react";

// Props:
// - count: Number of remaining items
// - onClick: Function to call when button is clicked
function LoadMoreButton({ count, onClick }) {
  if (count <= 0) {
    return null; // Don't render if no items to load
  }

  return (
    <div className="flex justify-center mt-6 md:mt-8">
      <button
        onClick={onClick} // Make sure to pass the onClick handler
        className="px-6 py-3 bg-slate-700 hover:bg-slate-800 text-white font-medium rounded-md shadow-sm transition-colors duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
      >
        Xem thêm {count} kết quả <span className="ml-2" aria-hidden="true">▼</span>
      </button>
    </div>
  );
}

export default LoadMoreButton;