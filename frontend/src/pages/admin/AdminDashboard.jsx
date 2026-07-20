import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { analyticsApi, questionApi, topicApi } from "../../api/client";
import Spinner from "../../components/Spinner";

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [draftCount, setDraftCount] = useState(0);
  const [topicCount, setTopicCount] = useState(0);
  const [approvedCount, setApprovedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([analyticsApi.adminOverview(), questionApi.listDrafts(), questionApi.listApproved(), topicApi.list()])
      .then(([o, d, a, t]) => {
        setOverview(o.data);
        setDraftCount(d.count);
        setApprovedCount(a.count);
        setTopicCount(t.data.length);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner full />;

  const checklist = [
    { done: topicCount > 0, label: "Create at least one topic", to: "/admin/topics", cta: "Add a topic" },
    { done: draftCount + approvedCount > 0, label: "Generate your first AI question", to: "/admin/questions", cta: "Generate" },
    { done: approvedCount > 0, label: "Approve a draft so students can practice it", to: "/admin/questions", cta: "Review drafts" },
    { done: (overview?.totalUsers ?? 0) > 1, label: "Invite a student to sign up", to: "/admin/users", cta: "View users" },
  ];
  const isFreshInstall = topicCount === 0 || approvedCount === 0;

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="eyebrow">Admin console</div>
          <h1 style={{ fontSize: 27.5, marginTop: 4 }}>Platform overview</h1>
        </div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="stat">{overview?.totalUsers ?? 0}</div>
          <div className="stat-label">Total users</div>
        </div>
        <div className="card">
          <div className="stat">{overview?.totalAttempts ?? 0}</div>
          <div className="stat-label">Total attempts logged</div>
        </div>
        <div className="card">
          <div className="stat">{overview?.averageAccuracy ?? 0}%</div>
          <div className="stat-label">Platform-wide accuracy</div>
        </div>
        <div className="card">
          <div className="stat">{overview?.activeUsersLast7Days ?? 0}</div>
          <div className="stat-label">Active users, last 7 days</div>
        </div>
        <div className="card" style={{ borderColor: draftCount ? "var(--amber)" : undefined }}>
          <div className="stat" style={{ color: draftCount ? "var(--amber)" : undefined }}>
            {draftCount}
          </div>
          <div className="stat-label">Drafts awaiting review</div>
          <Link to="/admin/questions" className="btn btn-ghost btn-sm" style={{ marginTop: 10 }}>
            Review now
          </Link>
        </div>
      </div>

      {isFreshInstall && (
        <div className="card" style={{ maxWidth: 480 }}>
          <div className="card-title">Getting started</div>
          {checklist.map((c, i) => (
            <div key={i} className="settings-row">
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 15.5 }}>
                <span
                  className={"badge " + (c.done ? "badge-approved" : "badge-draft")}
                  style={{ width: 18, height: 18, borderRadius: "50%", justifyContent: "center", padding: 0 }}
                >
                  {c.done ? "✓" : i + 1}
                </span>
                <span style={{ textDecoration: c.done ? "line-through" : "none", color: c.done ? "var(--ink-soft)" : "var(--ink)" }}>
                  {c.label}
                </span>
              </div>
              {!c.done && (
                <Link to={c.to} className="btn btn-ghost btn-sm">
                  {c.cta}
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
