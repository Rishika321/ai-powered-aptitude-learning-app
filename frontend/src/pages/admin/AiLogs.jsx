import { useEffect, useState } from "react";
import { adminApi } from "../../api/client";
import Spinner, { EmptyState } from "../../components/Spinner";

export default function AiLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [promptType, setPromptType] = useState("");
  const [status, setStatus] = useState("");

  const load = () => {
    setLoading(true);
    adminApi
      .aiLogs({ promptType: promptType || undefined, status: status || undefined, limit: 100 })
      .then((r) => setLogs(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, [promptType, status]);

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="eyebrow">Safety &amp; audit</div>
          <h1 style={{ fontSize: 27.5, marginTop: 4 }}>AI prompt/response log</h1>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <select value={promptType} onChange={(e) => setPromptType(e.target.value)}>
            <option value="">All prompt types</option>
            <option value="GENERATE_QUESTION">Generate question</option>
            <option value="EVALUATE_ANSWER">Evaluate answer</option>
            <option value="STUDY_PLAN">Study plan</option>
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            <option value="SUCCESS">Success</option>
            <option value="AI_ERROR">AI error</option>
            <option value="INVALID_JSON">Invalid JSON</option>
            <option value="VALIDATION_FAILED">Validation failed</option>
          </select>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <Spinner />
        ) : logs.length ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>When</th>
                <th>User</th>
                <th>Type</th>
                <th>Version</th>
                <th>Status</th>
                <th>Duration</th>
                <th>Input</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l._id}>
                  <td className="muted" style={{ fontSize: 14 }}>
                    {new Date(l.createdAt).toLocaleString()}
                  </td>
                  <td>{l.userId?.name || "—"}</td>
                  <td>{l.promptType}</td>
                  <td className="muted">{l.promptVersion}</td>
                  <td>
                    <span className={"badge " + (l.status === "SUCCESS" ? "badge-approved" : "badge-rejected")}>
                      {l.status}
                    </span>
                  </td>
                  <td>{l.durationMs}ms</td>
                  <td className="muted" style={{ fontSize: 14, maxWidth: 220 }}>
                    {l.inputSummary}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState title="No AI activity logged yet" />
        )}
      </div>
    </div>
  );
}
