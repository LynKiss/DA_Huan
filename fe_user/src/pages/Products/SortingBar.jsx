import React from "react";

function SortingBar({ onSortChange, currentSort, productCount }) {
  const count = typeof productCount === 'number' ? productCount : 0;

  return (
    <div className="bg-slate-100 px-4 sm:px-5 py-3 rounded-md text-sm text-slate-800 mb-4 md:mb-5">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3 md:gap-4">
        <div className="font-medium text-slate-700">
          {count > 0 ? (
            <>
              Tìm thấy <strong className="font-semibold text-slate-900">{count}</strong> sản phẩm
            </>
          ) : (
            "Không có sản phẩm nào"
          )}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-slate-600 whitespace-nowrap">Sắp xếp theo:</label>
          <select
            id="sort-select"
            value={currentSort} // Controlled component
            onChange={(e) => onSortChange(e.target.value)}
            className="py-1.5 pl-2 pr-8 border border-slate-300 rounded-md cursor-pointer bg-white text-slate-700 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 appearance-none"
            // style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
            // For custom arrow, consider a wrapper div or Tailwind Forms plugin
          >
            <option value="default">Mặc định</option>
            <option value="newest">Mới nhất</option>
            <option value="priceAsc">Giá: Thấp đến Cao</option>
            <option value="priceDesc">Giá: Cao đến Thấp</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export default SortingBar;