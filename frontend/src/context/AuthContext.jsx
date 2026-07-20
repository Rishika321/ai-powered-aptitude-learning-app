import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { authApi, userApi } from "../api/client";

const AuthContext = createContext(null);

function decodeRole(token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.role || "student";
  } catch {
    return "student";
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("vertex_token"));
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    try {
      const res = await userApi.me();
      setProfile(res.data);
    } catch {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadProfile().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    localStorage.setItem("vertex_token", res.token);
    setToken(res.token);
    await loadProfile();
    return decodeRole(res.token);
  };

  const signup = async (payload) => authApi.signup(payload);

  const logout = () => {
    localStorage.removeItem("vertex_token");
    setToken(null);
    setProfile(null);
  };

  const role = profile?.role || (token ? decodeRole(token) : null);

  return (
    <AuthContext.Provider
      value={{ token, profile, role, loading, login, signup, logout, refreshProfile: loadProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
