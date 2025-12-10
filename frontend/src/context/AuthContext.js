import React, { createContext, useContext, useEffect, useState } from "react";
import { loginRequest, setAuthToken } from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("auth");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUser(parsed.user);
        setToken(parsed.accessToken);
        setAuthToken(parsed.accessToken);
      } catch {
        localStorage.removeItem("auth");
      }
    }
  }, []);

  const login = async (email, password) => {
    const res = await loginRequest(email, password);
    const authData = {
      user: res.data.user,
      accessToken: res.data.accessToken
    };
    setUser(authData.user);
    setToken(authData.accessToken);
    setAuthToken(authData.accessToken);
    localStorage.setItem("auth", JSON.stringify(authData));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setAuthToken(null);
    localStorage.removeItem("auth");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
