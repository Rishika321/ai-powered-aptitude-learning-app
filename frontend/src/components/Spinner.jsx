export default function Spinner({ full }) {
  const content = (
    <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--ink-soft)", fontSize: 15.5 }}>
      <svg width="16" height="16" viewBox="0 0 16 16" style={{ animation: "spin 0.8s linear infinite" }}>
        <circle cx="8" cy="8" r="6" fill="none" stroke="var(--line-strong)" strokeWidth="2" />
        <path d="M8 2a6 6 0 0 1 6 6" fill="none" stroke="var(--indigo)" strokeWidth="2" strokeLinecap="round" />
      </svg>
      Loading
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
  if (full) {
    return <div className="center-screen">{content}</div>;
  }
  return content;
}

export function EmptyState({ title, hint }) {
  return (
    <div className="card" style={{ textAlign: "center", padding: "36px 20px" }}>
      <div className="card-title" style={{ marginBottom: 6 }}>
        {title}
      </div>
      {hint && <div className="muted" style={{ fontSize: 15.5 }}>{hint}</div>}
    </div>
  );
}
