import { Routes, Route } from "react-router-dom";
import MenuSidebar from "../component/MenuSideBar";
import DashboardContent from "../Pages/DashboardContent";
import ProductManagement from "../Pages/Product/ProductManagement";
import AddProduct from "../Pages/Product/AddProduct";
import HeaderAdmin from "../component/HeaderAdmin";
import CustomertManagement from "../Pages/Customer/CustomerManagement";
import Salebill from "../Pages/SaleBill/SaleBill";
import PurchaseBill from "../Pages/PurchaseBill/PurchaseBill";
import UpdateProduct from "../Pages/Product/UpdateProduct";
import AddPurechaseBill from "../Pages/PurchaseBill/AddPurechaseBill";
import RevenueReport from "../Pages/RevenueReport/RevenueReport";
import CommentManagement from "../Pages/CustomerComment/CustomerComment";
import BrandManagement from "../Pages/Brand/BrandManagement";
import AddBrand from "../Pages/Brand/AddBrand";
import UpdateBrand from "../Pages/Brand/UpdateBrand";
import SupplierManagement from "../Pages/SupplierManagement/SupplierManagement";
import AddSupplier from "../Pages/SupplierManagement/AddSupplier";
import UpdateSupplier from "../Pages/SupplierManagement/UpdateSupplier";

const AdminLayout = () => {
  return (
    <div className="flex h-screen">
      <MenuSidebar />
      <div className="flex-1 overflow-scroll">
        <HeaderAdmin />
        <Routes>
          <Route path="/" element={<DashboardContent />} />
          <Route path="/product-management" element={<ProductManagement />} />
          <Route path="/product-management/add-product" element={<AddProduct />} />
          <Route path="/product-management/update-product/:id" element={<UpdateProduct />} />


          <Route path="/customer-management" element={<CustomertManagement />} />
          <Route path="/salebill-management" element={<Salebill />} />

          <Route path="/pucharsebill-management" element={<PurchaseBill />} />
          <Route path="/pucharsebill-management/add" element={<AddPurechaseBill />} />

          <Route path="/revenue-report" element={<RevenueReport />} />

          <Route path="/customer-comment" element={<CommentManagement />} />


          <Route path="/brand-management" element={<BrandManagement />} />
          <Route path="/brand-management/add-brand" element={<AddBrand />} />
          <Route path="/brand-management/update-brand/:id" element={<UpdateBrand />} />

          <Route path="/supplier-management" element={<SupplierManagement />} />
            <Route path="/supplier-management/add-supplier" element={<AddSupplier />} />
            <Route path="/supplier-management/update-supplier/:id" element={<UpdateSupplier />} />
          
        </Routes>
      </div>
    </div>
  );
};

export default AdminLayout;
