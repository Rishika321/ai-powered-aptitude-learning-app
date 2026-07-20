import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { userApi } from "../api/client";
import { useAuth } from "../context/AuthContext";

const TOPIC_OPTIONS = ["Quant", "Verbal", "Reasoning", "Data Interpretation", "General Knowledge"];

export default function Onboarding() {
  const { refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    grade: "",
    examTarget: "",
    dailyGoalMinutes: 30,
    strengths: [],
    weaknesses: [],
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const toggle = (field, value) => {
    setForm((f) => {
      const set = new Set(f[field]);
      set.has(value) ? set.delete(value) : set.add(value);
      return { ...f, [field]: Array.from(set) };
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await userApi.updateOnboarding(form);
      await refreshProfile();
      navigate("/app/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="center-screen">
      <div className="auth-card" style={{ maxWidth: 480 }}>
        <div style={{ textAlign: "center", marginBottom: 18 }}>
          <div className="eyebrow">Step 1 of 1</div>
          <h1 style={{ fontSize: 27.5, marginTop: 6 }}>Tell us how you study</h1>
          <p className="muted" style={{ fontSize: 15.5 }}>
            This calibrates your first practice set and mastery baseline.
          </p>
        </div>
        <div className="card">
          {error && <div className="error-banner">{error}</div>}
          <form onSubmit={submit}>
            <div className="field">
              <label>Current grade / level</label>
              <input
                value={form.grade}
                onChange={(e) => setForm({ ...form, grade: e.target.value })}
                placeholder="e.g. 12, Undergraduate"
              />
            </div>
            <div className="field">
              <label>Exam target</label>
              <input
                value={form.examTarget}
                onChange={(e) => setForm({ ...form, examTarget: e.target.value })}
                placeholder="e.g. CAT, GRE, Campus placement"
              />
            </div>
            <div className="field">
              <label>Daily goal (minutes)</label>
              <input
                type="number"
                min={5}
                max={240}
                value={form.dailyGoalMinutes}
                onChange={(e) => setForm({ ...form, dailyGoalMinutes: Number(e.target.value) })}
              />
            </div>
            <div className="field">
              <label>Where do you feel strong?</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {TOPIC_OPTIONS.map((t) => (
                  <Chip key={t} active={form.strengths.includes(t)} onClick={() => toggle("strengths", t)}>
                    {t}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="field">
              <label>Where do you want to improve?</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {TOPIC_OPTIONS.map((t) => (
                  <Chip key={t} active={form.weaknesses.includes(t)} onClick={() => toggle("weaknesses", t)}>
                    {t}
                  </Chip>
                ))}
              </div>
            </div>
            <button className="btn btn-primary" style={{ width: "100%" }} disabled={busy}>
              {busy ? "Saving…" : "Start practicing"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="badge"
      style={{
        cursor: "pointer",
        border: "1px solid " + (active ? "var(--indigo)" : "var(--line-strong)"),
        background: active ? "var(--indigo-soft)" : "#fff",
        color: active ? "var(--indigo)" : "var(--ink-soft)",
        padding: "7px 12px",
        fontFamily: "Inter, sans-serif",
        fontSize: 15,
      }}
    >
      {children}
    </button>
  );
}
