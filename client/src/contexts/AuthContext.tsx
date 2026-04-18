import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User } from "@/lib/api";

// 默认预登录用户：银临
const DEFAULT_USER: User = {
  id: "default_yinlin",
  phone: "13800000000",
  nickname: "银临",
  role: "user",
  isAdmin: false,
  createdAt: "2024-01-01T00:00:00Z",
};
const DEFAULT_TOKEN = "mock_token_yinlin";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isGuest: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
  isGuest: false,
  login: () => {},
  logout: () => {},
  isAuthenticated: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem("aikada_token");
    const savedUser = localStorage.getItem("aikada_user");
    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      } catch {
        // 解析失败则使用默认账号
        setToken(DEFAULT_TOKEN);
        setUser(DEFAULT_USER);
        localStorage.setItem("aikada_token", DEFAULT_TOKEN);
        localStorage.setItem("aikada_user", JSON.stringify(DEFAULT_USER));
      }
    } else {
      // 没有保存的登录信息，自动以银临身份登录
      setToken(DEFAULT_TOKEN);
      setUser(DEFAULT_USER);
      localStorage.setItem("aikada_token", DEFAULT_TOKEN);
      localStorage.setItem("aikada_user", JSON.stringify(DEFAULT_USER));
    }
    setLoading(false);
  }, []);

  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem("aikada_token", newToken);
    localStorage.setItem("aikada_user", JSON.stringify(newUser));
  };

  const logout = () => {
    // 退出后重置为银临默认账号
    setToken(DEFAULT_TOKEN);
    setUser(DEFAULT_USER);
    localStorage.setItem("aikada_token", DEFAULT_TOKEN);
    localStorage.setItem("aikada_user", JSON.stringify(DEFAULT_USER));
    window.location.href = "/";
  };

  // mock token 标识游客/默认模式
  const isGuest = !!token && token.startsWith("mock_token_");

  return (
    <AuthContext.Provider
      value={{ user, token, loading, isGuest, login, logout, isAuthenticated: !!token }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  return useContext(AuthContext);
}
