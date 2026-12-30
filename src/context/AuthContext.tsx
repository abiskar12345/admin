import type React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import * as authService from "../services/auth";
import type { Admin, LoginCredentials, StoredAuth } from "../types/auth";

const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

type AuthContextType = {
  user: Admin | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getStoredAuth(): StoredAuth | null {
  const storage = localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage;
  const token = storage.getItem(TOKEN_KEY);
  const userJson = storage.getItem(USER_KEY);
  if (!token || !userJson) return null;

  try {
    const user = JSON.parse(userJson);
    if (!authService.isAdmin(user)) return null;
    return { token, user };
  } catch {
    return null;
  }
}

function persistAuth(user: Admin, token: string, rememberMe: boolean) {
  const storage = rememberMe ? localStorage : sessionStorage;
  const other = rememberMe ? sessionStorage : localStorage;

  storage.setItem(TOKEN_KEY, token);
  storage.setItem(USER_KEY, JSON.stringify(user));
  other.removeItem(TOKEN_KEY);
  other.removeItem(USER_KEY);
}

function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [session, setSession] = useState(getStoredAuth);

  const logout = useCallback(() => {
    clearAuth();
    setSession(null);
  }, []);

  useEffect(() => {
    if (!session) return;
    // Only schedule local expiry. The API verifies the token on each request.
    try {
      const payload = session.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      const { exp } = JSON.parse(atob(payload));
      const remaining = exp * 1000 - Date.now();
      if (!Number.isFinite(remaining) || remaining <= 0) {
        logout();
        return;
      }
      const timer = window.setTimeout(logout, remaining);
      return () => window.clearTimeout(timer);
    } catch {
      logout();
    }
  }, [session, logout]);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const { id, name, email, role, accessToken } = await authService.login(credentials);
    const user = { id, name, email, role };
    persistAuth(user, accessToken, credentials.rememberMe ?? false);
    setSession({ user, token: accessToken });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        isAuthenticated: !!session,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
