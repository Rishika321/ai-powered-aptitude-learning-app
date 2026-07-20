import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const studentLinks = [
  { to: "/app/dashboard", label: "Dashboard" },
  { to: "/app/test", label: "Test" },
  { to: "/app/analytics", label: "Analytics" },
  { to: "/app/leaderboard", label: "Leaderboard" },
  { to: "/app/settings", label: "Settings" },
];

const adminLinks = [
  { to: "/admin/dashboard", label: "Overview" },
  { to: "/admin/topics", label: "Topics" },
  { to: "/admin/questions", label: "Question bank" },
  { to: "/admin/analytics", label: "Analytics" },
  { to: "/admin/users", label: "Users" },
  { to: "/admin/ai-logs", label: "AI audit log" },
  { to: "/admin/settings", label: "Settings" },
];

export default function Layout({ variant }) {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const links = variant === "admin" ? adminLinks : studentLinks;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <img src="/logo-icon.png" alt="QuizMania" className="brand-mark" />
          QuizMania
        </div>
        <div className="nav-section-label">{variant === "admin" ? "Admin console" : "Practice"}</div>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
          >
            {l.label}
          </NavLink>
        ))}
        <div className="nav-footer">
          <div style={{ padding: "0 12px 10px", fontSize: 15, color: "#c7cee2" }}>
            {profile?.name || "..."}
            <div style={{ fontSize: 12.5, color: "#7d87a8", fontFamily: "JetBrains Mono, monospace" }}>
              {profile?.role}
            </div>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            style={{ width: "100%", color: "#dfe4f2", borderColor: "rgba(255,255,255,0.2)" }}
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            Sign out
          </button>
        </div>
      </aside>
      <div className="main-area">
        <div className="page-shell">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
