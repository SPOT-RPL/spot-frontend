import { getCookie } from "@/lib/cookies";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Role = "admin" | "student" | "lecture";

export interface User {
  id?: string;
  name?: string;
  email?: string;
  role: Role;
}

interface AuthContextType {
  user: User | null;
  role: Role | null;
  isLoading: boolean;
  refetchUser: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchUser = async () => {
    const token = getCookie("accessToken");
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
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
        return;
      }

      const data = await response.json();

      // Mapping role dari backend ("student", "teacher", "admin") ke frontend ("mahasiswa", "dosen", "admin")
      const roleMap: Record<string, Role> = {
        student: "mahasiswa",
        mahasiswa: "mahasiswa",
        teacher: "dosen",
        dosen: "dosen",
        admin: "admin",
      };

      const normalizedRole =
        roleMap[data.role?.toLowerCase()] || (data.role?.toLowerCase() as Role);

      setUser({
        ...data,
        role: normalizedRole,
      });
    } catch (error) {
      console.error("Gagal mengambil data user:", error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role ?? null,
        isLoading,
        refetchUser: fetchUser,
        setUser,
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
