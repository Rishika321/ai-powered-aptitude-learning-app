import { useEffect, useState } from "react";
import { analyticsApi } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import Spinner, { EmptyState } from "../../components/Spinner";

function scoreCircleClass(percent) {
  if (percent >= 70) return "score-circle score-circle-green";
  if (percent >= 40) return "score-circle score-circle-orange";
  return "score-circle score-circle-red";
}

function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  return (
    d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }) +
    " · " +
    d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
  );
}

export default function Leaderboard() {
  const { profile } = useAuth();
  const [rows, setRows] = useState([]);
  const [myScore, setMyScore] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([analyticsApi.leaderboard(), analyticsApi.accuracy()])
      .then(([lb, acc]) => {
        setRows(lb.data);
        setMyScore(acc.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner full />;

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="eyebrow">Leaderboard</div>
          <h1 style={{ fontSize: 27.5, marginTop: 4 }}>Top performers</h1>
        </div>
      </div>

      {/* ---- Your total score till now ---- */}
      <div className="card" style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 24, width: "100%" }}>
        <div className={scoreCircleClass(myScore?.accuracy ?? 0) + " score-circle-lg"}>
          {myScore?.totalMarks ?? 0}
          <span style={{ fontSize: 11, fontWeight: 500, opacity: 0.8 }}>marks</span>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 16.5 }}>Your total score till now</div>
          <div className="muted" style={{ fontSize: 15 }}>
            {myScore?.correctAttempts ?? 0} correct out of {myScore?.totalAttempts ?? 0} attempts ·{" "}
            {myScore?.accuracy ?? 0}% accuracy
          </div>
          <div className="muted" style={{ fontSize: 12.5, marginTop: 4 }}>
            Marks per correct answer — Easy: 2 · Medium: 3 · Hard: 5
          </div>
        </div>
      </div>

      <div className="card" style={{ width: "100%" }}>
        {rows.length ? (
          <table className="data-table" style={{ width: "100%" }}>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Attempts</th>
                <th>Accuracy</th>
                <th style={{ textAlign: "center" }}>Score</th>
                <th>Last attempt</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.userId} style={r.userId === profile?._id ? { background: "var(--indigo-soft)" } : undefined}>
                  <td className="muted" style={{ fontFamily: "JetBrains Mono, monospace" }}>
                    {i + 1}
                  </td>
                  <td>{r.name}</td>
                  <td>{r.attempts}</td>
                  <td>
                    <span
                      className={
                        "badge " + (r.accuracy >= 70 ? "badge-strong" : r.accuracy >= 40 ? "badge-medium" : "badge-weak")
                      }
                    >
                      {Math.round(r.accuracy)}%
                    </span>
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <div className={scoreCircleClass(r.accuracy) + " score-circle-sm"} style={{ margin: "0 auto" }}>
                      {r.score}
                    </div>
                  </td>
                  <td className="muted" style={{ fontSize: 14.5 }}>
                    {formatDateTime(r.lastAttemptAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState title="No ranked students yet" />
        )}
      </div>
    </div>
  );
}
