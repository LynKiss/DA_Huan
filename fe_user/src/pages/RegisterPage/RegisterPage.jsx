import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { UserPlus, LogIn, Wind, Loader2 } from "lucide-react";
import SocialLogin from "../../components/SocialLogin/SocialLogin";
import PasswordStrength from "../../components/PasswordStrength/PasswordStrength";
import SuccessMessage from "../../components/SuccessMessage/SuccessMessage";

const RegisterPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    TenTK: "",
    MatKhau: "",
    NhapLaiMatKhau: "",
    TenKH: "",
    SDTKH: "",
    Email: "",
    DiaChiKH: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
    setApiError("");
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.TenTK.trim())
      newErrors.TenTK = "Vui lòng nhập tên tài khoản.";
    else if (formData.TenTK.trim().length < 4)
      newErrors.TenTK = "Tên tài khoản cần ít nhất 4 ký tự.";

    if (!formData.MatKhau) newErrors.MatKhau = "Vui lòng nhập mật khẩu.";
    else if (formData.MatKhau.length < 6)
      newErrors.MatKhau = "Mật khẩu cần ít nhất 6 ký tự.";

    if (formData.MatKhau !== formData.NhapLaiMatKhau)
      newErrors.NhapLaiMatKhau = "Mật khẩu nhập lại không khớp.";

    if (!formData.TenKH.trim()) newErrors.TenKH = "Vui lòng nhập họ và tên.";

    if (!formData.SDTKH.trim())
      newErrors.SDTKH = "Vui lòng nhập số điện thoại.";
    else if (!/^(0[3|5|7|8|9])+([0-9]{8})\b/.test(formData.SDTKH.trim()))
      newErrors.SDTKH = "Số điện thoại không hợp lệ (VD: 09xxxxxxxx).";

    if (!formData.Email.trim())
      newErrors.Email = "Vui lòng nhập địa chỉ email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.Email.trim()))
      newErrors.Email = "Địa chỉ email không hợp lệ.";

    if (!formData.DiaChiKH.trim())
      newErrors.DiaChiKH = "Vui lòng nhập địa chỉ nhận hàng.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Check if username (TenTK) or Email already exists
      try {
        // You might want separate endpoints or a combined one for checking
        const checkUserResponse = await axios.get(
          `http://localhost:3001/taikhoankhs/check-exists?TenTK=${formData.TenTK}&Email=${formData.Email}`
        );
        if (checkUserResponse.data.TenTKExists) {
          throw new Error(
            "Tên tài khoản đã được sử dụng. Vui lòng chọn tên khác."
          );
        }
        if (checkUserResponse.data.EmailExists) {
          throw new Error(
            "Địa chỉ email đã được đăng ký. Vui lòng sử dụng email khác."
          );
        }
      } catch (checkError) {
        if (
          checkError.message.includes("đã được sử dụng") ||
          checkError.message.includes("đã được đăng ký")
        ) {
          // This is a specific error from our client-side throw, re-throw it
          throw checkError;
        }
        // If it's a network error or 404 (meaning not found, which is good), we can ignore or log it
        console.log("Pre-check error (might be ignorable if 404):", checkError);
      }

      const khachhangResponse = await axios.post(
        "http://localhost:3001/khachhangs",
        {
          TenKH: formData.TenKH,
          SDTKH: formData.SDTKH,
          Email: formData.Email,
          DiaChiKH: formData.DiaChiKH,
        }
      );
      const MaKhachHang = khachhangResponse.data?.MaKhachHang;
      if (!MaKhachHang)
        throw new Error(
          "Không thể tạo thông tin khách hàng. Vui lòng thử lại."
        );

      await axios.post("http://localhost:3001/taikhoankhs", {
        TenTK: formData.TenTK,
        MatKhau: formData.MatKhau,
        MaKhachHang: MaKhachHang,
      });

      setShowSuccess(true);
      setTimeout(() => {
        navigate("/login", { state: { from: "/register", registered: true } });
      }, 2000);
    } catch (error) {
      console.error("Lỗi đăng ký:", error);
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        setApiError(error.response.data.message);
      } else if (error.message) {
        setApiError(error.message);
      } else {
        setApiError(
          "Đăng ký không thành công do lỗi không xác định. Vui lòng thử lại."
        );
      }
      window.scrollTo(0, 0);
    } finally {
      setLoading(false);
    }
  };

  const getInputClasses = (fieldName) => {
    const baseClasses =
      "block w-full px-4 py-2.5 border rounded-lg shadow-sm placeholder-slate-400 sm:text-sm focus:outline-none focus:ring-2 transition duration-150 ease-in-out";
    const errorClasses =
      "border-red-500 focus:ring-red-500 focus:border-red-500";
    const defaultClasses =
      "border-slate-300 focus:ring-blue-500 focus:border-blue-500";
    return `${baseClasses} ${
      errors[fieldName] ? errorClasses : defaultClasses
    }`;
  };

  const inputLabel = (text) => (
    <span className="flex items-center">
      {text} <span className="text-red-500 ml-0.5">*</span>
    </span>
  );

  return (
    <div className="min-h-screen bg-slate-100 py-8 sm:py-12 px-4">
      <div className="max-w-3xl mx-auto bg-white p-6 sm:p-8 md:p-10 rounded-xl shadow-2xl">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-5">
            <Wind
              size={48}
              className="text-blue-600 hover:text-blue-700 transition-colors"
            />
          </Link>
          <h1 className="text-3xl font-bold text-slate-800">
            Tạo Tài Khoản Mới
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Tham gia CoolComfort để nhận nhiều ưu đãi hấp dẫn!
          </p>
        </div>

        {apiError && (
          <div
            className="mb-6 bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-md text-sm"
            role="alert"
          >
            <p>{apiError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section for Account Info */}
          <fieldset className="border border-slate-300 p-5 rounded-lg">
            <legend className="text-lg font-semibold text-blue-700 px-2">
              Thông Tin Đăng Nhập
            </legend>
            <div className="space-y-5 mt-3">
              <div>
                <label
                  htmlFor="TenTK"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  {inputLabel("Tên tài khoản")}
                </label>
                <input
                  id="TenTK"
                  type="text"
                  name="TenTK"
                  value={formData.TenTK}
                  onChange={handleInputChange}
                  required
                  autoComplete="username"
                  className={getInputClasses("TenTK")}
                  placeholder="VD: cooluser123 (ít nhất 4 ký tự)"
                />
                {errors.TenTK && (
                  <p className="mt-1 text-xs text-red-600">{errors.TenTK}</p>
                )}
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="MatKhau"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    {inputLabel("Mật khẩu")}
                  </label>
                  <input
                    id="MatKhau"
                    type="password"
                    name="MatKhau"
                    value={formData.MatKhau}
                    onChange={handleInputChange}
                    required
                    autoComplete="new-password"
                    className={getInputClasses("MatKhau")}
                    placeholder="Ít nhất 6 ký tự"
                  />
                  {errors.MatKhau && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.MatKhau}
                    </p>
                  )}
                  <PasswordStrength password={formData.MatKhau} />
                </div>
                <div>
                  <label
                    htmlFor="NhapLaiMatKhau"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    {inputLabel("Nhập lại mật khẩu")}
                  </label>
                  <input
                    id="NhapLaiMatKhau"
                    type="password"
                    name="NhapLaiMatKhau"
                    value={formData.NhapLaiMatKhau}
                    onChange={handleInputChange}
                    required
                    autoComplete="new-password"
                    className={getInputClasses("NhapLaiMatKhau")}
                    placeholder="Xác nhận lại mật khẩu"
                  />
                  {errors.NhapLaiMatKhau && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.NhapLaiMatKhau}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </fieldset>

          {/* Section for Personal Info */}
          <fieldset className="border border-slate-300 p-5 rounded-lg">
            <legend className="text-lg font-semibold text-blue-700 px-2">
              Thông Tin Cá Nhân
            </legend>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 mt-3">
              <div>
                <label
                  htmlFor="TenKH"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  {inputLabel("Họ và tên")}
                </label>
                <input
                  id="TenKH"
                  type="text"
                  name="TenKH"
                  value={formData.TenKH}
                  onChange={handleInputChange}
                  required
                  autoComplete="name"
                  className={getInputClasses("TenKH")}
                  placeholder="VD: Nguyễn Văn An"
                />
                {errors.TenKH && (
                  <p className="mt-1 text-xs text-red-600">{errors.TenKH}</p>
                )}
              </div>
              <div>
                <label
                  htmlFor="SDTKH"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  {inputLabel("Số điện thoại")}
                </label>
                <input
                  id="SDTKH"
                  type="tel"
                  name="SDTKH"
                  value={formData.SDTKH}
                  onChange={handleInputChange}
                  required
                  autoComplete="tel"
                  className={getInputClasses("SDTKH")}
                  placeholder="VD: 0912345678"
                />
                {errors.SDTKH && (
                  <p className="mt-1 text-xs text-red-600">{errors.SDTKH}</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="Email"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  {inputLabel("Địa chỉ Email")}
                </label>
                <input
                  id="Email"
                  type="email"
                  name="Email"
                  value={formData.Email}
                  onChange={handleInputChange}
                  required
                  autoComplete="email"
                  className={getInputClasses("Email")}
                  placeholder="VD: nguyenvana@example.com"
                />
                {errors.Email && (
                  <p className="mt-1 text-xs text-red-600">{errors.Email}</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="DiaChiKH"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  {inputLabel("Địa chỉ nhận hàng")}
                </label>
                <input
                  id="DiaChiKH"
                  type="text"
                  name="DiaChiKH"
                  value={formData.DiaChiKH}
                  onChange={handleInputChange}
                  required
                  autoComplete="street-address"
                  className={getInputClasses("DiaChiKH")}
                  placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                />
                {errors.DiaChiKH && (
                  <p className="mt-1 text-xs text-red-600">{errors.DiaChiKH}</p>
                )}
              </div>
            </div>
          </fieldset>

          {/* Social Login */}
          <SocialLogin
            onGoogleLogin={() =>
              alert("Tính năng đăng nhập Google đang phát triển")
            }
            onFacebookLogin={() =>
              alert("Tính năng đăng nhập Facebook đang phát triển")
            }
          />

          <div className="pt-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin mr-2" />
                  Đang xử lý...
                </>
              ) : (
                <>
                  <UserPlus size={20} className="mr-1" />
                  Đăng Ký Ngay
                </>
              )}
            </button>
          </div>
        </form>

        <p className="mt-10 text-center text-sm text-slate-600">
          Bạn đã có tài khoản?{" "}
          <Link
            to="/login"
            className="font-medium text-blue-600 hover:text-blue-500 hover:underline flex items-center justify-center sm:inline-flex gap-1"
          >
            <LogIn size={16} />
            Đăng nhập tại đây
          </Link>
        </p>
      </div>

      {/* Success Message */}
      <SuccessMessage
        show={showSuccess}
        message="Tài khoản của bạn đã được tạo thành công! Bạn sẽ được chuyển đến trang đăng nhập."
        onClose={() => setShowSuccess(false)}
      />
    </div>
  );
};

export default RegisterPage;
