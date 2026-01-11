import React from "react";
import { FaShoppingCart, FaUser, FaBox, FaClipboardList, FaChartBar, FaWarehouse, FaReceipt, FaComment, FaTags } from "react-icons/fa";
import { Link } from "react-router-dom";

const MenuSidebar = () => {
  return (
    <div className="w-64 bg-[#001C40] text-white h-screen p-4 flex flex-col items-center">
      {/* Avatar và thông tin người dùng */}
      <div className="flex flex-col items-center mb-6">
        {/* <img
          src="/images/anh123.jpg" // Make sure this path is correct or use a placeholder
          alt="Avatar"
          className="w-20 h-20 rounded-full border-2 border-sky-300" // Changed border color
        /> */}
        <h3 className="text-lg font-bold mt-2 text-white">VƯƠNG HUẤN</h3>
        <p className="text-sm text-sky-300">Chào mừng bạn trở lại</p> {/* Changed text color */}
      </div>
      
      {/* Menu Sidebar */}
      <nav className="w-full space-y-2">
        <Link to="/pos" className="block w-full text-left">
          <button className="w-full flex items-center space-x-3 p-3 bg-sky-500 text-white rounded font-medium hover:bg-sky-400 transition-colors duration-150"> {/* Changed POS button style */}
            <FaShoppingCart /> <span>POS Bán Hàng</span>
          </button>
        </Link>
        <Link to="/admin" className="block w-full text-left">
          <button className="w-full flex items-center space-x-3 p-3 bg-sky-700 text-white rounded font-medium hover:bg-sky-600 transition-colors duration-150"> {/* Changed Dashboard button style */}
            <FaChartBar /> <span>Bảng điều khiển</span>
          </button>
        </Link>
        <Link to="/admin/customer-management" className="block w-full text-left">
          <button className="w-full flex items-center space-x-3 p-3 text-sky-100 hover:bg-sky-600 hover:text-white rounded font-medium transition-colors duration-150"> {/* Changed other menu items style */}
            <FaUser /> <span>Quản lý khách hàng</span>
          </button>
        </Link>
        <Link to="/admin/product-management" className="block w-full text-left">
          <button className="w-full flex items-center space-x-3 p-3 text-sky-100 hover:bg-sky-600 hover:text-white rounded font-medium transition-colors duration-150">
            <FaBox /> <span>Quản lý sản phẩm</span>
          </button>
        </Link>
        <Link to="/admin/brand-management" className="block w-full text-left">
          <button className="w-full flex items-center space-x-3 p-3 text-sky-100 hover:bg-sky-600 hover:text-white rounded font-medium transition-colors duration-150">
            <FaTags /> <span>Quản lý thương hiệu</span> {/* Used FaTags icon */}
          </button>
        </Link>
        <Link to="/admin/supplier-management" className="block w-full text-left">
          <button className="w-full flex items-center space-x-3 p-3 text-sky-100 hover:bg-sky-600 hover:text-white rounded font-medium transition-colors duration-150">
            <FaWarehouse /> <span>Quản lý nhà cung cấp</span>
          </button>
        </Link>
        <Link to="/admin/salebill-management" className="block w-full text-left">
          <button className="w-full flex items-center space-x-3 p-3 text-sky-100 hover:bg-sky-600 hover:text-white rounded font-medium transition-colors duration-150">
            <FaClipboardList /> <span>Quản lý đơn hàng</span>
          </button>
        </Link>
        <Link to="/admin/pucharsebill-management" className="block w-full text-left">
          <button className="w-full flex items-center space-x-3 p-3 text-sky-100 hover:bg-sky-600 hover:text-white rounded font-medium transition-colors duration-150">
            <FaWarehouse /> <span>Quản lý nhập hàng</span>
          </button>
        </Link>
        <Link to="/admin/revenue-report" className="block w-full text-left">
          <button className="w-full flex items-center space-x-3 p-3 text-sky-100 hover:bg-sky-600 hover:text-white rounded font-medium transition-colors duration-150">
            <FaReceipt /> <span>Báo cáo doanh thu</span>
          </button>
        </Link>
        <Link to="/admin/customer-comment" className="block w-full text-left">
          <button className="w-full flex items-center space-x-3 p-3 text-sky-100 hover:bg-sky-600 hover:text-white rounded font-medium transition-colors duration-150">
            <FaComment /> <span>Quản lý bình luận</span>
          </button>
        </Link>
      </nav>
    </div>
  );
};

export default MenuSidebar;