import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { PlusCircle, Printer, Search, Edit3, Trash2, Eye, EyeOff, ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";

// ✅ SỬA LỖI API: Sử dụng đúng port backend
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/sanphams";

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [pagination, setPagination] = useState({ currentPage: 1, productsPerPage: 10, totalProducts: 0 });
  const [showDeleted, setShowDeleted] = useState(false); // State to toggle showing deleted products

  // --- Fetch products ---
  const fetchProducts = async (page = 1, limit = pagination.productsPerPage, deleted = showDeleted) => {
    setIsLoading(true);
    setError(null);
    const isDeletedParam = deleted ? 1 : 0;
     axios
      .get(`${API_URL}/sanphams?isDeleted=${isDeletedParam}&page=${page}&limit=${limit}`) // Assuming backend supports pagination
      .then((response) => {
        // Assuming response.data is an array of products, or an object like { products: [], total: X }
        if (Array.isArray(response.data)) {
            setProducts(response.data);
            setPagination(prev => ({ ...prev, totalProducts: response.data.length, currentPage: page })); // Simplified if backend doesn't send total
        } else if (response.data && Array.isArray(response.data.products)) {
            setProducts(response.data.products);
            setPagination(prev => ({ ...prev, totalProducts: response.data.total, currentPage: page }));
        } else {
            setProducts([]);
            setPagination(prev => ({...prev, totalProducts: 0, currentPage: 1}));
            console.warn("Unexpected API response structure for products:", response.data);
        }
      })
      .catch((err) => {
        console.error("Error fetching products:", err);
        const errorMessage = err.response?.data?.message || "Không thể tải danh sách sản phẩm. Vui lòng thử lại.";
        setError(errorMessage);
        setShowErrorModal(true);
        setProducts([]);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchProducts(pagination.currentPage, pagination.productsPerPage, showDeleted);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.currentPage, pagination.productsPerPage, showDeleted]);


  // --- Soft Delete Function ---
  const handleSoftDeleteProduct = (productId) => {
    if (window.confirm("Bạn có chắc chắn muốn đưa sản phẩm này vào thùng rác?")) {
      axios
        .delete(`${API_URL}/sanphams/${productId}`) // This should trigger soft delete on backend
        .then(() => {
          fetchProducts(pagination.currentPage, pagination.productsPerPage, showDeleted); // Refresh list
          alert("Sản phẩm đã được đưa vào thùng rác.");
        })
        .catch((err) => {
          console.error("Lỗi khi xóa mềm sản phẩm:", err);
          const errorMessage = err.response?.data?.message || "Có lỗi xảy ra khi thực hiện thao tác.";
          setError(errorMessage);
          setShowErrorModal(true);
        });
    }
  };

  // --- Restore Product Function (if you implement it) ---
  // const handleRestoreProduct = (productId) => {
  //   if (window.confirm("Bạn có muốn khôi phục sản phẩm này?")) {
  //     axios.put(`${API_URL}/sanphams/restore/${productId}`) // Example endpoint
  //       .then(() => {
  //         fetchProducts(pagination.currentPage, pagination.productsPerPage, showDeleted);
  //         alert("Sản phẩm đã được khôi phục.");
  //       })
  //       .catch((err) => console.error("Lỗi khôi phục:", err));
  //   }
  // };

  const filteredProducts = products.filter((p) =>
    p.TenSanPham.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.ThuongHieu && p.ThuongHieu.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (p.MaSanPham && p.MaSanPham.toString().toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleProductsPerPageChange = (e) => {
    setPagination(prev => ({ ...prev, productsPerPage: parseInt(e.target.value, 10), currentPage: 1 }));
  };

  const totalPages = Math.ceil(pagination.totalProducts / pagination.productsPerPage);


  return (
    <div className="p-4 sm:p-6 bg-slate-100 min-h-screen">
      <header className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">Quản Lý Sản Phẩm Điều Hòa</h1>
      </header>

      {/* Header Buttons & Toggle Deleted */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-3">
        <Link
          to={'/admin/product-management/add-product'}
          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg flex items-center justify-center shadow-md transition duration-150 ease-in-out text-sm font-medium"
        >
          <PlusCircle size={18} className="mr-2" /> Tạo Sản Phẩm Mới
        </Link>
        <div className="flex items-center gap-3">
            <button
              onClick={() => alert("Chức năng in dữ liệu đang được phát triển!")} // Placeholder for print
              className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-lg flex items-center shadow-md transition duration-150 ease-in-out text-sm font-medium"
            >
              <Printer size={18} className="mr-2" /> In Dữ Liệu
            </button>
             <button
                onClick={() => setShowDeleted(!showDeleted)}
                className={`px-4 py-2 rounded-lg flex items-center shadow-md transition duration-150 ease-in-out text-sm font-medium ${
                showDeleted
                    ? "bg-yellow-500 hover:bg-yellow-600 text-white"
                    : "bg-slate-200 hover:bg-slate-300 text-slate-700"
                }`}
                title={showDeleted ? "Hiển thị sản phẩm đang hoạt động" : "Hiển thị sản phẩm đã xóa"}
            >
                {showDeleted ? <Eye size={18} className="mr-2" /> : <EyeOff size={18} className="mr-2" />}
                {showDeleted ? "Đang hoạt động" : "Thùng Rác"}
            </button>
        </div>
      </div>

      {/* Filter/Search Bar */}
      <div className="flex flex-col sm:flex-row justify-between mb-6 items-center bg-white p-4 rounded-lg shadow-md gap-4">
        <div className="flex items-center text-sm">
          <span className="mr-2 text-slate-600">Hiển thị</span>
          <select
            value={pagination.productsPerPage}
            onChange={handleProductsPerPageChange}
            className="border border-slate-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500 transition"
          >
            {[10, 20, 50, 100].map(num => <option key={num} value={num}>{num}</option>)}
          </select>
          <span className="ml-2 text-slate-600">mục</span>
        </div>
        <div className="relative w-full sm:w-auto">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-slate-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên, mã, thương hiệu..."
            className="w-full sm:w-72 border border-slate-300 rounded-md p-2 pl-10 focus:ring-blue-500 focus:border-blue-500 transition text-sm"
          />
        </div>
      </div>

      {/* Products Table */}
      {isLoading ? (
        <div className="text-center py-10 text-slate-600">Đang tải dữ liệu...</div>
      ) : error ? (
        <div className="text-center py-10 text-red-600 bg-red-50 p-4 rounded-lg shadow">
           <AlertTriangle size={24} className="mx-auto mb-2" /> {error}
        </div>
      ) : (
        <div className="overflow-x-auto bg-white shadow-lg rounded-lg">
          <table className="w-full text-sm text-left text-slate-600">
            <thead className="text-xs text-slate-700 uppercase bg-slate-200">
              <tr>
                {/* <th scope="col" className="p-3 w-10">
                  <input type="checkbox" className="form-checkbox h-4 w-4 text-blue-600 transition duration-150 ease-in-out rounded border-slate-400 focus:ring-blue-500" />
                </th> */}
                <th scope="col" className="p-3">Mã SP</th>
                <th scope="col" className="p-3">Tên Sản Phẩm</th>
                <th scope="col" className="p-3">Ảnh</th>
                <th scope="col" className="p-3">Thương Hiệu</th>
                <th scope="col" className="p-3 text-center">Số Lượng</th>
                <th scope="col" className="p-3 text-center">Trạng Thái</th>
                <th scope="col" className="p-3 text-right">Giá Tiền</th>
                <th scope="col" className="p-3">Danh Mục</th>
                <th scope="col" className="p-3 text-center">Chức Năng</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length > 0 ? filteredProducts.map((product) => (
                <tr key={product.MaSanPham} className="bg-white border-b border-slate-200 hover:bg-slate-50 transition-colors">
                  {/* <td className="p-3">
                    <input type="checkbox" className="form-checkbox h-4 w-4 text-blue-600 transition duration-150 ease-in-out rounded border-slate-400 focus:ring-blue-500"/>
                  </td> */}
                  <td className="p-3 font-medium text-slate-900">{product.MaSanPham}</td>
                  <td className="p-3 max-w-xs truncate" title={product.TenSanPham}>{product.TenSanPham}</td>
                  <td className="p-3">
                    {product.HinhAnh ? (
                        <img
                            src={product.HinhAnh.startsWith('http') ? product.HinhAnh : `${API_URL}${product.HinhAnh}`}
                            alt={product.TenSanPham}
                            className="w-16 h-16 object-contain rounded border border-slate-200 bg-slate-50"
                            onError={(e) => { e.target.onerror = null; e.target.src="/images/placeholder-ac.png"; }} // Placeholder for AC
                        />
                    ) : (
                        <div className="w-16 h-16 bg-slate-200 flex items-center justify-center text-xs text-slate-500 rounded">No Image</div>
                    )}
                  </td>
                  <td className="p-3">{product.ThuongHieu || 'N/A'}</td>
                  <td className="p-3 text-center">{product.SoLuong ?? 0}</td>
                  <td className="p-3 text-center">
                    {product.isDeleted ? (
                        <span className="bg-gray-200 text-gray-600 text-xs font-medium px-2.5 py-1 rounded-full border border-gray-400">
                            Đã xóa
                        </span>
                    ) : product.SoLuong === 0 || product.SoLuong === null ? (
                      <span className="bg-red-100 text-red-700 text-xs font-medium px-2.5 py-1 rounded-full border border-red-300">
                        Hết Hàng
                      </span>
                    ) : (
                      <span className="bg-green-100 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full border border-green-300">
                        Còn Hàng
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-right font-semibold text-blue-600">{product.Gia?.toLocaleString('vi-VN') ?? 0} đ</td>
                  <td className="p-3">{product.TenDanhMuc ?? 'N/A'}</td>
                  <td className="p-3">
                    <div className="flex justify-center items-center space-x-2">
                        <Link
                            to={`/admin/product-management/update-product/${product.MaSanPham}`}
                            className="p-1.5 text-yellow-600 hover:text-yellow-800 hover:bg-yellow-100 rounded-md transition duration-150 ease-in-out"
                            title="Sửa sản phẩm"
                        >
                            <Edit3 size={16} />
                        </Link>
                        {!product.isDeleted && (
                            <button
                                type="button"
                                className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-md transition duration-150 ease-in-out"
                                onClick={() => handleSoftDeleteProduct(product.MaSanPham)}
                                title="Đưa vào thùng rác"
                            >
                                <Trash2 size={16} />
                            </button>
                        )}
                        {/* {product.isDeleted && (
                            <button
                                type="button"
                                className="p-1.5 text-green-600 hover:text-green-800 hover:bg-green-100 rounded-md transition"
                                onClick={() => handleRestoreProduct(product.MaSanPham)} // Implement this
                                title="Khôi phục sản phẩm"
                            >
                                <RefreshCw size={16} />
                            </button>
                        )} */}
                    </div>
                  </td>
                </tr>
              )) : (
                 <tr>
                    <td colSpan="9" className="text-center p-6 text-slate-500">
                        Không tìm thấy sản phẩm nào {searchTerm && `khớp với "${searchTerm}"`}.
                        {showDeleted && " Trong thùng rác cũng không có sản phẩm phù hợp."}
                    </td>
                 </tr>
               )}
            </tbody>
          </table>
        </div>
      )}
       {/* Pagination Controls */}
       {!isLoading && !error && totalPages > 1 && (
        <div className="mt-6 flex justify-between items-center text-sm">
          <span className="text-slate-600">
            Trang {pagination.currentPage} / {totalPages} (Tổng cộng {pagination.totalProducts} sản phẩm)
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => fetchProducts(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
              className="px-3 py-1.5 border border-slate-300 rounded-md hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              <ChevronDown size={16} className="rotate-90 mr-1" /> Quay lại
            </button>
            <button
              onClick={() => fetchProducts(pagination.currentPage + 1)}
              disabled={pagination.currentPage >= totalPages}
              className="px-3 py-1.5 border border-slate-300 rounded-md hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              Tiếp theo <ChevronUp size={16} className="rotate-90 ml-1" />
            </button>
          </div>
        </div>
      )}

      {/* Error Modal */}
      <ErrorMessage 
        show={showErrorModal}
        message={error}
        onClose={() => setShowErrorModal(false)}
      />
    </div>
  );
};

export default ProductManagement;