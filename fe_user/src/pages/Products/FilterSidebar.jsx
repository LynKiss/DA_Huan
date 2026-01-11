import React, { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:3001";

const priceRanges = {
  all: [0, 40000000],
  under2m: [0, 2000000],
  "2to4m": [2000000, 4000000],
  "4to7m": [4000000, 7000000],
  "7to13m": [7000000, 13000000],
  "13to20m": [13000000, 20000000],
  over20m: [20000000, 40000000],
};

function FilterSidebar({
  priceFilter,
  setPriceFilter,
  selectedCategory,
  onCategoryChange,
}) {
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [errorCategories, setErrorCategories] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      setLoadingCategories(true);
      setErrorCategories(null);
      try {
        const response = await axios.get(`${API_URL}/danhmucs`);
        setCategories(response.data.filter((cat) => !cat.isDeleted));
      } catch (err) {
        console.error("Error fetching categories:", err);
        setErrorCategories("Không thể tải danh mục");
      } finally {
        setLoadingCategories(false);
      }
    };
    fetchCategories();
  }, []);

  const handlePriceRangeSelect = (rangeKey) => {
    setPriceFilter({
      selected: rangeKey,
      min: priceRanges[rangeKey][0],
      max: priceRanges[rangeKey][1],
    });
  };

  const handleMinPriceChange = (e) => {
    const newMin = Number(e.target.value) || 0;
    setPriceFilter((prev) => ({
      ...prev,
      min: newMin,
      selected:
        prev.max === (priceRanges[prev.selected]?.[1] ?? Infinity) &&
        newMin === (priceRanges[prev.selected]?.[0] ?? 0)
          ? prev.selected
          : "custom",
    }));
  };

  const handleMaxPriceChange = (e) => {
    const newMax = Number(e.target.value) || priceRanges.all[1];
    setPriceFilter((prev) => ({
      ...prev,
      max: newMax,
      selected:
        prev.min === (priceRanges[prev.selected]?.[0] ?? 0) &&
        newMax === (priceRanges[prev.selected]?.[1] ?? Infinity)
          ? prev.selected
          : "custom",
    }));
  };

  const formatPriceLabel = (key, min, max) => {
    if (key === "all") return "Tất cả";
    if (key === "under2m") return `Dưới ${max.toLocaleString()}đ`;
    if (key === "over20m") return `Trên ${min.toLocaleString()}đ`;
    return `${min.toLocaleString()}đ - ${max.toLocaleString()}đ`;
  };

  return (
    <aside className="w-full md:w-64 lg:w-72 bg-white p-4 rounded-lg shadow-lg md:sticky md:top-28 md:max-h-[calc(100vh-8rem)] md:overflow-y-auto mb-6 md:mb-0">
      <h2 className="text-lg font-semibold mb-5 flex items-center text-sky-700">
        {" "}
        {/* Changed text color */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mr-2 opacity-80 text-sky-600"
        >
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
        </svg>
        Bộ lọc tìm kiếm
      </h2>

      {/* Category Filter Section */}
      <div className="mb-6 border-t border-slate-200 pt-4">
        <h3 className="text-base font-medium mb-3 text-sky-600">Danh mục</h3>{" "}
        {/* Changed text color */}
        {loadingCategories && (
          <p className="text-sm text-slate-500 animate-pulse">
            Đang tải danh mục...
          </p>
        )}
        {errorCategories && (
          <p className="text-sm text-red-600">{errorCategories}</p>
        )}
        {!loadingCategories && !errorCategories && (
          <ul className="space-y-1.5">
            <li>
              <label className="flex items-center cursor-pointer text-sm text-slate-700 hover:text-sky-600 transition-colors duration-150">
                {" "}
                {/* Changed hover text color */}
                <input
                  type="radio"
                  name="category"
                  value="all"
                  checked={selectedCategory === null}
                  onChange={() => onCategoryChange(null)}
                  className="appearance-none w-4 h-4 border-2 border-slate-300 rounded-full cursor-pointer checked:bg-sky-500 checked:border-sky-500 focus:ring-sky-500 focus:ring-offset-1 focus:ring-1 outline-none mr-2.5 transition duration-150 ease-in-out" // Changed checked and focus colors
                />
                Tất cả danh mục
              </label>
            </li>
            {categories.map((category) => (
              <li key={category.MaDanhMuc}>
                <label className="flex items-center cursor-pointer text-sm text-slate-700 hover:text-sky-600 transition-colors duration-150">
                  {" "}
                  {/* Changed hover text color */}
                  <input
                    type="radio"
                    name="category"
                    value={category.MaDanhMuc}
                    checked={selectedCategory === category.MaDanhMuc}
                    onChange={() => onCategoryChange(category.MaDanhMuc)}
                    className="appearance-none w-4 h-4 border-2 border-slate-300 rounded-full cursor-pointer checked:bg-sky-500 checked:border-sky-500 focus:ring-sky-500 focus:ring-offset-1 focus:ring-1 outline-none mr-2.5 transition duration-150 ease-in-out" // Changed checked and focus colors
                  />
                  {category.TenDanhMuc}
                </label>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Price Filter Section */}
      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-base font-medium mb-3 text-sky-600">Mức giá</h3>{" "}
        {/* Changed text color */}
        <ul className="space-y-1.5">
          {Object.entries(priceRanges).map(([key, [min, max]]) => (
            <li key={key}>
              <label className="flex items-center cursor-pointer text-sm text-slate-700 hover:text-sky-600 transition-colors duration-150">
                {" "}
                {/* Changed hover text color */}
                <input
                  type="radio"
                  name="price"
                  value={key}
                  checked={priceFilter.selected === key}
                  onChange={() => handlePriceRangeSelect(key)}
                  className="appearance-none w-4 h-4 border-2 border-slate-300 rounded-full cursor-pointer checked:bg-sky-500 checked:border-sky-500 focus:ring-sky-500 focus:ring-offset-1 focus:ring-1 outline-none mr-2.5 transition duration-150 ease-in-out" // Changed checked and focus colors
                />
                {formatPriceLabel(key, min, max)}
              </label>
            </li>
          ))}
        </ul>
        <div className="mt-4 pt-4 border-t border-slate-100">
          <label
            htmlFor="min-price"
            className="block text-xs font-medium mb-1.5 text-slate-600"
          >
            Khoảng giá (VNĐ)
          </label>
          <div className="flex items-center justify-between gap-2 mt-1">
            <input
              type="number"
              id="min-price"
              placeholder="TỪ"
              value={
                priceFilter.min === 0 &&
                priceFilter.selected !== "all" &&
                priceFilter.selected !== "under2m"
                  ? ""
                  : priceFilter.min
              }
              onChange={handleMinPriceChange}
              min="0"
              step="100000"
              className="w-full text-sm border border-slate-300 rounded-md p-2 text-center bg-slate-50 focus:ring-sky-500 focus:border-sky-500 outline-none appearance-none [-moz-appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" // Changed focus colors
            />
            <span className="text-slate-400">-</span>
            <input
              type="number"
              id="max-price"
              placeholder="ĐẾN"
              value={
                priceFilter.max === priceRanges.all[1] &&
                priceFilter.selected !== "all"
                  ? ""
                  : priceFilter.max
              }
              onChange={handleMaxPriceChange}
              min={priceFilter.min > 0 ? priceFilter.min : 0}
              step="100000"
              className="w-full text-sm border border-slate-300 rounded-md p-2 text-center bg-slate-50 focus:ring-sky-500 focus:border-sky-500 outline-none appearance-none [-moz-appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" // Changed focus colors
            />
          </div>
        </div>
      </div>
    </aside>
  );
}

export default FilterSidebar;
