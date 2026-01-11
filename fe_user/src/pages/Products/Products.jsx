import React, { useState, useEffect, useMemo } from "react";
import FilterSidebar from "./FilterSidebar";
import ProductList from "./ProductList";
import SortingBar from "./SortingBar";
import LoadMoreButton from "./LoadMoreButton";
import { useProducts } from "../../context/ProductContext"; // Assuming path is correct
import { useLocation } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:3001";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visibleCount, setVisibleCount] = useState(9); // Initial products to show
  const [sortBy, setSortBy] = useState("default");
  const [priceFilter, setPriceFilter] = useState({
    selected: "all",
    min: 0,
    max: 40000000,
  });
  const [selectedCategory, setSelectedCategory] = useState(null);

  const location = useLocation();
  const { productsContext } = useProducts(); // Ensure ProductContext provides data correctly

  const queryParams = new URLSearchParams(location.search);
  const searchTerm = queryParams.get("search");

  useEffect(() => {
    // Reset filters when search term changes from outside (e.g., header search)
    // or when component mounts with a search term
    if (searchTerm) {
      setPriceFilter({ selected: "all", min: 0, max: 40000000 });
      setSelectedCategory(null);
      setSortBy("default");
      setVisibleCount(9); // Reset visible count
    }
  }, [searchTerm]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    let isMounted = true;

    const fetchAllProducts = async () => {
      try {
        const response = await axios.get(`${API_URL}/sanphams`);
        if (isMounted) {
          setProducts(Array.isArray(response.data) ? response.data : []);
        }
      } catch (err) {
        console.error("Error fetching products:", err);
        if (isMounted) {
          setError("Không thể tải sản phẩm. Vui lòng thử lại sau.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (searchTerm && productsContext && productsContext.length > 0) {
      // If there's a search term and context has products, use them
      setProducts(Array.isArray(productsContext) ? productsContext : []);
      setLoading(false);
    } else if (searchTerm && !productsContext) {
      // If search term but no context (e.g. direct navigation with search query)
      // This case might need specific handling or rely on productsContext to eventually populate
      // For now, let's assume productsContext is the primary source for search results
      // Or, you could fetch specifically for the search term here if your API supports it
      fetchAllProducts(); // Fallback to all products, then client-side filter if API doesn't filter search
    } else {
      fetchAllProducts();
    }

    return () => {
      isMounted = false;
    };
  }, [searchTerm, productsContext]); // productsContext dependency ensures re-fetch/re-set if it changes

  const processedProducts = useMemo(() => {
    let filtered = Array.isArray(products) ? products : [];

    // Filter by active (not deleted and positive quantity)
    filtered = filtered.filter(
      (p) => p.isDeleted !== 1 && typeof p.SoLuong === "number" && p.SoLuong > 0
    );

    // Filter by search term (client-side if not handled by API/context)
    // This is a basic client-side search filter.
    // If productsContext already contains search-filtered results, this might be redundant or applied twice.
    // Consider if productsContext *is* the search result, or if it's *all* products and needs filtering here.
    if (searchTerm && (!productsContext || productsContext.length === 0)) {
      filtered = filtered.filter((p) =>
        p.TenSanPham.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by price
    filtered = filtered.filter(
      (p) => p.Gia >= priceFilter.min && p.Gia <= priceFilter.max
    );

    // Filter by category
    if (selectedCategory !== null) {
      filtered = filtered.filter((p) => p.MaDanhMuc === selectedCategory);
    }

    // Sort
    let sortedFiltered = [...filtered];
    switch (sortBy) {
      case "priceAsc":
        sortedFiltered.sort((a, b) => a.Gia - b.Gia);
        break;
      case "priceDesc":
        sortedFiltered.sort((a, b) => b.Gia - a.Gia);
        break;
      case "newest": // Assuming MaSanPham is an auto-incrementing ID, higher is newer
        sortedFiltered.sort((a, b) => b.MaSanPham - a.MaSanPham);
        break;
      // "default" or other cases - no explicit sort or could be by relevance/backend order
      default:
        break;
    }
    return sortedFiltered;
  }, [
    products,
    priceFilter,
    sortBy,
    selectedCategory,
    searchTerm,
    productsContext,
  ]);

  const handleLoadMore = () => setVisibleCount((prevCount) => prevCount + 6); // Load 6 more

  // --- Render logic ---

  // Initial loading state for the entire page
  if (loading && products.length === 0 && !searchTerm) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-200px)] text-slate-500">
        <div className="flex items-center space-x-2">
          <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
          <span>Đang tải sản phẩm...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[calc(100vh-200px)] text-red-600 px-4 text-center">
        <p className="text-2xl mb-2">💔</p>
        <p className="font-semibold">{error}</p>
        <p className="text-sm mt-1">
          Đã có lỗi xảy ra. Vui lòng làm mới trang hoặc thử lại sau.
        </p>
      </div>
    );
  }

  return (
    // Added mt-24 md:mt-28 to account for fixed header
    <div className="container mx-auto max-w-screen-xl my-8 px-4 sm:px-6 lg:px-0 mt-32 md:mt-32">
      {/* Optional: Page Title or Breadcrumbs can go here */}
      {searchTerm && (
        <div className="mb-6 md:mb-8 p-4 bg-slate-50 rounded-md">
          <p className="text-lg text-slate-700">
            Kết quả tìm kiếm cho:{" "}
            <strong className="font-semibold text-slate-900">
              "{searchTerm}"
            </strong>
          </p>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:gap-6 lg:gap-8">
        <FilterSidebar
          priceFilter={priceFilter}
          setPriceFilter={setPriceFilter}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />

        <div className="flex-1 flex flex-col min-w-0">
          {" "}
          {/* min-w-0 for flex child to shrink properly */}
          <SortingBar
            onSortChange={setSortBy}
            currentSort={sortBy} // Pass current sort to set select default
            productCount={processedProducts.length}
          />
          {/* Product list or loading/empty state for the list part */}
          {loading &&
            products.length === 0 &&
            searchTerm && ( // Specific loading for search results
              <div className="flex justify-center items-center min-h-[300px] text-slate-500">
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                  <span>Đang tìm kiếm sản phẩm...</span>
                </div>
              </div>
            )}
          {!loading && processedProducts.length > 0 && (
            <ProductList products={processedProducts.slice(0, visibleCount)} />
          )}
          {!loading && processedProducts.length === 0 && (
            // This state is handled by ProductList now, but can be a fallback
            <div className="text-center py-16 text-slate-500">
              <p className="text-xl mb-2">😕</p>
              <p>Không tìm thấy sản phẩm nào phù hợp với lựa chọn của bạn.</p>
            </div>
          )}
          {visibleCount < processedProducts.length && !loading && (
            <LoadMoreButton
              count={Math.min(6, processedProducts.length - visibleCount)} // Show correct "next batch" count
              onClick={handleLoadMore}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;
