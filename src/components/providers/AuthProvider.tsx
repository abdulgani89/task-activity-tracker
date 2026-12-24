"use client";

import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { authApi } from "@/services/auth.service";
import { User } from "@/types/api";
import { useToast } from "@/components/ui/ToastProvider";

interface AuthContextValue {
    user: User | null;
    isLoading: boolean;
    setUser: (user: User | null) => void;
    refreshUser: () => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const PUBLIC_PATHS = ["/login", "/register"];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isPublicPath = PUBLIC_PATHS.includes(pathname);

  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(() => !isPublicPath);
  const { showToast } = useToast();

    const refreshUser = useCallback(async () => {
        try {
            const response = await authApi.me();
            setUser(response.data.user);
        } catch {
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

  useEffect(() => {
    if (isPublicPath) return;

    let active = true;
    authApi
      .me()
      .then((response) => {
        if (active) setUser(response.data.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isPublicPath]);

    const logout = useCallback(async () => {
        try {
            await authApi.logout();
            setUser(null);
            showToast("Berhasil keluar dari akun", "success");
            router.push("/login");
            router.refresh();
        } catch {
            showToast("Gagal memproses logout", "error");
        }
    }, [router, showToast]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: isPublicPath ? false : isLoading,
        setUser,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth harus digunakan di dalam AuthProvider");
    }
    return context;
}
