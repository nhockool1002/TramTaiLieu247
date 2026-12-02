"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface AuthUser {
  name: string;
  email: string;
}

type AuthModal = "login" | "signup" | null;

interface AuthContextValue {
  user: AuthUser | null;
  authModal: AuthModal;
  openLogin: () => void;
  openSignup: () => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (name: string) => void;
}

const STORAGE_KEY = "ttl_auth_user";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authModal, setAuthModal] = useState<AuthModal>(null);

  // Khôi phục phiên đăng nhập (mock) đã lưu từ lần trước — localStorage chỉ
  // đọc được phía client nên không thể thực hiện lúc render (SSR).
  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUser(JSON.parse(raw));
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const persist = (next: AuthUser | null) => {
    setUser(next);
    if (next) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  };

  // TODO: thay bằng gọi API thật (AUTH.LOGIN / AUTH.REGISTER) khi dev1002-api-center
  // triển khai xong các endpoint trong tramtailieu247_api_orders_full.md.
  const login: AuthContextValue["login"] = async (email) => {
    const name = email.split("@")[0]?.replace(/[._]/g, " ") || "Thành viên";
    persist({ name: capitalize(name), email });
    setAuthModal(null);
  };

  const signup: AuthContextValue["signup"] = async (name, email) => {
    persist({ name, email });
    setAuthModal(null);
  };

  const logout = () => persist(null);

  const updateProfile = (name: string) => {
    if (!user) return;
    persist({ ...user, name });
  };

  const value: AuthContextValue = {
    user,
    authModal,
    openLogin: () => setAuthModal("login"),
    openSignup: () => setAuthModal("signup"),
    closeAuthModal: () => setAuthModal(null),
    login,
    signup,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function capitalize(value: string) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
