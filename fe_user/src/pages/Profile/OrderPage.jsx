import React, { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "./Sidebar.jsx";
import Profile from "./Profile";
import OrderHistory from "./OrderHistory";
// import { useAuth } from "../../context/AuthContext"; // Token read from cookie

const API_URL = "http://localhost:3001";

const OrderPage = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCustomerData = async () => {
      setLoading(true);
      setError(null);
      const storedToken = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      if (!storedToken) {
        setError("Bạn chưa đăng nhập. Vui lòng đăng nhập để xem thông tin.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(`${API_URL}/khachhangs/get-by-id`, {
          headers: { Authorization: `Bearer ${storedToken}` },
        });

        if (
          response.data &&
          Array.isArray(response.data) &&
          response.data.length > 0
        ) {
          // More robust check
          setCustomer(response.data[0]);
        } else if (response.data && !Array.isArray(response.data)) {
          // Handle if API returns single object
          setCustomer(response.data);
        } else {
          setError("Không tìm thấy thông tin khách hàng.");
        }
      } catch (error) {
        console.error("Error fetching customer data:", error);
        setError(
          error.response?.data?.message || "Lỗi tải thông tin khách hàng."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCustomerData();
  }, []);

  const handleProfileUpdate = (updatedCustomer) => {
    setCustomer(updatedCustomer); // Update customer state in OrderPage
    // Optionally, you can show a success message here as well or rely on Profile component
  };

  const renderContent = () => {
    if (loading) {
      // Keep loading check for initial customer fetch
      return (
        <div className="flex justify-center items-center p-10 text-slate-500 min-h-[300px]">
          <div className="w-6 h-6 border-2 border-sky-400 border-t-transparent rounded-full animate-spin mr-3"></div>
          Đang tải dữ liệu...
        </div>
      );
    }
    // If error and no customer, show error related to customer fetching.
    // Individual components (Profile, OrderHistory) will handle their own loading/error for their specific data.
    if (error && !customer) {
      return (
        <div className="text-center p-10 text-red-600 bg-red-50 rounded-lg shadow">
          <p className="font-semibold text-lg mb-1">Oops! Có lỗi xảy ra</p>
          {error}
        </div>
      );
    }

    if (!customer && !loading) {
      // If not loading, no error, but still no customer (e.g. token invalid, but API didn't error)
      return (
        <div className="text-center p-10 text-slate-600 bg-slate-50 rounded-lg shadow">
          <p className="font-semibold text-lg mb-1">Không thể tải thông tin</p>
          <p>Vui lòng thử đăng nhập lại hoặc liên hệ hỗ trợ.</p>
        </div>
      );
    }

    switch (activeTab) {
      case "profile":
        return (
          <Profile customer={customer} onUpdateSuccess={handleProfileUpdate} />
        );
      case "orders":
        return <OrderHistory customer={customer} />;
      default:
        return (
          <Profile customer={customer} onUpdateSuccess={handleProfileUpdate} />
        );
    }
  };

  return (
    // Added mt-24 md:mt-28 to account for fixed header
    <div className="max-w-7xl mx-auto mt-24 md:mt-28 px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-6 lg:gap-8 min-h-screen">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        customer={customer}
      />
      <main className="flex-grow w-full lg:w-auto bg-slate-50 p-1 rounded-lg">
        {" "}
        {/* Added bg and padding for main area */}
        {/*
          Loading/error for the main content area (customer data loading)
          Individual components like OrderHistory will have their own internal loading states.
        */}
        {renderContent()}
      </main>
    </div>
  );
};

export default OrderPage;
