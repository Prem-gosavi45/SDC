import { API_URL, CURRENT_USER_KEY } from "../constants";
import React, { createContext, useContext, useState, useEffect } from "react";
import { User, AuthState, AuthProvider as ProviderType } from "../types";

interface AuthContextType extends AuthState {
  login: (email: string, password?: string) => Promise<User | null>;
  loginWithProvider: (
    provider: ProviderType,
    mockEmail?: string
  ) => Promise<User | null>;
  register: (userData: Partial<User>) => Promise<User>;
  getSocialProfile: (
    provider: ProviderType
  ) => Promise<{ name: string; email: string; avatar: string } | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    token: null,
  });

  // Restore session from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem(CURRENT_USER_KEY);
    if (storedUser) {
      setState({
        user: JSON.parse(storedUser),
        isAuthenticated: true,
        token: "mock-jwt-token",
      });
    }
  }, []);

  // ---------------------------
  // LOGIN (Google Sheets Backend)
  // ---------------------------
  const login = async (
    email: string,
    password?: string
  ): Promise<User | null> => {
    const res = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "login",
        email,
        password,
      }),
    });

    const data = await res.json();

    if (!data.success) {
      throw new Error(data.message || "Invalid credentials");
    }

    const user = data.user;

    // Save session
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));

    setState({
      user,
      isAuthenticated: true,
      token: "mock-jwt-token",
    });

    return user;
  };

  // ----------------------------------------------
  // SOCIAL LOGIN (Google / Microsoft)
  // → NOT REAL OAUTH, but works using Google Sheets
  // ----------------------------------------------
  const loginWithProvider = async (
    provider: ProviderType,
    mockEmail?: string
  ): Promise<User | null> => {
    const email = mockEmail || `user-${Date.now()}@gmail.com`;
    const password = "social-login";

    return await login(email, password);
  };

  // ---------------------------
  // REGISTER (Google Sheets)
  // ---------------------------
  const register = async (userData: Partial<User>): Promise<User> => {
    const uid = Date.now().toString();

    const res = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "register",
        uid,
        name: userData.name,
        email: userData.email,
        password: userData.password,
      }),
    });

    const data = await res.json();

    if (!data.success) {
      throw new Error("Registration failed");
    }

    // Do NOT auto-login (pending approval)
    return {
      id: uid,
      name: userData.name!,
      email: userData.email!,
      password: userData.password!,
      role: "member",
      status: "pending",
      active: false,
    };
  };

  // Optional mock social profile
  const getSocialProfile = async (provider: ProviderType) => {
    return {
      name: "New User",
      email: `user-${Date.now()}@gmail.com`,
      avatar: "",
    };
  };

  // ---------------------------
  // LOGOUT
  // ---------------------------
  const logout = () => {
    localStorage.removeItem(CURRENT_USER_KEY);
    setState({
      user: null,
      isAuthenticated: false,
      token: null,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        loginWithProvider,
        register,
        getSocialProfile,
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