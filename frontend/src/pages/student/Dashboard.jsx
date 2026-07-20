import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { analyticsApi, attemptApi } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import MasteryDial from "../../components/MasteryDial";
import Spinner, { EmptyState } from "../../components/Spinner";

function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  return (
    d.toLocaleDateString(undefined, { day: "2-digit", month: "short" }) +
    " · " +
    d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
  );
}

export default function Dashboard() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [accuracy, setAccuracy] = useState(null);
  const [progress, setProgress] = useState([]);
  const [insights, setInsights] = useState(null);
  const [recentAttempts, setRecentAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile && profile.onboarding && !profile.onboarding.completed) {
      navigate("/onboarding");
    }
  }, [profile, navigate]);

  useEffect(() => {
    Promise.all([
      analyticsApi.accuracy(),
      analyticsApi.progress(),
      analyticsApi.insights(),
      attemptApi.history(5),
    ])
      .then(([acc, prog, ins, hist]) => {
        setAccuracy(acc.data);
        setProgress(prog.data);
        setInsights(ins.data);
        setRecentAttempts(hist.attempts || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner full />;

  const allSubtopics = progress.flatMap((t) => t.subtopics);
  const overallMastery = allSubtopics.length
    ? allSubtopics.reduce((s, x) => s + x.masteryScore, 0) / allSubtopics.length
    : 0;

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="eyebrow">Dashboard</div>
          <h1 style={{ fontSize: 27.5, marginTop: 4 }}>Hi {profile?.name?.split(" ")[0] || "there"}, ready to sharpen up?</h1>
        </div>
        <Link to="/app/practice" className="btn btn-primary">
          Start practicing
        </Link>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 16 }}>
        <div className="card" style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <MasteryDial value={overallMastery} label="Overall mastery" size={110} />
          <div>
            <div className="stat">{accuracy?.accuracy ?? 0}%</div>
            <div className="stat-label">Answer accuracy ({accuracy?.totalAttempts ?? 0} attempts)</div>
          </div>
        </div>
        <div className="card">
          <div className="card-title">Streak</div>
          <div className="stat" style={{ color: "var(--amber)" }}>
            {profile?.streak?.current ?? 0} days
          </div>
          <div className="stat-label" style={{ marginBottom: 12 }}>
            Longest streak: {profile?.streak?.longest ?? 0} days
          </div>
          <Link to="/app/practice" className="btn btn-ghost btn-sm">
            Start practice →
          </Link>
        </div>
        <div className="card">
          <div className="card-title">Daily goal</div>
          <div className="stat">{profile?.onboarding?.dailyGoalMinutes ?? 0} min</div>
          <div className="stat-label">Target exam: {profile?.onboarding?.examTarget || "—"}</div>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-title">Mastery by topic</div>
          {progress.length ? (
            progress.map((t) => (
              <div key={t.topic} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15.5, marginBottom: 6 }}>
                  <strong>{t.topic}</strong>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {t.subtopics.map((s) => (
                    <span
                      key={s.subtopic}
                      className={
                        "badge " +
                        (s.masteryScore >= 0.7 ? "badge-strong" : s.masteryScore >= 0.4 ? "badge-medium" : "badge-weak")
                      }
                      title={`${Math.round(s.masteryScore * 100)}% mastery`}
                    >
                      {s.subtopic} · {Math.round(s.masteryScore * 100)}%
                    </span>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <p className="muted" style={{ fontSize: 15.5 }}>
              No attempts yet — practice a few questions to see mastery build up here.
            </p>
          )}
        </div>

        <div className="card">
          <div className="card-title">AI learning insight</div>
          {insights && insights.totalAttempts ? (
            <>
              <p style={{ fontSize: 15.5 }}>
                Out of <strong>{insights.totalAttempts}</strong> attempts, <strong>{insights.wrongAttempts}</strong>{" "}
                were incorrect. Your weakest topic right now is <strong>{insights.weakTopic}</strong>
                {insights.commonErrorType ? (
                  <>
                    {" "}
                    and the most common mistake type is{" "}
                    <strong>{insights.commonErrorType.replace("_", " ").toLowerCase()}</strong>
                  </>
                ) : null}
                .
              </p>
              <p className="muted" style={{ fontSize: 15 }}>{insights.recommendation}</p>
              <Link to="/app/recommendations" className="btn btn-ghost btn-sm">
                View full study plan
              </Link>
            </>
          ) : (
            <EmptyState title="Not enough data yet" hint="Answer a few questions to unlock AI insights." />
          )}
        </div>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
          <div className="card-title" style={{ marginBottom: 0 }}>
            Last 5 assessments
          </div>
          <Link to="/app/test" className="btn btn-ghost btn-sm">
            Start a test →
          </Link>
        </div>
        {recentAttempts.length ? (
          <table className="data-table" style={{ marginTop: 10 }}>
            <thead>
              <tr>
                <th>Topic</th>
                <th>Subtopic</th>
                <th>Marks</th>
                <th>Date &amp; time</th>
              </tr>
            </thead>
            <tbody>
              {recentAttempts.map((a) => (
                <tr key={a._id}>
                  <td>{a.questionId?.topic?.name || "—"}</td>
                  <td>{a.questionId?.subtopic?.name || "—"}</td>
                  <td>
                    <span className={"badge " + (a.correct ? "badge-strong" : "badge-weak")}>
                      {a.correct ? "1/1" : "0/1"}
                    </span>
                  </td>
                  <td className="muted" style={{ fontSize: 14.5 }}>
                    {formatDateTime(a.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="muted" style={{ fontSize: 15.5, marginTop: 10 }}>
            No assessments yet — take a practice set or a timed test to see your recent activity here.
          </p>
        )}
      </div>
    </div>
  );
}
