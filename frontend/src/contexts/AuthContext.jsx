import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const [token, setToken] = useState(
    localStorage.getItem("accessToken") || null,
  );

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      setUser({
        isAuthenticated: true,
      });
    }

    setLoading(false);
  }, [token]);

  const login = (accessToken, userData) => {
    localStorage.setItem("accessToken", accessToken);

    setToken(accessToken);

    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("accessToken");

    setToken(null);

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        login,
        logout,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
