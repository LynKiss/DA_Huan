import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  // Khởi tạo state từ sessionStorage và cookie khi app load
  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    const storedToken = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1];

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    }
  }, []);

  const login = async (userData) => {
    try {
        setUser(userData);
        setToken(userData.token);

        // Lưu vào storage
        sessionStorage.setItem("user", JSON.stringify(userData));
        document.cookie = `token=${userData.token}; path=/; max-age=604800`;

    } catch (error) {
      console.log(error.message)
      throw new Error("Đăng nhập thất bại");
    }
  };

  const logout = () => {
    // Xóa state
    setUser(null);
    setToken(null);

    // Xóa storage
    sessionStorage.removeItem("user");
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};