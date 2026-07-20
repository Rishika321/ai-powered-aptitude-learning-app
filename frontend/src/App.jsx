import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import { RequireAuth, RequireRole } from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Onboarding from "./pages/Onboarding";
import Landing from "./pages/Landing";
import Settings from "./pages/Settings";

import Dashboard from "./pages/student/Dashboard";
import Practice from "./pages/student/Practice";
import TestMode from "./pages/student/TestMode";
import Recommendations from "./pages/student/Recommendations";
import Analytics from "./pages/student/Analytics";
import Leaderboard from "./pages/student/Leaderboard";

import AdminDashboard from "./pages/admin/AdminDashboard";
import Topics from "./pages/admin/Topics";
import Questions from "./pages/admin/Questions";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import Users from "./pages/admin/Users";
import AiLogs from "./pages/admin/AiLogs";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route
        path="/onboarding"
        element={
          <RequireAuth>
            <Onboarding />
          </RequireAuth>
        }
      />

      <Route
        path="/app"
        element={
          <RequireAuth>
            <RequireRole role="student">
              <Layout variant="student" />
            </RequireRole>
          </RequireAuth>
        }
      >
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="practice" element={<Practice />} />
        <Route path="test" element={<TestMode />} />
        <Route path="recommendations" element={<Recommendations />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route
        path="/admin"
        element={
          <RequireAuth>
            <RequireRole role={["admin", "superadmin"]}>
              <Layout variant="admin" />
            </RequireRole>
          </RequireAuth>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="topics" element={<Topics />} />
        <Route path="questions" element={<Questions />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="users" element={<Users />} />
        <Route path="ai-logs" element={<AiLogs />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
