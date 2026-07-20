import { useEffect, useMemo, useState } from "react";
import { questionApi, topicApi } from "../../api/client";
import QuestionCard from "../../components/QuestionCard";
import Spinner, { EmptyState } from "../../components/Spinner";

export default function Practice() {
  const [topics, setTopics] = useState([]);
  const [subtopicsByTopic, setSubtopicsByTopic] = useState({}); // { [topicId]: Subtopic[] }
  const [selectedTopic, setSelectedTopic] = useState("");
  const [selectedSubtopic, setSelectedSubtopic] = useState("");
  const [allQuestions, setAllQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [sessionScore, setSessionScore] = useState({ correct: 0, total: 0 });
  const [started, setStarted] = useState(false);

  // Initial load: topics + approved questions
  useEffect(() => {
    Promise.all([topicApi.list(), questionApi.listApproved()])
      .then(([t, q]) => {
        setTopics(t.data);
        setAllQuestions(q.data);
      })
      .finally(() => setLoading(false));
  }, []);

  // Fetch subtopics for EVERY topic (for the sidebar and the picker), not just the selected one
  useEffect(() => {
    if (!topics.length) return;
    Promise.all(topics.map((t) => topicApi.listSubtopics(t._id).then((r) => [t._id, r.data]))).then((pairs) => {
      const map = {};
      pairs.forEach(([id, subs]) => {
        map[id] = subs;
      });
      setSubtopicsByTopic(map);
    });
  }, [topics]);

  const queue = useMemo(() => {
    return allQuestions.filter((q) => {
      // String() guards against any type mismatch between populated ObjectIds
      // and the string values coming from the <select>, which was letting
      // questions from the wrong topic slip into a filtered set.
      if (selectedTopic && String(q.topic?._id) !== String(selectedTopic)) return false;
      if (selectedSubtopic && String(q.subtopic?._id) !== String(selectedSubtopic)) return false;
      return true;
    });
  }, [allQuestions, selectedTopic, selectedSubtopic]);

  // Count of approved questions per topic / subtopic, for badges in the sidebar
  const countsByTopic = useMemo(() => {
    const counts = {};
    allQuestions.forEach((q) => {
      const tid = q.topic?._id;
      if (!tid) return;
      counts[tid] = counts[tid] || { total: 0, subtopics: {} };
      counts[tid].total += 1;
      const sid = q.subtopic?._id;
      if (sid) {
        counts[tid].subtopics[sid] = (counts[tid].subtopics[sid] || 0) + 1;
      }
    });
    return counts;
  }, [allQuestions]);

  if (loading) return <Spinner full />;

  const current = queue[index];

  const handleNext = (result) => {
    setSessionScore((s) => ({ correct: s.correct + (result.correct ? 1 : 0), total: s.total + 1 }));
    setIndex((i) => (i + 1 < queue.length ? i + 1 : i));
  };

  const selectTopic = (topicId) => {
    setSelectedTopic(topicId);
    setSelectedSubtopic("");
    setStarted(false);
  };

  const selectSubtopic = (topicId, subtopicId) => {
    setSelectedTopic(topicId);
    setSelectedSubtopic(subtopicId === selectedSubtopic ? "" : subtopicId);
    setStarted(false);
  };

  const clearFilters = () => {
    setSelectedTopic("");
    setSelectedSubtopic("");
    setStarted(false);
  };

  const activeTopicName = topics.find((t) => t._id === selectedTopic)?.name;
  const activeSubtopicName = subtopicsByTopic[selectedTopic]?.find((s) => s._id === selectedSubtopic)?.name;

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="eyebrow">Practice</div>
          <h1 style={{ fontSize: 27.5, marginTop: 4 }}>Topic-wise practice</h1>
        </div>
        {started && (
          <div className="stat" style={{ fontSize: 18.5 }}>
            {sessionScore.correct}/{sessionScore.total} correct this session
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
        {/* ---- Main column ---- */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {!started ? (
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
                <div className="card-title" style={{ marginBottom: 0 }}>
                  Choose what to practice
                </div>
                {(selectedTopic || selectedSubtopic) && (
                  <span className="eyebrow" style={{ color: "var(--indigo)" }}>
                    {activeTopicName}
                    {activeSubtopicName ? ` · ${activeSubtopicName}` : ""}
                  </span>
                )}
              </div>

              <div className="grid grid-2" style={{ marginTop: 14 }}>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Topic</label>
                  <select
                    value={selectedTopic}
                    onChange={(e) => {
                      setSelectedTopic(e.target.value);
                      setSelectedSubtopic("");
                    }}
                  >
                    <option value="">All topics (mixed set)</option>
                    {topics.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Subtopic</label>
                  <select
                    disabled={!selectedTopic}
                    value={selectedSubtopic}
                    onChange={(e) => setSelectedSubtopic(e.target.value)}
                  >
                    <option value="">All subtopics</option>
                    {(subtopicsByTopic[selectedTopic] || []).map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedTopic && (subtopicsByTopic[selectedTopic] || []).length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
                  {subtopicsByTopic[selectedTopic].map((s) => {
                    const active = selectedSubtopic === s._id;
                    const count = countsByTopic[selectedTopic]?.subtopics[s._id] || 0;
                    return (
                      <button
                        key={s._id}
                        type="button"
                        onClick={() => selectSubtopic(selectedTopic, s._id)}
                        className="badge"
                        style={{
                          cursor: "pointer",
                          fontFamily: "Inter, sans-serif",
                          fontSize: 15,
                          padding: "7px 12px",
                          border: "1px solid " + (active ? "var(--indigo)" : "var(--line-strong)"),
                          background: active ? "var(--indigo-soft)" : "var(--surface)",
                          color: active ? "var(--indigo)" : "var(--ink-soft)",
                        }}
                      >
                        {s.name}
                        <span style={{ opacity: 0.7 }}> · {count}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: 22,
                  paddingTop: 18,
                  borderTop: "1px solid var(--line)",
                }}
              >
                <div>
                  <span className="stat" style={{ fontSize: 25.5 }}>
                    {queue.length}
                  </span>
                  <span className="muted" style={{ fontSize: 15.5, marginLeft: 8 }}>
                    approved question{queue.length === 1 ? "" : "s"} match this filter
                  </span>
                </div>
                <button
                  className="btn btn-primary"
                  disabled={!queue.length}
                  onClick={() => {
                    setIndex(0);
                    setSessionScore({ correct: 0, total: 0 });
                    setStarted(true);
                  }}
                >
                  Begin practice set →
                </button>
              </div>
            </div>
          ) : current ? (
            <div>
              <div className="muted" style={{ fontSize: 14.5, marginBottom: 8 }}>
                Question {index + 1} of {queue.length}
              </div>
              <QuestionCard question={current} onNext={handleNext} />

              {/* Attempted count, shown below the question */}
              <div
                className="muted"
                style={{
                  fontSize: 15,
                  marginTop: 10,
                  padding: "8px 12px",
                  background: "var(--surface)",
                  border: "1px solid var(--line)",
                  borderRadius: 8,
                  display: "inline-block",
                }}
              >
                Attempted: {sessionScore.total} / {queue.length}
                {sessionScore.total > 0 && <> &middot; {sessionScore.correct} correct</>}
              </div>

              <div>
                <button className="btn btn-ghost btn-sm" style={{ marginTop: 14 }} onClick={() => setStarted(false)}>
                  ← Change filters
                </button>
              </div>
            </div>
          ) : (
            <EmptyState
              title="Set complete"
              hint={`You scored ${sessionScore.correct}/${sessionScore.total}. Start a new set to keep going.`}
            />
          )}
          {started && !current && (
            <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => setStarted(false)}>
              Practice again
            </button>
          )}
        </div>

        {/* ---- Right sidebar: all topics & subtopics ---- */}
        <div className="card" style={{ width: 280, flexShrink: 0, position: "sticky", top: 16, padding: "18px 16px" }}>
          <div className="card-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>Topics</span>
            {(selectedTopic || selectedSubtopic) && (
              <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
                Clear
              </button>
            )}
          </div>
          <div>
            {topics.map((t) => {
              const isTopicActive = selectedTopic === t._id;
              const topicCount = countsByTopic[t._id]?.total || 0;
              return (
                <div
                  key={t._id}
                  style={{
                    marginBottom: 14,
                    paddingLeft: 10,
                    borderLeft: "2px solid " + (isTopicActive ? "var(--indigo)" : "var(--line)"),
                  }}
                >
                  <button
                    onClick={() => selectTopic(t._id)}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      width: "100%",
                      padding: "6px 8px",
                      borderRadius: 6,
                      border: "none",
                      cursor: "pointer",
                      fontFamily: "Space Grotesk, sans-serif",
                      fontSize: 15.5,
                      fontWeight: 600,
                      background: isTopicActive && !selectedSubtopic ? "var(--indigo-soft)" : "transparent",
                      color: isTopicActive ? "var(--indigo)" : "var(--ink)",
                      textAlign: "left",
                    }}
                  >
                    <span>{t.name}</span>
                    <span
                      className="badge"
                      style={{
                        background: topicCount ? "var(--growth-soft)" : "var(--paper)",
                        color: topicCount ? "var(--growth)" : "var(--ink-soft)",
                        fontSize: 12,
                      }}
                    >
                      {topicCount}
                    </span>
                  </button>

                  {(subtopicsByTopic[t._id] || []).length > 0 && (
                    <div style={{ marginTop: 4 }}>
                      {subtopicsByTopic[t._id].map((s) => {
                        const isSubActive = isTopicActive && selectedSubtopic === s._id;
                        const subCount = countsByTopic[t._id]?.subtopics[s._id] || 0;
                        return (
                          <button
                            key={s._id}
                            onClick={() => selectSubtopic(t._id, s._id)}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              width: "100%",
                              padding: "5px 8px",
                              borderRadius: 6,
                              border: "none",
                              cursor: "pointer",
                              fontSize: 14.5,
                              background: isSubActive ? "var(--indigo-soft)" : "transparent",
                              color: isSubActive ? "var(--indigo)" : "var(--ink-soft)",
                              textAlign: "left",
                            }}
                          >
                            <span>{s.name}</span>
                            <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 12.5 }}>{subCount}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
