import React, { useState } from "react";
import {
  MdPerson,
  MdVpnKey,
  MdVisibilityOff,
  MdVisibility,
} from "react-icons/md";
import { useNavigate } from "react-router-dom";
import AdminDemoInfo from "../../components/AdminDemoInfo/AdminDemoInfo";

// ✅ SỬA LỖI API: Sử dụng đúng endpoint từ backend
const API_URL = "http://localhost:3001/users/login-admin";

const LoginAdmin = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [showDemoInfo, setShowDemoInfo] = useState(false);
  const navigate = useNavigate();
  const handleLogin = async () => {
    setError(""); // Xóa lỗi cũ
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          TenDangNhap: username,
          MatKhau: password,
        }),
      });
      const data = await response.json();
      console.log(data);
      if (!response.ok) {
        throw new Error(data.message || "Đăng nhập thất bại!");
      } // Lưu token vào localStorage hoặc context API nếu cần
      localStorage.setItem("token", data.accessToken);
      console.log(data);
      navigate("/admin");
    } catch (error) {
      console.log("Đăng nhập thất bại");
      setError(error.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-sky-100 via-sky-50 to-blue-100 p-4">
           {" "}
      <div className="bg-white p-8 sm:p-10 md:p-12 rounded-xl shadow-2xl w-full max-w-md transform transition-all duration-500 hover:shadow-3xl">
                {/* Image: Assuming team.jpg is relevant or a placeholder */}
               {" "}
        <img
          src="/images/team.jpg"
          alt="POS Illustration"
          className="w-3/4 sm:w-2/3 max-h-48 object-contain mx-auto mb-6 md:mb-8 rounded-lg"
        />
               {" "}
        <h2 className="text-2xl md:text-3xl font-bold mb-6 md:mb-8 text-center text-sky-700">
                    ĐĂNG NHẬP HỆ THỐNG        {" "}
        </h2>
               {" "}
        <div className="w-full space-y-6">
                   {" "}
          <div>
                       {" "}
            <label className="block text-sm font-medium text-slate-700 mb-1">
                            Tài khoản quản trị            {" "}
            </label>
                       {" "}
            <div className="flex items-center border border-slate-300 rounded-lg px-3 py-2.5 focus-within:ring-2 focus-within:ring-sky-500 focus-within:border-sky-500 transition-all duration-150">
                           {" "}
              <MdPerson className="text-slate-400 mr-3" size={22} />
                           {" "}
              <input
                type="text"
                className="w-full outline-none bg-transparent text-slate-800 placeholder-slate-400 text-sm"
                placeholder="Nhập tài khoản quản trị"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
                         {" "}
            </div>
                     {" "}
          </div>
                   {" "}
          <div>
                       {" "}
            <label className="block text-sm font-medium text-slate-700 mb-1">
                            Mật khẩu            {" "}
            </label>
                       {" "}
            <div className="flex items-center border border-slate-300 rounded-lg px-3 py-2.5 focus-within:ring-2 focus-within:ring-sky-500 focus-within:border-sky-500 transition-all duration-150">
                           {" "}
              <MdVpnKey className="text-slate-400 mr-3" size={22} />
                           {" "}
              <input
                type={showPassword ? "text" : "password"}
                className="w-full outline-none bg-transparent text-slate-800 placeholder-slate-400 text-sm"
                placeholder="Nhập mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
                           {" "}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-400 hover:text-sky-600 focus:outline-none"
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                               {" "}
                {showPassword ? (
                  <MdVisibility size={22} />
                ) : (
                  <MdVisibilityOff size={22} />
                )}
                             {" "}
              </button>
                         {" "}
            </div>
                     {" "}
          </div>
                   {" "}
          {error && (
            <p className="text-red-600 text-sm text-center bg-red-50 p-2 rounded-md">
                            {error}           {" "}
            </p>
          )}
                   {" "}
          <button
            className="w-full bg-sky-600 text-white font-semibold py-3 rounded-lg hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 transition-colors duration-150 text-base shadow-md hover:shadow-lg"
            onClick={handleLogin}
          >
                        Đăng nhập          {" "}
          </button>
                 {" "}
        </div>
        {/* Demo Account Button */}
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => setShowDemoInfo(true)}
            className="text-sm text-slate-500 hover:text-blue-600 hover:underline"
          >
            Xem tài khoản demo
          </button>
        </div>
        <p className="text-slate-500 text-xs text-center mt-4">
          Phần mềm quản lý bán hàng POS <br /> © {new Date().getFullYear()} Code
          bởi VUONG VĂN HUẤN
        </p>
      </div>
      {/* Demo Account Modal */}
      {showDemoInfo && <AdminDemoInfo onClose={() => setShowDemoInfo(false)} />}
    </div>
  );
};

export default LoginAdmin;
