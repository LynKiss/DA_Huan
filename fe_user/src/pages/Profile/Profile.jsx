import React, { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:3001";

const displayValue = (value, placeholder = "...") => {
  return value && String(value).trim() ? String(value).trim() : placeholder;
};

const Profile = ({ customer, onUpdateSuccess }) => {
  // Initial check for customer prop
  const [internalCustomer, setInternalCustomer] = useState(customer);

  useEffect(() => {
    setInternalCustomer(customer); // Update internal state when prop changes
  }, [customer]);

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    TenKH: "",
    SDTKH: "",
    Email: "",
    DiaChiKH: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Initialize form data when customer data is available or changes
  useEffect(() => {
    if (internalCustomer) {
      setFormData({
        TenKH: internalCustomer.TenKH || "",
        SDTKH: internalCustomer.SDTKH || "",
        Email: internalCustomer.Email || "",
        DiaChiKH: internalCustomer.DiaChiKH || "",
      });
    }
  }, [internalCustomer]);

  if (!internalCustomer) {
    // Use internalCustomer for rendering checks
    return (
      <div className="w-full bg-white p-5 md:p-6 rounded-lg shadow-md text-center text-slate-500">
        <div className="flex justify-center items-center p-10">
          <div className="w-5 h-5 border-2 border-sky-400 border-t-transparent rounded-full animate-spin mr-2"></div>
          Đang tải thông tin khách hàng...
        </div>
      </div>
    );
  }

  // Determine if we have a customer avatar URL
  const hasAvatarUrl =
    internalCustomer?.Avatar && String(internalCustomer.Avatar).trim() !== "";
  const avatarSrc = hasAvatarUrl
    ? internalCustomer.Avatar.startsWith("http")
      ? internalCustomer.Avatar
      : `${API_URL}${internalCustomer.Avatar}`
    : null;

  const handleEditClick = () => {
    setIsEditing(true);
    setError(null);
    setSuccessMessage(null);
    // Ensure form is populated with the latest customer data from internalCustomer
    if (internalCustomer) {
      setFormData({
        TenKH: internalCustomer.TenKH || "",
        SDTKH: internalCustomer.SDTKH || "",
        Email: internalCustomer.Email || "",
        DiaChiKH: internalCustomer.DiaChiKH || "",
      });
    }
  };

  const handleCancelClick = () => {
    setIsEditing(false);
    setError(null);
    setSuccessMessage(null);
    // Reset form to original internalCustomer data on cancel
    if (internalCustomer) {
      setFormData({
        TenKH: internalCustomer.TenKH || "",
        SDTKH: internalCustomer.SDTKH || "",
        Email: internalCustomer.Email || "",
        DiaChiKH: internalCustomer.DiaChiKH || "",
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleSaveClick = async () => {
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    if (!formData.TenKH.trim() || !formData.SDTKH.trim()) {
      setError("Họ tên và Số điện thoại không được để trống.");
      setLoading(false);
      return;
    }
    if (formData.Email.trim() && !/\S+@\S+\.\S+/.test(formData.Email)) {
      setError("Vui lòng nhập địa chỉ email hợp lệ.");
      setLoading(false);
      return;
    }

    const customerId = internalCustomer.MaKhachHang || internalCustomer._id;
    if (!customerId) {
      setError("Không tìm thấy ID khách hàng để cập nhật.");
      setLoading(false);
      return;
    }

    const storedToken = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1];

    if (!storedToken) {
      setError(
        "Phiên đăng nhập hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại."
      );
      setLoading(false);
      return;
    }

    const apiUrl = `${API_URL}/khachhangs/${customerId}`;
    const updatePayload = {
      TenKH: formData.TenKH,
      SDTKH: formData.SDTKH,
      Email: formData.Email,
      DiaChiKH: formData.DiaChiKH,
    };

    try {
      const response = await axios.put(apiUrl, updatePayload, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${storedToken}`,
        },
      });

      const updatedCustomerData = response.data.data
        ? response.data.data
        : response.data;

      setInternalCustomer(updatedCustomerData); // Update internal state
      setIsEditing(false);
      setSuccessMessage("Cập nhật thông tin thành công!");

      if (onUpdateSuccess) {
        onUpdateSuccess(updatedCustomerData);
      }
    } catch (err) {
      console.error("Lỗi cập nhật:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Đã xảy ra lỗi khi cập nhật."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClasses =
    "text-sm font-semibold text-slate-800 text-left sm:text-right border border-slate-300 rounded px-2.5 py-1.5 w-full sm:w-auto focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition-colors";
  const displayClasses =
    "text-sm font-semibold text-slate-700 text-left sm:text-right truncate";

  // Key for re-rendering avatar section if src changes to null (to force SVG render)
  const [avatarKey, setAvatarKey] = useState(Date.now());

  return (
    <div className="w-full bg-white p-5 md:p-6 rounded-lg shadow-md">
      <h2 className="text-xl md:text-2xl font-bold text-sky-700 mb-6 border-b border-slate-200 pb-3">
        Thông tin cá nhân
      </h2>

      <div className="profile-card">
        <div className="flex justify-center mb-6" key={avatarKey}>
          {avatarSrc ? (
            <img
              className="w-24 h-24 rounded-full object-cover border-4 border-sky-100 p-1 shadow-md"
              src={avatarSrc}
              alt="Avatar"
              onError={() => {
                // If the customer.Avatar URL fails, fall back to SVG icon by re-rendering
                // This approach is cleaner than direct DOM manipulation in React
                setInternalCustomer((prev) => ({ ...prev, Avatar: null })); // Set Avatar to null to trigger SVG
                setAvatarKey(Date.now()); // Force re-render of this specific div
              }}
            />
          ) : (
            // Default SVG Icon
            <div className="w-24 h-24 rounded-full border-4 border-sky-100 p-1 shadow-md bg-slate-100 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="60"
                height="60"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-slate-500"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </div>
          )}
        </div>

        {successMessage && (
          <div className="mb-4 p-3 bg-green-100 border border-green-300 text-green-700 rounded text-sm text-center">
            {successMessage}
          </div>
        )}
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded text-sm text-center">
            {error}
          </div>
        )}

        <div className="profile-info space-y-3.5">
          {[
            {
              label: "Họ và tên",
              name: "TenKH",
              type: "text",
              placeholder: "Chưa cập nhật",
            },
            {
              label: "Số điện thoại",
              name: "SDTKH",
              type: "tel",
              placeholder: "Chưa cập nhật",
            },
            {
              label: "Email",
              name: "Email",
              type: "email",
              placeholder: "Chưa cập nhật",
            },
            {
              label: "Địa chỉ",
              name: "DiaChiKH",
              type: "textarea",
              placeholder: "Chưa cập nhật",
              rows: 2,
            },
          ].map((field) => (
            <div
              key={field.name}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-slate-200 last:border-b-0"
            >
              <label
                htmlFor={field.name}
                className="label text-sm text-slate-500 mb-1 sm:mb-0 sm:mr-4 w-full sm:w-1/3 shrink-0"
              >
                {field.label}
              </label>
              <div className="w-full sm:w-2/3">
                {" "}
                {/* Wrapper for input/span to control width */}
                {isEditing ? (
                  field.type === "textarea" ? (
                    <textarea
                      id={field.name}
                      name={field.name}
                      value={formData[field.name]}
                      onChange={handleInputChange}
                      rows={field.rows}
                      className={`${inputClasses} resize-none w-full`}
                      disabled={loading}
                    />
                  ) : (
                    <input
                      type={field.type}
                      id={field.name}
                      name={field.name}
                      value={formData[field.name]}
                      onChange={handleInputChange}
                      className={`${inputClasses} w-full`}
                      disabled={loading}
                    />
                  )
                ) : (
                  <span
                    className={`${displayClasses} block w-full`}
                    title={internalCustomer?.[field.name]}
                  >
                    {" "}
                    {/* Ensure span also takes width */}
                    {displayValue(
                      internalCustomer?.[field.name],
                      field.placeholder
                    )}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center space-x-3">
          {isEditing ? (
            <>
              <button
                className={`bg-sky-600 text-white px-6 py-2.5 rounded-md text-sm font-medium hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 transition-colors shadow-sm ${
                  loading ? "opacity-60 cursor-not-allowed" : ""
                }`}
                onClick={handleSaveClick}
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                    Đang lưu...
                  </span>
                ) : (
                  "Lưu thay đổi"
                )}
              </button>
              <button
                className="bg-slate-400 text-white px-6 py-2.5 rounded-md text-sm font-medium hover:bg-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 transition-colors shadow-sm"
                onClick={handleCancelClick}
                disabled={loading}
              >
                Hủy
              </button>
            </>
          ) : (
            <button
              className="bg-sky-600 text-white px-6 py-2.5 rounded-md text-sm font-medium hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 transition-colors shadow-md"
              onClick={handleEditClick}
            >
              Chỉnh sửa thông tin
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
