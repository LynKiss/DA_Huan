import { createContext, useContext, useState, useEffect } from 'react';

const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const [productsContext, setProductsContext] = useState([]);

  const fetchProducts = async (data) => {
    setProductsContext(data);
  };

  // Tự động fetch products khi mount (tuỳ chọn)
  useEffect(() => {
    fetchProducts();
  }, []);

  const value = {
    productsContext,
    fetchProducts,
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts phải được dùng trong ProductProvider');
  }
  return context;
};


