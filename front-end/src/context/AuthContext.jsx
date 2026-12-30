
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check whether the user is already authenticated
  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      try {
        const response = await api.get("/api/auth/me");

        if (active) {
          setUser(response.data.user || null);
        }
      } catch (error) {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    checkAuth();

    return () => {
      active = false;
    };
  }, []);

  // Register new user
  const register = async (formData) => {
    const response = await api.post(
      "/api/auth/register",
      formData
    );

    setUser(response.data.user || null);

    return response.data;
  };

  // Login existing user
  const login = async (formData) => {
    const response = await api.post(
      "/api/auth/login",
      formData
    );

    setUser(response.data.user || null);

    return response.data;
  };

  // Logout user
  const logout = async () => {
    try {
      await api.post("/api/auth/logout");
    } finally {
      setUser(null);
    };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom authentication hook
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
