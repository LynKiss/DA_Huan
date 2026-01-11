import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useProducts } from "../../context/ProductContext";
import {
  ChevronDown,
  User,
  LogOut,
  ShoppingCart,
  Home,
  AirVent,
  Wrench,
  Info,
  Phone,
  Menu,
  X,
  Search,
  ListOrdered,
  Wind,
} from "lucide-react";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { user, logout } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const { fetchProducts } = useProducts(); // Assuming fetchProducts is correctly used for search results
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  const mainNavItems = [
    { to: "/", text: "Trang chủ", Icon: Home },
    { to: "/products", text: "Sản Phẩm", Icon: AirVent },
    { to: "/about", text: "Về Chúng Tôi", Icon: Info },
    { to: "/contact", text: "Liên Hệ", Icon: Phone },
  ];

  const handleDropdownLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate("/");
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    try {
      const response = await fetch(
        `http://localhost:3001/sanphams/get-product-by-name/${encodeURIComponent(
          searchTerm
        )}`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      fetchProducts(data); // Update product context with search results
      navigate(`/products?search=${encodeURIComponent(searchTerm)}`);
      if (menuOpen) setMenuOpen(false); // Close mobile menu after search
      setSearchTerm("");
    } catch (error) {
      console.error("Lỗi tìm kiếm:", error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownOpen]);

  // Close mobile menu on route change (listening to navigate is a proxy for location change)
  useEffect(() => {
    if (menuOpen) {
      setMenuOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  return (
    <header className="fixed w-full bg-white shadow-lg top-0 left-0 z-50 py-3">
      <div className="container mx-auto max-w-screen-xl px-4 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-blue-600 font-extrabold text-2xl flex-shrink-0"
        >
          <Wind size={32} className="text-blue-500" />
          CoolComfort
        </Link>

        {/* Desktop Content Stack (Navigation, Search, Auth) */}
        <div className="hidden lg:flex flex-col flex-grow gap-2.5 mx-8">
          {" "}
          {/* mx for spacing */}
          {/* Row 1: Navigation & Auth/Cart */}
          <div className="flex items-center justify-between w-full">
            <nav className="flex-grow">
              <ul className="flex items-center gap-x-7 justify-center">
                {" "}
                {/* Nav links centered */}
                {mainNavItems.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-gray-700 hover:text-blue-600 transition-colors font-medium flex items-center gap-1.5 text-[15px]"
                    >
                      <item.Icon size={16} className="text-gray-500" />
                      {item.text}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex items-center gap-4 flex-shrink-0">
              <Link
                to="/cart"
                className="text-gray-600 hover:text-blue-600 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                title="Giỏ hàng"
              >
                <ShoppingCart size={22} />
              </Link>
              {/* Desktop Auth Section */}
              {user ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-1.5 text-gray-700 hover:bg-gray-100 px-3 py-2 rounded-md transition-colors font-medium text-sm"
                    aria-haspopup="true"
                    aria-expanded={dropdownOpen}
                  >
                    <User size={18} className="text-blue-500" />
                    <span className="max-w-[100px] truncate">{user.TenTK}</span>
                    <ChevronDown
                      size={16}
                      className={`transition-transform duration-200 ${
                        dropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {dropdownOpen && (
                    <div
                      className="absolute right-0 mt-2 w-52 origin-top-right bg-white rounded-md shadow-xl ring-1 ring-black ring-opacity-5 focus:outline-none z-60"
                      role="menu"
                    >
                      <div className="py-1" role="none">
                        <Link
                          to="/order"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 hover:text-blue-600 transition-colors"
                          role="menuitem"
                        >
                          <ListOrdered size={16} />
                          Đơn hàng của tôi
                        </Link>
                        <button
                          onClick={handleDropdownLogout}
                          className="flex items-center gap-3 w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors"
                          role="menuitem"
                        >
                          <LogOut size={16} />
                          Đăng xuất
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2.5">
                  <Link
                    to="/login"
                    className="bg-blue-600 text-white px-4 py-1.5 rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/register"
                    className="border border-blue-600 text-blue-600 px-4 py-1.5 rounded-md hover:bg-blue-50 transition-colors text-sm font-medium"
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
            </div>
          </div>
          {/* Row 2: Search Bar */}
          <div className="flex items-center w-full">
            <div className="flex items-center bg-gray-100 rounded-full px-4 py-2 w-full shadow-sm border border-gray-200 hover:border-gray-300 focus-within:ring-1 focus-within:ring-blue-500 focus-within:border-blue-500">
              <Search size={20} className="text-gray-400 mr-2.5" />
              <input
                type="text"
                placeholder="Tìm kiếm điều hòa, dịch vụ lắp đặt..."
                className="flex-1 outline-none text-sm border-none bg-transparent text-gray-800 placeholder-gray-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <button
                onClick={handleSearch}
                className="text-sm font-medium text-blue-600 hover:text-blue-700 pl-3 ml-2 border-l border-gray-300"
                aria-label="Tìm kiếm"
              >
                Tìm
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Toggle Button */}
        <button
          className="lg:hidden text-gray-600 hover:text-blue-600 text-2xl p-1"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Navigation Overlay */}
      <div
        className={`lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${
          menuOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        style={{ zIndex: 100 }}
        onClick={() => setMenuOpen(false)}
      >
        <div
          className={`fixed top-0 left-0 bg-white w-4/5 max-w-sm h-full shadow-2xl p-5 overflow-y-auto flex flex-col transition-transform duration-300 ease-in-out
            ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-7">
            <Link
              to="/"
              className="flex items-center gap-2 text-blue-600 font-bold text-xl"
              onClick={() => setMenuOpen(false)}
            >
              <Wind size={26} className="text-blue-500" />
              CoolComfort
            </Link>
            <button
              className="text-gray-500 hover:text-blue-600 p-1"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
            >
              <X size={26} />
            </button>
          </div>

          <div className="mb-6">
            <div className="flex items-center bg-gray-100 rounded-full px-4 py-2.5 border border-gray-200">
              <input
                type="text"
                placeholder="Tìm sản phẩm..."
                className="flex-1 outline-none text-sm border-none bg-transparent text-gray-700 placeholder-gray-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <button
                onClick={handleSearch}
                className="text-gray-500 hover:text-blue-600 pl-2"
                aria-label="Tìm kiếm"
              >
                <Search size={20} />
              </button>
            </div>
          </div>

          <nav className="flex flex-col gap-2.5 flex-grow">
            {mainNavItems.map((item) => (
              <Link
                key={`mobile-${item.to}`}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className="text-gray-700 text-base flex items-center gap-3.5 p-3 rounded-lg hover:bg-gray-100 hover:text-blue-600 transition-colors font-medium"
              >
                <item.Icon size={20} className="text-gray-500" />
                {item.text}
              </Link>
            ))}
            <Link
              key="mobile-cart"
              to="/cart"
              onClick={() => setMenuOpen(false)}
              className="text-gray-700 text-base flex items-center gap-3.5 p-3 rounded-lg hover:bg-gray-100 hover:text-blue-600 transition-colors font-medium"
            >
              <ShoppingCart size={20} className="text-gray-500" />
              Giỏ hàng
            </Link>
            {user && (
              <Link
                key="mobile-order"
                to="/order"
                onClick={() => setMenuOpen(false)}
                className="text-gray-700 text-base flex items-center gap-3.5 p-3 rounded-lg hover:bg-gray-100 hover:text-blue-600 transition-colors font-medium"
              >
                <ListOrdered size={20} className="text-gray-500" />
                Đơn hàng của tôi
              </Link>
            )}
          </nav>

          <div className="mt-auto pt-6 border-t border-gray-200">
            {user ? (
              <div className="text-left">
                <p className="text-gray-600 mb-1 text-sm">
                  Đăng nhập với tài khoản:
                </p>
                <p className="text-gray-800 font-semibold mb-3.5 truncate">
                  {user.TenTK}
                </p>
                <button
                  onClick={() => {
                    handleDropdownLogout();
                    setMenuOpen(false);
                  }}
                  className="w-full bg-red-500 text-white px-4 py-2.5 rounded-lg hover:bg-red-600 transition-colors text-sm font-medium flex items-center justify-center gap-2"
                >
                  <LogOut size={16} />
                  Đăng xuất
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3.5">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="w-full bg-blue-600 text-white text-center py-2.5 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="w-full border border-blue-600 text-blue-600 text-center py-2.5 rounded-lg hover:bg-blue-50 transition-colors text-sm font-medium"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
