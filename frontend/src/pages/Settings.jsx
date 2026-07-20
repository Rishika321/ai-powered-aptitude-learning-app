import { useState } from "react";
import { userApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import PasswordInput from "../components/PasswordInput";

const TABS = ["Profile", "Security", "Appearance", "Help & FAQ"];

export default function Settings() {
  const [tab, setTab] = useState("Profile");

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="eyebrow">Account</div>
          <h1 style={{ fontSize: 27.5, marginTop: 4 }}>Settings</h1>
        </div>
      </div>

      <div className="tabbar">
        {TABS.map((t) => (
          <button key={t} className={"tab" + (tab === t ? " active" : "")} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 560 }}>
        {tab === "Profile" && <ProfileTab />}
        {tab === "Security" && <SecurityTab />}
        {tab === "Appearance" && <AppearanceTab />}
        {tab === "Help & FAQ" && <HelpTab />}
      </div>
    </div>
  );
}

function ProfileTab() {
  const { profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.name || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await userApi.updateProfile({ name });
      await refreshProfile();
      setMessage("Name updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card">
      <div className="card-title">Profile</div>
      {error && <div className="error-banner">{error}</div>}
      {message && <div className="success-banner">{message}</div>}
      <form onSubmit={submit}>
        <div className="field">
          <label>Full name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="field">
          <label>Email</label>
          <input value={profile?.email || ""} disabled />
          <span className="muted" style={{ fontSize: 14 }}>
            Email can't be changed here yet.
          </span>
        </div>
        <div className="field">
          <label>Role</label>
          <input value={profile?.role || ""} disabled style={{ textTransform: "capitalize" }} />
        </div>
        <button className="btn btn-primary" disabled={busy}>
          {busy ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}

function SecurityTab() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (form.newPassword !== form.confirm) {
      setError("New password and confirmation don't match.");
      return;
    }
    setBusy(true);
    try {
      await userApi.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      setMessage("Password updated.");
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card">
      <div className="card-title">Change password</div>
      {error && <div className="error-banner">{error}</div>}
      {message && <div className="success-banner">{message}</div>}
      <form onSubmit={submit}>
        <div className="field">
          <label>Current password</label>
          <PasswordInput
            required
            value={form.currentPassword}
            onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
          />
        </div>
        <div className="field">
          <label>New password</label>
          <PasswordInput
            required
            minLength={6}
            value={form.newPassword}
            onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
          />
        </div>
        <div className="field">
          <label>Confirm new password</label>
          <PasswordInput
            required
            minLength={6}
            value={form.confirm}
            onChange={(e) => setForm({ ...form, confirm: e.target.value })}
          />
        </div>
        <button className="btn btn-primary" disabled={busy}>
          {busy ? "Updating…" : "Update password"}
        </button>
      </form>
      <p className="muted" style={{ fontSize: 14.5, marginTop: 14 }}>
        Forgot your current password instead?{" "}
        <a href="/forgot-password" style={{ color: "var(--indigo)", fontWeight: 600 }}>
          Reset it by email
        </a>
        .
      </p>
    </div>
  );
}

function AppearanceTab() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="card">
      <div className="card-title">Appearance</div>
      <div className="settings-row">
        <div>
          <div style={{ fontWeight: 600, fontSize: 16 }}>Dark mode</div>
          <div className="muted" style={{ fontSize: 14.5 }}>
            Switches the whole app to a dark palette. Saved to this browser.
          </div>
        </div>
        <button className={"toggle-switch" + (theme === "dark" ? " on" : "")} onClick={toggleTheme} aria-label="Toggle dark mode">
          <span className="knob" />
        </button>
      </div>
    </div>
  );
}

const FAQS = [
  {
    q: "Is QuizMania free to use?",
    a: "Yes — topic-wise practice, mock sets, and progress analytics are free for all students.",
  },
  {
    q: "How does the adaptive engine pick my next question?",
    a: "It weights roughly 60% weak subtopics, 30% medium, and 10% strong for retention, and resurfaces subtopics you got wrong after 1, 3, and 7 days.",
  },
  {
    q: "Why did my mastery score go down after one wrong answer?",
    a: "Mastery moves proportionally: a correct answer nudges it up toward 100%, a wrong one pulls it down toward 0%, faster when your current mastery is already high — so consistency matters more than any single question.",
  },
  {
    q: "Who reviews AI-generated questions before I see them?",
    a: "Every AI-generated question starts as a draft. An admin approves or rejects it before it appears in the practice bank.",
  },
  {
    q: "How do I report a wrong or confusing question?",
    a: "Use the feedback link in the question card, or email support with the topic and subtopic — admins can pull it from the bank from the Question bank tab.",
  },
];

function HelpTab() {
  return (
    <div className="card">
      <div className="card-title">Help center &amp; FAQ</div>
      {FAQS.map((f, i) => (
        <details key={i} className="faq-item">
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
      <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--line)" }}>
        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 4 }}>Still stuck?</div>
        <p className="muted" style={{ fontSize: 15.5 }}>
          Reach us at <strong>support@quizmania.app</strong> — include your registered email and, if it's
          about a specific question, the topic and subtopic so we can find it fast.
        </p>
      </div>
    </div>
  );
}
