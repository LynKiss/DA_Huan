import React, { useState } from "react";
import { Eye, EyeOff, LogIn, UserPlus, Wind } from "lucide-react";
import axios from "axios";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import SocialLogin from "../../components/SocialLogin/SocialLogin";
import DemoAccount from "../../components/DemoAccount/DemoAccount";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showDemoAccount, setShowDemoAccount] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      // ĐƯỜNG DẪN API ĐÃ SỬA: /user/login -> /users/login
      const response = await axios.post("http://localhost:3001/users/login", {
        TenTK: username,
        MatKhau: password,
      });

      if (response.status === 200 && response.data?.accessToken) {
        const userData = {
          TenTK: username,
          token: response.data.accessToken,
        };
        login(userData);

        // Lưu token vào cookie
        document.cookie = `token=${response.data.accessToken}; path=/; max-age=604800; SameSite=Lax`;

        // Điều hướng người dùng
        const from = location.state?.from?.pathname || "/";
        navigate(from, { replace: true });
      } else {
        setError(
          "Đăng nhập không thành công. Vui lòng kiểm tra lại thông tin."
        );
      }
    } catch (err) {
      console.error("Login error:", err);

      if (err.response) {
        if (err.response.status === 401) {
          setError("Tên tài khoản hoặc mật khẩu không chính xác.");
        } else if (err.response.status === 400) {
          // Lỗi 400: Thiếu TenTK hoặc MatKhau
          setError(
            err.response.data.message ||
              "Lỗi dữ liệu đầu vào. Vui lòng kiểm tra lại."
          );
        } else if (err.response.status === 500) {
          setError(
            "Lỗi máy chủ (500 Internal Server Error). Vui lòng thử lại sau."
          );
        } else {
          setError(
            `Lỗi ${err.response.status}: Đã xảy ra lỗi không mong muốn.`
          );
        }
      } else if (err.request) {
        // Lỗi kết nối
        setError(
          "Không thể kết nối đến máy chủ (Server không chạy hoặc địa chỉ sai)."
        );
      } else {
        setError("Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100 p-4">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden">
        <div className="p-6 sm:p-10">
          {/* Header */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-block mb-4">
              <Wind
                size={48}
                className="text-blue-600 hover:text-blue-700 transition-colors"
              />
            </Link>
            <h1 className="text-3xl font-bold text-slate-800">
              Chào mừng trở lại!
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Đăng nhập để tiếp tục trải nghiệm CoolComfort.
            </p>
          </div>

          {/* Login Form */}
          <form className="space-y-6" onSubmit={handleLogin}>
            {error && (
              <div
                className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 rounded-md text-sm"
                role="alert"
              >
                <p>{error}</p>
              </div>
            )}

            {/* Username Input */}
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Tên tài khoản
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="appearance-none block w-full px-4 py-2.5 border border-slate-300 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition duration-150 ease-in-out"
                placeholder="Nhập tên tài khoản của bạn"
              />
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-4 py-2.5 border border-slate-300 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition duration-150 ease-in-out pr-12"
                  placeholder="Nhập mật khẩu của bạn"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 px-4 flex items-center text-slate-500 hover:text-blue-600 focus:outline-none rounded-r-lg"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <div />
              <Link
                to="/forgot-password"
                className="font-medium text-blue-600 hover:text-blue-500 hover:underline"
              >
                Quên mật khẩu?
              </Link>
            </div>

            {/* Social Login */}
            <SocialLogin
              onGoogleLogin={() =>
                alert("Tính năng đăng nhập Google đang phát triển")
              }
              onFacebookLogin={() =>
                alert("Tính năng đăng nhập Facebook đang phát triển")
              }
            />

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Đang xử lý...
                  </>
                ) : (
                  <>
                    <LogIn size={18} className="mr-1" />
                    Đăng nhập
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Demo Account Button */}
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setShowDemoAccount(true)}
              className="text-sm text-slate-500 hover:text-blue-600 hover:underline"
            >
              Xem tài khoản demo
            </button>
          </div>

          {/* Footer Link to Register */}
          <p className="mt-6 text-center text-sm text-slate-600">
            Bạn chưa có tài khoản?{" "}
            <Link
              to="/register"
              className="font-medium text-blue-600 hover:text-blue-500 hover:underline flex items-center justify-center sm:inline-flex gap-1"
            >
              <UserPlus size={16} />
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </div>

      {/* Demo Account Modal */}
      {showDemoAccount && (
        <DemoAccount onClose={() => setShowDemoAccount(false)} />
      )}
    </div>
  );
};

export default Login;
