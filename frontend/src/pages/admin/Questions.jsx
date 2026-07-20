import { useEffect, useState } from "react";
import { aiApi, questionApi, topicApi } from "../../api/client";
import Spinner, { EmptyState } from "../../components/Spinner";

export default function Questions() {
  const [tab, setTab] = useState("drafts");
  const [drafts, setDrafts] = useState([]);
  const [approved, setApproved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const [topics, setTopics] = useState([]);
  const [subtopics, setSubtopics] = useState([]);
  const [genForm, setGenForm] = useState({ topicId: "", subtopicId: "", difficulty: 2, answerType: "MCQ" });
  const [genCount, setGenCount] = useState(10);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");
  const [genMessage, setGenMessage] = useState("");
  const [genProgress, setGenProgress] = useState(null); // { done, total, newCount, cachedCount }

  const loadQuestions = () => {
    setLoading(true);
    Promise.all([questionApi.listDrafts(), questionApi.listApproved()])
      .then(([d, a]) => {
        setDrafts(d.data);
        setApproved(a.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadQuestions();
    topicApi.list().then((r) => setTopics(r.data));
  }, []);

  useEffect(() => {
    if (!genForm.topicId) {
      setSubtopics([]);
      return;
    }
    topicApi.listSubtopics(genForm.topicId).then((r) => setSubtopics(r.data));
  }, [genForm.topicId]);

  const loadDraftsOnly = () => {
    questionApi.listDrafts().then((d) => setDrafts(d.data));
  };

  const act = async (fn, id) => {
    setError("");
    setBusyId(id);
    try {
      const res = await fn(id);
      // Approving moves a question out of drafts and into approved; everything
      // else (reject/delete) only changes the drafts list.
      if (fn === questionApi.approve) {
        setDrafts((prev) => prev.filter((q) => q._id !== id));
        setApproved((prev) => [res.data, ...prev]);
      } else {
        loadDraftsOnly();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const generate = async (e) => {
    e.preventDefault();
    setGenError("");
    setGenMessage("");
    setGenerating(true);

    const total = Math.min(Math.max(Number(genCount) || 1, 1), 20);
    setGenProgress({ done: 0, total, newCount: 0, cachedCount: 0 });

    let newCount = 0;
    let cachedCount = 0;
    let stoppedEarly = null;

    // The AI endpoint only creates one draft per call, so "generate N at once"
    // fires N calls back-to-back (not in parallel — that would trip the AI
    // rate limiter). We stop early and report what happened if a call fails.
    for (let i = 0; i < total; i++) {
      try {
        // First call keeps cache protection (guards accidental double-clicks);
        // every call after that forces a fresh draft so a "generate 10" batch
        // doesn't just get the same cached question handed back 10 times.
        const res = await aiApi.generateQuestion({ ...genForm, forceNew: i > 0 });
        if (res.cached) cachedCount++;
        else newCount++;
      } catch (err) {
        if (err?.response?.status === 429) {
          const resetSeconds = Number(err.response.headers?.["ratelimit-reset"]);
          const wait = Number.isFinite(resetSeconds) && resetSeconds > 0 ? Math.ceil(resetSeconds / 60) : null;
          stoppedEarly = wait ? `${err.message} (about ${wait} min left in this window)` : err.message;
        } else {
          stoppedEarly = err.message;
        }
        break;
      }
      setGenProgress({ done: i + 1, total, newCount, cachedCount });
      loadDraftsOnly();
    }

    const summary = `${newCount} new draft${newCount === 1 ? "" : "s"} created` +
      (cachedCount ? `, ${cachedCount} reused from cache` : "") + ".";
    if (stoppedEarly) {
      setGenError(`Stopped after ${newCount + cachedCount}/${total}: ${stoppedEarly}`);
    }
    if (newCount + cachedCount > 0) setGenMessage(summary);

    loadDraftsOnly();
    setGenProgress(null);
    setGenerating(false);
  };

  const approveAllDrafts = async () => {
    if (!drafts.length) return;
    setError("");
    setBusyId("bulk-approve");
    try {
      for (const q of drafts) {
        const res = await questionApi.approve(q._id);
        setApproved((prev) => [res.data, ...prev]);
      }
      setDrafts([]);
    } catch (err) {
      setError(err.message);
      loadDraftsOnly();
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner full />;

  const list = tab === "drafts" ? drafts : approved;

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="eyebrow">Content management</div>
          <h1 style={{ fontSize: 27.5, marginTop: 4 }}>Question bank</h1>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1fr 320px", gap: 16, alignItems: "start" }}>
        <div>
          <div className="tabbar" style={{ justifyContent: "space-between" }}>
            <div style={{ display: "flex" }}>
              <button className={"tab" + (tab === "drafts" ? " active" : "")} onClick={() => setTab("drafts")}>
                Drafts ({drafts.length})
              </button>
              <button className={"tab" + (tab === "approved" ? " active" : "")} onClick={() => setTab("approved")}>
                Approved ({approved.length})
              </button>
            </div>
            {tab === "drafts" && drafts.length > 0 && (
              <button
                className="btn btn-success btn-sm"
                disabled={busyId === "bulk-approve"}
                onClick={approveAllDrafts}
                style={{ alignSelf: "center", marginRight: 4 }}
              >
                {busyId === "bulk-approve" ? "Approving…" : `Approve all (${drafts.length})`}
              </button>
            )}
          </div>

          {error && <div className="error-banner">{error}</div>}

          {list.length ? (
            list.map((q) => (
              <div className="card" key={q._id} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <div>
                    <div className="eyebrow" style={{ marginBottom: 4 }}>
                      {q.topic?.name} · {q.subtopic?.name} · Difficulty {q.difficulty} · {q.source}
                    </div>
                    <p style={{ margin: "0 0 6px", fontSize: 16 }}>{q.questionText}</p>
                    {q.options && (
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 15 }} className="muted">
                        {Object.entries(q.options).map(([k, v]) => (
                          <li key={k} style={{ fontWeight: k === q.correctAnswer ? 700 : 400 }}>
                            {k}. {v}
                          </li>
                        ))}
                      </ul>
                    )}
                    {!q.options && (
                      <p className="muted" style={{ fontSize: 15 }}>
                        Correct answer: {q.correctAnswer}
                      </p>
                    )}
                  </div>
                  <span
                    className={
                      "badge " +
                      (q.status === "approved" ? "badge-approved" : q.status === "rejected" ? "badge-rejected" : "badge-draft")
                    }
                    style={{ height: "fit-content", flexShrink: 0 }}
                  >
                    {q.status}
                  </span>
                </div>
                {tab === "drafts" && (
                  <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                    <button
                      className="btn btn-success btn-sm"
                      disabled={busyId === q._id}
                      onClick={() => act(questionApi.approve, q._id)}
                    >
                      Approve
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      disabled={busyId === q._id}
                      onClick={() => act(questionApi.reject, q._id)}
                    >
                      Reject
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      disabled={busyId === q._id}
                      onClick={() => act(questionApi.remove, q._id)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))
          ) : (
            <EmptyState title={`No ${tab} questions`} hint={tab === "drafts" ? "Generate one on the right." : undefined} />
          )}
        </div>

        <div className="card">
          <div className="card-title">Generate AI draft</div>
          {genError && <div className="error-banner">{genError}</div>}
          {genMessage && <div className="success-banner">{genMessage}</div>}
          <form onSubmit={generate}>
            <div className="field">
              <label>Topic</label>
              <select
                required
                value={genForm.topicId}
                onChange={(e) => setGenForm({ ...genForm, topicId: e.target.value, subtopicId: "" })}
              >
                <option value="">Select topic</option>
                {topics.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Subtopic</label>
              <select
                required
                disabled={!genForm.topicId}
                value={genForm.subtopicId}
                onChange={(e) => setGenForm({ ...genForm, subtopicId: e.target.value })}
              >
                <option value="">Select subtopic</option>
                {subtopics.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Difficulty (1–5)</label>
              <input
                type="number"
                min={1}
                max={5}
                value={genForm.difficulty}
                onChange={(e) => setGenForm({ ...genForm, difficulty: Number(e.target.value) })}
              />
            </div>
            <div className="field">
              <label>Answer type</label>
              <select
                value={genForm.answerType}
                onChange={(e) => setGenForm({ ...genForm, answerType: e.target.value })}
              >
                <option value="MCQ">MCQ</option>
                <option value="NUMERIC">Numeric</option>
              </select>
            </div>
            <div className="field">
              <label>How many</label>
              <input
                type="number"
                min={1}
                max={20}
                value={genCount}
                onChange={(e) => setGenCount(e.target.value)}
              />
              <span className="muted" style={{ fontSize: 14 }}>
                Fires one AI call per question (max 20), so the app's approved bank fills up faster.
              </span>
            </div>
            {generating && genProgress && (
              <div style={{ marginBottom: 10 }}>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${(genProgress.done / genProgress.total) * 100}%` }}
                  />
                </div>
                <span className="muted" style={{ fontSize: 14 }}>
                  {genProgress.done}/{genProgress.total} generated
                </span>
              </div>
            )}
            <button className="btn btn-primary" style={{ width: "100%" }} disabled={generating}>
              {generating
                ? `Generating ${genProgress ? `${genProgress.done}/${genProgress.total}` : "…"}`
                : Number(genCount) > 1
                ? `Generate ${genCount} with AI`
                : "Generate with AI"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
