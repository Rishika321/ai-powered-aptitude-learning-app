import { useState } from "react";
import { Link } from "react-router-dom";
import { authApi } from "../api/client";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const res = await authApi.forgotPassword(email);
      setMessage(res.message);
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
          <h1 style={{ fontSize: 27.5, marginTop: 6 }}>Reset your password</h1>
        </div>
        <div className="card">
          {error && <div className="error-banner">{error}</div>}
          {message && <div className="success-banner">{message}</div>}
          <form onSubmit={submit}>
            <div className="field">
              <label>Account email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <button className="btn btn-primary" style={{ width: "100%" }} disabled={busy}>
              {busy ? "Sending…" : "Send reset link"}
            </button>
          </form>
          <div style={{ marginTop: 14, fontSize: 15.5, textAlign: "center" }}>
            <Link to="/login" style={{ color: "var(--indigo)", fontWeight: 600 }}>
              Back to sign in
            </Link>
          </div>
          <div style={{ marginTop: 18, fontSize: 15, textAlign: "center" }}>
            Already have a token?{" "}
            <Link to="/reset-password" className="muted">
              Enter it here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
