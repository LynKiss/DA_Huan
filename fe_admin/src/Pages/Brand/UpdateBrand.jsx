import React, { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function UpdateBrand() {
  const { id } = useParams(); // Get MaThuongHieu from URL
  const [formData, setFormData] = useState({
    TenThuongHieu: "",
    MoTa: "",
    HinhAnh: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBrandDetails = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API_URL}/thuonghieus/${id}`);
        if (!response.ok) {
          const errData = await response.json();
          throw new Error(
            errData.message || `HTTP error! status: ${response.status}`
          );
        }
        const data = await response.json();
        setFormData({
          TenThuongHieu: data.TenThuongHieu || "",
          MoTa: data.MoTa || "",
          HinhAnh: data.HinhAnh || "",
        });
      } catch (error) {
        console.error("Lỗi khi lấy chi tiết thương hiệu:", error);
        setError(error.message);
        alert(`Lỗi: ${error.message}`);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchBrandDetails();
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.TenThuongHieu) {
      alert("Tên thương hiệu là bắt buộc.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/thuonghieus/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(
          errData.message || `HTTP error! status: ${response.status}`
        );
      }

      alert("Cập nhật thương hiệu thành công!");
      navigate("/admin/brand-management");
    } catch (error) {
      console.error("Lỗi khi cập nhật thương hiệu:", error);
      setError(error.message);
      alert(`Lỗi: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && !formData.TenThuongHieu)
    return <div className="p-6">Đang tải dữ liệu...</div>;
  if (error && !formData.TenThuongHieu)
    return <div className="p-6 text-red-500">Lỗi tải dữ liệu: {error}</div>;

  return (
    <div className="p-6 bg-sky-50 min-h-screen">
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg">
        <h1 className="text-2xl font-bold text-sky-800 mb-6">
          Cập Nhật Thương Hiệu (Mã: {id})
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="TenThuongHieu"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Tên Thương Hiệu <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="TenThuongHieu"
              id="TenThuongHieu"
              value={formData.TenThuongHieu}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-4 py-2 border border-sky-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="MoTa"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Mô Tả
            </label>
            <textarea
              name="MoTa"
              id="MoTa"
              rows="3"
              value={formData.MoTa}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-2 border border-sky-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            ></textarea>
          </div>
          <div>
            <label
              htmlFor="HinhAnh"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              URL Hình Ảnh
            </label>
            <input
              type="url"
              name="HinhAnh"
              id="HinhAnh"
              value={formData.HinhAnh}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-2 border border-sky-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
              placeholder="https://example.com/image.jpg"
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex justify-end space-x-3">
            <Link
              to="/admin/brand-management"
              className="px-5 py-2.5 border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Hủy Bỏ
            </Link>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2.5 bg-sky-600 text-white rounded-md text-sm font-medium hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 disabled:opacity-50"
            >
              {isLoading ? "Đang cập nhật..." : "Cập Nhật Thương Hiệu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
