import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const role = await login(form.email, form.password);
      navigate(role === "student" ? "/app/dashboard" : "/admin/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-brandpane">
        <div className="auth-brand-mark">
          <img src="/logo-icon.png" alt="QuizMania" />
          QuizMania
        </div>
        <h2>Sharpen your mind with practice.</h2>
        <p>
          Adaptive aptitude practice that learns what you're weak at, gives you AI feedback on every miss, and keeps
          you moving with streaks, timed tests, and a live leaderboard.
        </p>
        <ul className="auth-brand-points">
          <li>Topic-wise practice with instant feedback</li>
          <li>Timed 5-question tests with full scorecards</li>
          <li>AI insights on your weak spots</li>
          <li>Streaks &amp; a leaderboard to keep you motivated</li>
        </ul>
      </div>
      <div className="auth-formpane">
        <div className="auth-card">
          <div style={{ marginBottom: 18 }}>
            <div className="eyebrow">QuizMania</div>
            <h1 style={{ fontSize: 30, marginTop: 6 }}>Welcome back</h1>
          </div>
          <div className="card">
            {error && <div className="error-banner">{error}</div>}
            <form onSubmit={submit}>
              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                />
              </div>
              <div className="field">
                <label>Password</label>
                <PasswordInput
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                />
              </div>
              <button className="btn btn-primary" style={{ width: "100%" }} disabled={busy}>
                {busy ? "Signing in…" : "Sign in"}
              </button>
            </form>
            <div style={{ marginTop: 14, fontSize: 15.5, display: "flex", justifyContent: "space-between" }}>
              <Link to="/forgot-password" className="muted">
                Forgot password?
              </Link>
              <Link to="/signup" style={{ color: "var(--indigo)", fontWeight: 600 }}>
                Create account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
