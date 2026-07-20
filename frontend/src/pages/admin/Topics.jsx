import { useEffect, useState } from "react";
import { topicApi } from "../../api/client";
import Spinner, { EmptyState } from "../../components/Spinner";

export default function Topics() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newTopic, setNewTopic] = useState({ name: "", description: "" });
  const [expanded, setExpanded] = useState(null);
  const [subtopicsByTopic, setSubtopicsByTopic] = useState({});
  const [newSubtopic, setNewSubtopic] = useState({ name: "", description: "" });

  const loadTopics = () => {
    setLoading(true);
    topicApi
      .list()
      .then((r) => setTopics(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(loadTopics, []);

  const toggleExpand = async (topicId) => {
    if (expanded === topicId) {
      setExpanded(null);
      return;
    }
    setExpanded(topicId);
    if (!subtopicsByTopic[topicId]) {
      const r = await topicApi.listSubtopics(topicId);
      setSubtopicsByTopic((m) => ({ ...m, [topicId]: r.data }));
    }
  };

  const createTopic = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await topicApi.create(newTopic);
      setNewTopic({ name: "", description: "" });
      loadTopics();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeTopic = async (topicId) => {
    setError("");
    try {
      await topicApi.remove(topicId);
      loadTopics();
    } catch (err) {
      setError(err.message);
    }
  };

  const createSubtopic = async (topicId) => {
    setError("");
    try {
      await topicApi.createSubtopic(topicId, newSubtopic);
      setNewSubtopic({ name: "", description: "" });
      const r = await topicApi.listSubtopics(topicId);
      setSubtopicsByTopic((m) => ({ ...m, [topicId]: r.data }));
    } catch (err) {
      setError(err.message);
    }
  };

  const removeSubtopic = async (topicId, subtopicId) => {
    setError("");
    try {
      await topicApi.removeSubtopic(topicId, subtopicId);
      const r = await topicApi.listSubtopics(topicId);
      setSubtopicsByTopic((m) => ({ ...m, [topicId]: r.data }));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <Spinner full />;

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="eyebrow">Content management</div>
          <h1 style={{ fontSize: 27.5, marginTop: 4 }}>Topics &amp; subtopics</h1>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="grid" style={{ gridTemplateColumns: "1fr 320px", gap: 16, alignItems: "start" }}>
        <div>
          {topics.length ? (
            topics.map((t) => (
              <div className="card" key={t._id} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <strong>{t.name}</strong>
                    {t.description && <div className="muted" style={{ fontSize: 14.5 }}>{t.description}</div>}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => toggleExpand(t._id)}>
                      {expanded === t._id ? "Hide subtopics" : "Manage subtopics"}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => removeTopic(t._id)}>
                      Delete
                    </button>
                  </div>
                </div>

                {expanded === t._id && (
                  <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--line)" }}>
                    {(subtopicsByTopic[t._id] || []).map((s) => (
                      <div
                        key={s._id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          padding: "6px 0",
                          fontSize: 15.5,
                        }}
                      >
                        <span>{s.name}</span>
                        <button className="btn btn-danger btn-sm" onClick={() => removeSubtopic(t._id, s._id)}>
                          Remove
                        </button>
                      </div>
                    ))}
                    {!(subtopicsByTopic[t._id] || []).length && (
                      <p className="muted" style={{ fontSize: 15 }}>
                        No subtopics yet.
                      </p>
                    )}
                    <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                      <input
                        placeholder="New subtopic name"
                        value={newSubtopic.name}
                        onChange={(e) => setNewSubtopic({ ...newSubtopic, name: e.target.value })}
                        style={{
                          flex: 1,
                          border: "1px solid var(--line-strong)",
                          borderRadius: 8,
                          padding: "8px 10px",
                          fontSize: 15.5,
                        }}
                      />
                      <button className="btn btn-primary btn-sm" onClick={() => createSubtopic(t._id)}>
                        Add
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <EmptyState title="No topics yet" hint="Create your first topic on the right." />
          )}
        </div>

        <div className="card">
          <div className="card-title">New topic</div>
          <form onSubmit={createTopic}>
            <div className="field">
              <label>Name</label>
              <input
                required
                value={newTopic.name}
                onChange={(e) => setNewTopic({ ...newTopic, name: e.target.value })}
                placeholder="Quantitative Aptitude"
              />
            </div>
            <div className="field">
              <label>Description</label>
              <textarea
                rows={3}
                value={newTopic.description}
                onChange={(e) => setNewTopic({ ...newTopic, description: e.target.value })}
                placeholder="Optional"
              />
            </div>
            <button className="btn btn-primary" style={{ width: "100%" }}>
              Create topic
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
