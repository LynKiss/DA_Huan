import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "./Layout/AdminLayout";
import PublicLayout from "./Layout/PublicLayout";
import LoginAdmin from "./pages/LoginAdmin/LoginAdmin";

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? <Navigate to="/admin" replace /> : children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Redirect mặc định đến /login nếu chưa đăng nhập */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Route dành cho trang đăng nhập, không cho phép truy cập nếu đã có token */}
        <Route path="/login" element={<PublicRoute><LoginAdmin /></PublicRoute>} />

        {/* Layout dành cho admin, yêu cầu đăng nhập */}
        <Route path="/admin/*" element={<PrivateRoute><AdminLayout /></PrivateRoute>} />

        {/* Layout dành cho public */}
        <Route path="/*" element={<PublicLayout />} />
      </Routes>
    </Router>
  );
}

export default App;
