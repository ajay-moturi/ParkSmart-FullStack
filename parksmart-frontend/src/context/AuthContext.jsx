// src/context/AuthContext.jsx
import { createContext, useContext, useState } from "react";
import { login as loginApi, register as registerApi } from "../api/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (email, password) => {
    const res = await loginApi({ email, password });
    const { token, name, role } = res.data;
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify({ name, role }));
    setUser({ name, role });
    return role;
  };

  const register = async (name, email, password) => {
    await registerApi({ name, email, password });
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);