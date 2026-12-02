"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role?: string;
}

interface RawProfile {
  user_id?: string;
  display_name?: string;
  email?: string;
  role?: string;
}

type AuthModal = "login" | "signup" | null;

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  authModal: AuthModal;
  openLogin: () => void;
  openSignup: () => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (name: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapProfile(p: RawProfile): AuthUser {
  return {
    id: p.user_id ?? "",
    name: p.display_name?.trim() || p.email || "Thành viên",
    email: p.email ?? "",
    role: p.role,
  };
}

async function parseJson(res: Response) {
  return res.json().catch(() => ({}));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authModal, setAuthModal] = useState<AuthModal>(null);

  // Phiên đăng nhập sống trong cookie httpOnly do server set — chỉ server
  // (route /api/auth/me) đọc được, nên phải hỏi qua API chứ không đọc trực
  // tiếp ở client.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me")
      .then(parseJson)
      .then((json) => {
        if (!cancelled) setUser(json.user ? mapProfile(json.user) : null);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login: AuthContextValue["login"] = async (email, password) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const json = await parseJson(res);
    if (!res.ok) throw new Error(json.message ?? "Đăng nhập thất bại.");
    setUser(mapProfile(json.user));
    setAuthModal(null);
  };

  const signup: AuthContextValue["signup"] = async (name, email, password) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, display_name: name }),
    });
    const json = await parseJson(res);
    if (!res.ok) throw new Error(json.message ?? "Đăng ký thất bại.");
    setUser(mapProfile(json.user));
    setAuthModal(null);
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
  };

  const updateProfile = async (name: string) => {
    const res = await fetch("/api/auth/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ display_name: name }),
    });
    const json = await parseJson(res);
    if (!res.ok) throw new Error(json.message ?? "Cập nhật thất bại.");
    setUser(mapProfile(json.user));
  };

  const value: AuthContextValue = {
    user,
    isLoading,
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

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
