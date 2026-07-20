import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Spinner from "./Spinner";

export function RequireAuth({ children }) {
  const { token, loading } = useAuth();
  if (loading) return <Spinner full />;
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export function RequireRole({ role, children }) {
  const { profile, loading } = useAuth();
  if (loading) return <Spinner full />;
  const roles = Array.isArray(role) ? role : [role];
  if (!profile) return <Navigate to="/login" replace />;
  if (!roles.includes(profile.role)) {
    return <Navigate to={profile.role === "student" ? "/app/dashboard" : "/admin/dashboard"} replace />;
  }
  return children;
}
