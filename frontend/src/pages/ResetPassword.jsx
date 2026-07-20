import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "../api/client";
import PasswordInput from "../components/PasswordInput";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ token: params.get("token") || "", newPassword: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await authApi.resetPassword(form);
      setMessage(res.message);
      setTimeout(() => navigate("/login"), 1400);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="center-screen">
      <div className="auth-card">
        <div style={{ textAlign: "center", marginBottom: 18 }}>
          <img src="/logo-icon.png" alt="QuizMania" style={{ width: 56, height: 56, borderRadius: 14, marginBottom: 10 }} />
          <div className="eyebrow">QuizMania</div>
          <h1 style={{ fontSize: 27.5, marginTop: 6 }}>Set a new password</h1>
        </div>
        <div className="card">
          {error && <div className="error-banner">{error}</div>}
          {message && <div className="success-banner">{message}</div>}
          <form onSubmit={submit}>
            <div className="field">
              <label>Reset token</label>
              <input
                required
                value={form.token}
                onChange={(e) => setForm({ ...form, token: e.target.value })}
                placeholder="Paste the token from your email"
              />
            </div>
            <div className="field">
              <label>New password</label>
              <PasswordInput
                required
                minLength={6}
                value={form.newPassword}
                onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                placeholder="At least 6 characters"
              />
            </div>
            <button className="btn btn-primary" style={{ width: "100%" }} disabled={busy}>
              {busy ? "Resetting…" : "Reset password"}
            </button>
          </form>
          <div style={{ marginTop: 14, fontSize: 15.5, textAlign: "center" }}>
            <Link to="/login" style={{ color: "var(--indigo)", fontWeight: 600 }}>
              Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
