import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import "./App.css";
import Home from "./pages/Home/Home";
import Login from "./pages/Login/Login";
import Header from "./components/Header/Header";
import Aboutus from "./pages/Aboutus/Aboutus";
import Chat from "./components/Chat/Chat";
import CheckoutPage from "./pages/CheckoutPage/CheckoutPage";

import Footer from "./components/Footer/Footer";
import ProductDetail from "./components/ProductDetail/ProductDetail";
import GameNews from "./pages/Article/GameNews";
import Products from "./pages/Products/Products";
import CartPage from "./pages/CartPage/CartPage";
import OrderPage from "./pages/Profile/OrderPage";
import { AuthProvider } from "./context/AuthContext";
import { ProductProvider } from "./context/ProductContext";
import Contact from "./pages/Contact/Contact";
import OrderSuccessPage from "./pages/OrderSuccessPage/OrderSuccessPage";
import RegisterPage from "./pages/RegisterPage/RegisterPage";
import ForgotPassword from "./pages/ForgotPassword/ForgotPassword";
import ResultPayment from "./pages/ResultPayment/ResultPayment";
import BuyNowPage from "./pages/BuyNow/BuyNowPage";
import AirConArticlePage from "./pages/AirConArticlePage/AirConArticlePage";

function App() {
  return (
    <ProductProvider>
      <AuthProvider>
        <Router>
          {/* Gọi Header ở đây để nó xuất hiện trên tất cả các trang */}
          <Header />

          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/about" element={<Aboutus />} />
            <Route path="/product/:id" element={<ProductDetail />} />

            <Route path="/game-news" element={<GameNews />} />

            <Route path="/products" element={<Products />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />

            <Route path="/order" element={<OrderPage />} />

            <Route path="/contact" element={<Contact />} />

            <Route
              path="/order-success/:maHoaDon"
              element={<OrderSuccessPage />}
            />

            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            <Route path="/payment" element={<ResultPayment />} />

            <Route path="/buy-now/:id" element={<BuyNowPage />} />
            <Route path="/tin-tuc/dieu-hoa" element={<AirConArticlePage />} />
          </Routes>

          {/* Gọi Footer ở đây để nó xuất hiện trên tất cả các trang */}

          <Footer />
        </Router>
      </AuthProvider>
    </ProductProvider>
  );
}

export default App;
