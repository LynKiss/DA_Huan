import { Routes, Route, Navigate } from "react-router-dom";
import LoginAdmin from "../Pages/LoginAdmin/LoginAdmin";

const PublicLayout = () => {
  return (
    <div className="h-screen">
      <Routes>
        <Route path="/login" element={<LoginAdmin />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </div>
  );
};

export default PublicLayout;
