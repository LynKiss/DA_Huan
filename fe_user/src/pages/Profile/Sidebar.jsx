import React, { useState, useEffect } from "react";

// Define API_URL at the top of Sidebar.jsx or import it if defined globally
const API_URL = "http://localhost:3001";

const Sidebar = ({ activeTab, setActiveTab, customer }) => {
  const [internalCustomer, setInternalCustomer] = useState(customer);
  const [avatarKey, setAvatarKey] = useState(Date.now());

  useEffect(() => {
    setInternalCustomer(customer);
    // If customer object itself changes, reset avatarKey in case avatar URL changed
    if (customer?.MaKhachHang !== internalCustomer?.MaKhachHang) {
      setAvatarKey(Date.now());
    }
  }, [customer, internalCustomer?.MaKhachHang]); // Add internalCustomer?.MaKhachHang to dependencies

  const baseListItemClasses =
    "flex items-center px-4 py-3 rounded-lg cursor-pointer text-base text-slate-700 transition-all duration-200 ease-in-out group";
  const activeListItemClasses =
    "bg-sky-50 text-sky-700 font-semibold border-l-4 border-sky-500 pl-3 shadow-sm";
  const hoverListItemClasses =
    "hover:bg-sky-50 hover:text-sky-600 hover:pl-[14px] hover:border-l-4 hover:border-sky-200";

  const getListItemClasses = (tabName) => {
    return `${baseListItemClasses} ${
      activeTab === tabName ? activeListItemClasses : hoverListItemClasses
    }`;
  };

  const hasAvatarUrl =
    internalCustomer?.Avatar && String(internalCustomer.Avatar).trim() !== "";
  // Prepend API_URL if Avatar is a relative path
  const avatarSrc = hasAvatarUrl
    ? internalCustomer.Avatar.startsWith("http")
      ? internalCustomer.Avatar
      : `${API_URL}${internalCustomer.Avatar}`
    : null;

  return (
    <aside className="w-full md:w-72 lg:w-80 bg-white rounded-lg shadow-lg p-5 shrink-0 md:sticky md:top-28 md:max-h-[calc(100vh-8rem)]">
      <div className="flex items-center pb-5 border-b border-slate-200 mb-5">
        <div className="mr-4 flex-shrink-0" key={avatarKey}>
          {avatarSrc ? (
            <img
              className="w-14 h-14 rounded-full object-cover border-2 border-sky-200 p-0.5"
              src={avatarSrc}
              alt="Avatar"
              onError={() => {
                setInternalCustomer((prev) => ({ ...prev, Avatar: null }));
                setAvatarKey(Date.now());
              }}
            />
          ) : (
            <div className="w-14 h-14 rounded-full border-2 border-sky-200 p-0.5 bg-slate-100 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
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
        <div className="flex flex-col overflow-hidden">
          <span
            className="text-base font-bold text-sky-700 truncate"
            title={internalCustomer?.TenKH}
          >
            {internalCustomer?.TenKH || "Khách hàng"}
          </span>
          <span
            className="text-sm text-slate-500 truncate"
            title={internalCustomer?.SDTKH}
          >
            {internalCustomer?.SDTKH || "Chưa có SĐT"}
          </span>
        </div>
      </div>

      <nav>
        <ul className="space-y-2">
          <li
            className={getListItemClasses("profile")}
            onClick={() => setActiveTab("profile")}
          >
            Hồ sơ cá nhân
          </li>
          <li
            className={getListItemClasses("orders")}
            onClick={() => setActiveTab("orders")}
          >
            Lịch sử đơn hàng
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
