import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function AddSupplier() {
  const [formData, setFormData] = useState({
    MaNhaCungCap: "",
    TenNhaCungCap: "",
    SDTNhaCungCap: "",
    EmailNhaCungCap: "",
    DiaChiNhaCungCap: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.TenNhaCungCap) {
      alert("Mã và Tên nhà cung cấp là bắt buộc.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/nhacungcaps`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errData = await response
          .json()
          .catch(() => ({ message: "Lỗi không xác định" }));
        throw new Error(
          errData.message || `HTTP error! status: ${response.status}`
        );
      }

      alert("Thêm nhà cung cấp thành công!");
      navigate("/admin/supplier-management");
    } catch (error) {
      setError(error.message);
      alert(`Lỗi: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 bg-sky-50 min-h-screen">
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg">
        <h1 className="text-2xl font-bold text-sky-800 mb-6">
          Thêm Nhà Cung Cấp Mới
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* <div>
            <label htmlFor="MaNhaCungCap" className="block text-sm font-medium text-slate-700">
              Mã Nhà Cung Cấp <span className="text-red-500">*</span>
            </label>
            <input type="text" name="MaNhaCungCap" id="MaNhaCungCap" value={formData.MaNhaCungCap} onChange={handleChange} required className="mt-1 block w-full px-4 py-2 border border-sky-300 rounded-md shadow-sm"/>
          </div> */}
          <div>
            <label
              htmlFor="TenNhaCungCap"
              className="block text-sm font-medium text-slate-700"
            >
              Tên Nhà Cung Cấp <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="TenNhaCungCap"
              id="TenNhaCungCap"
              value={formData.TenNhaCungCap}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-4 py-2 border border-sky-300 rounded-md shadow-sm"
            />
          </div>
          <div>
            <label
              htmlFor="SDTNhaCungCap"
              className="block text-sm font-medium text-slate-700"
            >
              Số Điện Thoại
            </label>
            <input
              type="tel"
              name="SDTNhaCungCap"
              id="SDTNhaCungCap"
              value={formData.SDTNhaCungCap}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-2 border border-sky-300 rounded-md shadow-sm"
            />
          </div>
          <div>
            <label
              htmlFor="EmailNhaCungCap"
              className="block text-sm font-medium text-slate-700"
            >
              Email
            </label>
            <input
              type="email"
              name="EmailNhaCungCap"
              id="EmailNhaCungCap"
              value={formData.EmailNhaCungCap}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-2 border border-sky-300 rounded-md shadow-sm"
            />
          </div>
          <div>
            <label
              htmlFor="DiaChiNhaCungCap"
              className="block text-sm font-medium text-slate-700"
            >
              Địa Chỉ
            </label>
            <textarea
              name="DiaChiNhaCungCap"
              id="DiaChiNhaCungCap"
              rows="3"
              value={formData.DiaChiNhaCungCap}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-2 border border-sky-300 rounded-md shadow-sm"
            ></textarea>
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex justify-end space-x-3">
            <Link
              to="/admin/supplier-management"
              className="px-5 py-2.5 border border-slate-300 rounded-md text-sm font-medium hover:bg-slate-50"
            >
              Hủy Bỏ
            </Link>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2.5 bg-sky-600 text-white rounded-md text-sm font-medium hover:bg-sky-700 disabled:opacity-50"
            >
              {isLoading ? "Đang lưu..." : "Lưu Nhà Cung Cấp"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
