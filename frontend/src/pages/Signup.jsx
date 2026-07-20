import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";

export default function Signup() {
  const { signup, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signup(form);
      const role = await login(form.email, form.password);
      navigate(role === "student" ? "/onboarding" : "/admin/dashboard");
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
          Join thousands of students building placement-ready aptitude skills with adaptive practice, AI feedback,
          and a study plan that adjusts to you every day.
        </p>
        <ul className="auth-brand-points">
          <li>Personalised onboarding &amp; daily goals</li>
          <li>Mastery tracking across every topic</li>
          <li>Timed tests with instant scorecards</li>
          <li>Free to get started</li>
        </ul>
      </div>
      <div className="auth-formpane">
        <div className="auth-card">
          <div style={{ marginBottom: 18 }}>
            <div className="eyebrow">QuizMania</div>
            <h1 style={{ fontSize: 30, marginTop: 6 }}>Create your account</h1>
          </div>
          <div className="card">
            {error && <div className="error-banner">{error}</div>}
            <form onSubmit={submit}>
              <div className="field">
                <label>Full name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Rishi Kumar"
                />
              </div>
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
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="At least 6 characters"
                />
              </div>
              <div className="field">
                <label>I am a</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="student">Student</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <button className="btn btn-primary" style={{ width: "100%" }} disabled={busy}>
                {busy ? "Creating account…" : "Create account"}
              </button>
            </form>
            <div style={{ marginTop: 14, fontSize: 15.5, textAlign: "center" }}>
              Already have an account?{" "}
              <Link to="/login" style={{ color: "var(--indigo)", fontWeight: 600 }}>
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
