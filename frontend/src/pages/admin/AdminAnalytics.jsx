import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { analyticsApi } from "../../api/client";
import Spinner, { EmptyState } from "../../components/Spinner";

export default function AdminAnalytics() {
  const [students, setStudents] = useState([]);
  const [topics, setTopics] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([analyticsApi.adminStudents(), analyticsApi.adminTopics(), analyticsApi.adminQuestions()])
      .then(([s, t, q]) => {
        setStudents(s.data);
        setTopics(t.data.map((x) => ({ ...x, accuracy: Math.round(x.accuracy) })));
        setQuestions(q.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner full />;

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="eyebrow">Admin console</div>
          <h1 style={{ fontSize: 27.5, marginTop: 4 }}>Cohort analytics</h1>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">Accuracy by topic (all students)</div>
        {topics.length ? (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={topics}>
              <CartesianGrid stroke="var(--line)" vertical={false} />
              <XAxis dataKey="topic" fontSize={11} stroke="var(--ink-soft)" />
              <YAxis fontSize={11} stroke="var(--ink-soft)" domain={[0, 100]} />
              <Tooltip contentStyle={{ fontSize: 14, borderRadius: 8 }} />
              <Bar dataKey="accuracy" fill="#1e8e6b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyState title="No attempt data yet" />
        )}
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-title">Student performance</div>
          {students.length ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Attempts</th>
                  <th>Accuracy</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => (
                  <tr key={i}>
                    <td>
                      {s.name}
                      <div className="muted" style={{ fontSize: 12.5 }}>{s.email}</div>
                    </td>
                    <td>{s.attempts}</td>
                    <td>
                      <span
                        className={
                          "badge " + (s.accuracy >= 70 ? "badge-strong" : s.accuracy >= 40 ? "badge-medium" : "badge-weak")
                        }
                      >
                        {s.accuracy}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <EmptyState title="No students yet" />
          )}
        </div>

        <div className="card">
          <div className="card-title">Hardest questions (lowest accuracy)</div>
          {questions.length ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Question</th>
                  <th>Attempts</th>
                  <th>Accuracy</th>
                </tr>
              </thead>
              <tbody>
                {questions.slice(0, 8).map((q, i) => (
                  <tr key={i}>
                    <td style={{ maxWidth: 260 }}>{q.questionText}</td>
                    <td>{q.attempts}</td>
                    <td>
                      <span className={"badge " + (q.accuracy >= 50 ? "badge-medium" : "badge-weak")}>
                        {Math.round(q.accuracy)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <EmptyState title="No question attempts yet" />
          )}
        </div>
      </div>
    </div>
  );
}
