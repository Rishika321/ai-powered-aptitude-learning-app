import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { analyticsApi } from "../../api/client";
import Spinner, { EmptyState } from "../../components/Spinner";

export default function Analytics() {
  const [accuracy, setAccuracy] = useState(null);
  const [topics, setTopics] = useState([]);
  const [weak, setWeak] = useState([]);
  const [time, setTime] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([analyticsApi.accuracy(), analyticsApi.topics(), analyticsApi.weakSubtopics(), analyticsApi.time()])
      .then(([a, t, w, tm]) => {
        setAccuracy(a.data);
        setTopics(t.data);
        setWeak(w.data);
        setTime(tm.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner full />;

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="eyebrow">Analytics</div>
          <h1 style={{ fontSize: 27.5, marginTop: 4 }}>Your performance</h1>
        </div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="stat">{accuracy?.accuracy ?? 0}%</div>
          <div className="stat-label">Overall accuracy</div>
        </div>
        <div className="card">
          <div className="stat">{accuracy?.totalAttempts ?? 0}</div>
          <div className="stat-label">Total attempts</div>
        </div>
        <div className="card">
          <div className="stat">{time?.averageTimePerQuestion ?? 0}s</div>
          <div className="stat-label">Avg. time per question (fastest {time?.fastest ?? 0}s, slowest {time?.slowest ?? 0}s)</div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-title">Accuracy by topic</div>
          {topics.length ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={topics}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="topic" fontSize={11} stroke="var(--ink-soft)" />
                <YAxis fontSize={11} stroke="var(--ink-soft)" domain={[0, 100]} />
                <Tooltip contentStyle={{ fontSize: 14, borderRadius: 8 }} />
                <Bar dataKey="accuracy" fill="#4457d0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState title="No attempts yet" />
          )}
        </div>

        <div className="card">
          <div className="card-title">Weak subtopics</div>
          {weak.length ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Topic</th>
                  <th>Subtopic</th>
                  <th>Mastery</th>
                </tr>
              </thead>
              <tbody>
                {weak.map((w, i) => (
                  <tr key={i}>
                    <td>{w.topic}</td>
                    <td>{w.subtopic}</td>
                    <td>
                      <span className="badge badge-weak">{Math.round(w.masteryScore * 100)}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <EmptyState title="No weak subtopics" hint="Nice — keep up the consistent practice." />
          )}
        </div>
      </div>
    </div>
  );
}
