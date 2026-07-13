import { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { ReactNode } from "react";
import api from "../api/axios";

// Define types inline to avoid ES module export issue
type AuthState = {
  token: string | null;
  username: string | null;
  isAuthenticated: boolean;
};

type LoginCredentials = {
  username: string;
  password: string;
};

type AuthContextType = AuthState & {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({
    token: localStorage.getItem("auth_token"),
    username: localStorage.getItem("auth_username"),
    isAuthenticated: !!localStorage.getItem("auth_token"),
  });

  const logout = useCallback(() => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      api.post("/auth/logout").catch(() => {});
    }
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_username");
    setAuth({ token: null, username: null, isAuthenticated: false });
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      api.get("/auth/verify").catch(() => {
        logout();
      });
    }
  }, [logout]);

  const login = async (credentials: LoginCredentials) => {
    const { data } = await api.post("/auth/login", credentials);
    localStorage.setItem("auth_token", data.token);
    localStorage.setItem("auth_username", data.username);
    setAuth({ token: data.token, username: data.username, isAuthenticated: true });
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
