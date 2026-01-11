import { useState, useEffect } from "react";
import { Plus, Minus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Select from "react-select"; // Import thư viện react-select

const AddPurchaseBill = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]); // Danh sách sản phẩm
  const [suppliers, setSuppliers] = useState([]); // Danh sách nhà cung cấp
  const [newOrder, setNewOrder] = useState({
    hoadonnhap: {
      NgayNhap: "",
      TrangThai: "Đang xử lý",
      MaNhaCungCap: "",
    },
    danhsachChitiethoadonnhap: [],
  });

  // Lấy danh sách sản phẩm và nhà cung cấp
  useEffect(() => {
    fetchProducts();
    fetchSuppliers();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch("http://localhost:3001/sanphams");
      const data = await response.json();
      setProducts(data.filter((item) => item.isDeleted !== 1));
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const response = await fetch("http://localhost:3001/nhacungcaps");
      const data = await response.json();
      setSuppliers(data.filter((item) => item.isDeleted !== 1));
    } catch (error) {
      console.error("Error fetching suppliers:", error);
    }
  };

  // Thêm sản phẩm vào chi tiết hóa đơn
  const handleAddProduct = () => {
    setNewOrder({
      ...newOrder,
      danhsachChitiethoadonnhap: [
        ...newOrder.danhsachChitiethoadonnhap,
        { MaSanPham: "", SoLuongNhap: "", GiaNhap: "" },
      ],
    });
  };

  // Xóa sản phẩm khỏi chi tiết hóa đơn
  const handleRemoveProduct = (index) => {
    const updatedDetails = newOrder.danhsachChitiethoadonnhap.filter(
      (_, i) => i !== index
    );
    setNewOrder({
      ...newOrder,
      danhsachChitiethoadonnhap: updatedDetails,
    });
  };

  // Xử lý thay đổi thông tin hóa đơn
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewOrder({
      ...newOrder,
      hoadonnhap: {
        ...newOrder.hoadonnhap,
        [name]: value,
      },
    });
  };

  // Xử lý thay đổi thông tin chi tiết hóa đơn (sản phẩm)
  const handleDetailChange = (index, selectedOption) => {
    const updatedDetails = newOrder.danhsachChitiethoadonnhap.map((item, i) =>
      i === index
        ? {
            ...item,
            MaSanPham: selectedOption.value,
            GiaNhap: selectedOption.Gia,
          }
        : item
    );
    setNewOrder({
      ...newOrder,
      danhsachChitiethoadonnhap: updatedDetails,
    });
  };

  // Xử lý thay đổi số lượng nhập
  const handleQuantityChange = (index, e) => {
    const { value } = e.target;
    const updatedDetails = newOrder.danhsachChitiethoadonnhap.map((item, i) =>
      i === index ? { ...item, SoLuongNhap: value } : item
    );
    setNewOrder({
      ...newOrder,
      danhsachChitiethoadonnhap: updatedDetails,
    });
  };

  // Gửi dữ liệu hóa đơn nhập lên server
  const handleSubmit = async (e) => {
    const token = localStorage.getItem("token");
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:3001/hoadonnhaps", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // Đính kèm token vào header
        },
        body: JSON.stringify(newOrder),
      });
      if (response.ok) {
        alert("Thêm hóa đơn nhập thành công!");
        setNewOrder({
          hoadonnhap: {
            NgayNhap: "",
            TrangThai: "Đang xử lý",
            MaNhaCungCap: "",
          },
          danhsachChitiethoadonnhap: [],
        });
        navigate("/admin/pucharsebill-management");
      } else {
        alert("Có lỗi xảy ra khi thêm hóa đơn nhập.");
      }
    } catch (error) {
      console.error("Error submitting order:", error);
    }
  };

  // Chuyển đổi danh sách sản phẩm thành định dạng phù hợp cho react-select
  const productOptions = products.map((product) => ({
    value: product.MaSanPham,
    label: product.TenSanPham,
    image: product.HinhAnh,
    Gia: product.Gia,
  }));

  // Custom component để hiển thị hình ảnh và tên sản phẩm
  const formatOptionLabel = ({ label, image }) => (
    <div style={{ display: "flex", alignItems: "center" }}>
      <img
        src={`http://localhost:3001${image}`} // Kết hợp domain backend với URL hình ảnh
        alt={label}
        style={{ width: "30px", height: "30px", marginRight: "10px" }}
      />
      <span>{label}</span>
    </div>
  );

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Thêm hóa đơn nhập</h1>
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-md rounded-lg p-6"
      >
        {/* Thông tin hóa đơn */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium">Ngày nhập</label>
            <input
              type="datetime-local"
              name="NgayNhap"
              value={newOrder.hoadonnhap.NgayNhap}
              onChange={handleInputChange}
              className="border p-2 rounded w-full"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Nhà cung cấp</label>
            <select
              name="MaNhaCungCap"
              value={newOrder.hoadonnhap.MaNhaCungCap}
              onChange={handleInputChange}
              className="border p-2 rounded w-full"
              required
            >
              <option value="">Chọn nhà cung cấp</option>
              {suppliers.map((supplier) => (
                <option
                  key={supplier.MaNhaCungCap}
                  value={supplier.MaNhaCungCap}
                >
                  {supplier.TenNhaCungCap}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Chi tiết hóa đơn */}
        <div className="mb-6">
          <h2 className="text-xl font-bold mb-4">Chi tiết hóa đơn</h2>
          {newOrder.danhsachChitiethoadonnhap.map((detail, index) => (
            <div key={index} className="grid grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium">Sản phẩm</label>
                <Select
                  options={productOptions}
                  value={productOptions.find(
                    (option) => option.value === detail.MaSanPham
                  )}
                  onChange={(selectedOption) =>
                    handleDetailChange(index, selectedOption)
                  }
                  formatOptionLabel={formatOptionLabel} // Hiển thị hình ảnh và tên sản phẩm
                  placeholder="Chọn sản phẩm"
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Số lượng nhập
                </label>
                <input
                  type="number"
                  name="SoLuongNhap"
                  value={detail.SoLuongNhap}
                  onChange={(e) => handleQuantityChange(index, e)} // Sử dụng hàm mới
                  className="border p-2 rounded w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Giá nhập</label>
                <input
                  type="number"
                  name="GiaNhap"
                  value={detail.GiaNhap}
                  onChange={(e) => handleDetailChange(index, e)}
                  className="border p-2 rounded w-full"
                  required
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => handleRemoveProduct(index)}
                  className="bg-red-500 text-white p-2 rounded"
                >
                  <Minus size={18} />
                </button>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={handleAddProduct}
            className="bg-blue-500 text-white px-4 py-2 rounded flex items-center"
          >
            <Plus size={18} className="mr-2" /> Thêm sản phẩm
          </button>
        </div>

        {/* Nút gửi */}
        <button
          type="submit"
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          Lưu hóa đơn
        </button>
      </form>
    </div>
  );
};

export default AddPurchaseBill;
