import { deleteCookie, getCookie } from "@/lib/cookies";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router";

export type Role = "admin" | "student" | "lecturer";

export interface User {
  id?: string;
  fullName?: string;
  email?: string;
  role: Role;
}

interface AuthContextType {
  user: User | null;
  role: Role | null;
  isLoading: boolean;
  refetchUser: () => Promise<User | null>;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  const fetchUser = async () => {
    const token = getCookie("accessToken");
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return null;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/me", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        setUser(null);
        return null;
      }

      const data = await response.json();

      // Mapping role dari backend ke frontend ("student", "lecturer", "admin")
      const roleMap: Record<string, Role> = {
        student: "student",
        mahasiswa: "student",
        teacher: "lecturer",
        lecturer: "lecturer",
        dosen: "lecturer",
        admin: "admin",
      };

      const normalizedRole =
        roleMap[data.role?.toLowerCase()] || (data.role?.toLowerCase() as Role);

      const currUser: User = {
        ...data,
        role: normalizedRole,
      };

      setUser(currUser);
      return currUser;
    } catch (error) {
      console.error("Failed to GET data user:", error);

      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const logout = async () => {
    try {
      await fetch("/api/auth/logout");
    } catch (err) {
      console.error("Logout error: ", err);
    } finally {
      deleteCookie("accessToken");
      deleteCookie("refreshToken");

      setUser(null);
      navigate("/login");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role ?? null,
        isLoading,
        refetchUser: fetchUser,
        setUser,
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
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
