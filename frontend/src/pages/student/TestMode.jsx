import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { attemptApi, questionApi, topicApi } from "../../api/client";
import Spinner, { EmptyState } from "../../components/Spinner";
import { getMarksForDifficulty } from "../../utils/marks";

const TEST_SIZE = 5;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function TestMode() {
  const [topics, setTopics] = useState([]);
  const [subtopicsByTopic, setSubtopicsByTopic] = useState({});
  const [selectedTopic, setSelectedTopic] = useState("");
  const [selectedSubtopic, setSelectedSubtopic] = useState("");
  const [allQuestions, setAllQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [testQuestions, setTestQuestions] = useState([]); // the 5 picked questions
  const [answers, setAnswers] = useState({}); // { [questionId]: answerValue }
  const [started, setStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState(null); // { score, total, items: [{question, answer, correct, ...}] }
  const [error, setError] = useState("");
  const [startedAt, setStartedAt] = useState(null);

  useEffect(() => {
    Promise.all([topicApi.list(), questionApi.listApproved()])
      .then(([t, q]) => {
        setTopics(t.data);
        setAllQuestions(q.data);
      })
      .finally(() => setLoading(false));
  }, []);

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

  const pool = useMemo(() => {
    return allQuestions.filter((q) => {
      // String() guards against any type mismatch between populated ObjectIds and select values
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

  const selectTopic = (topicId) => {
    setSelectedTopic(topicId);
    setSelectedSubtopic("");
  };

  const selectSubtopic = (topicId, subtopicId) => {
    setSelectedTopic(topicId);
    setSelectedSubtopic(subtopicId === selectedSubtopic ? "" : subtopicId);
  };

  const clearFilters = () => {
    setSelectedTopic("");
    setSelectedSubtopic("");
  };

  if (loading) return <Spinner full />;

  const beginTest = () => {
    const picked = shuffle(pool).slice(0, TEST_SIZE);
    setTestQuestions(picked);
    setAnswers({});
    setResults(null);
    setError("");
    setStarted(true);
    setStartedAt(Date.now());
  };

  const setAnswer = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const allAnswered = testQuestions.length > 0 && testQuestions.every((q) => {
    const v = answers[q._id];
    return v !== undefined && v !== null && v !== "";
  });

  const submitTest = async () => {
    setSubmitting(true);
    setError("");
    const items = [];
    let score = 0; // marks earned
    let total = 0; // max possible marks for this test
    let correctCount = 0;
    try {
      for (const q of testQuestions) {
        const answer = answers[q._id];
        const timeTaken = startedAt ? Math.round((Date.now() - startedAt) / testQuestions.length / 1000) : 0;
        const res = await attemptApi.submit({ questionId: q._id, answer, timeTaken });
        const maxMarks = getMarksForDifficulty(q.difficulty);
        total += maxMarks;
        if (res.correct) {
          correctCount += 1;
          score += res.marks ?? maxMarks;
        }
        items.push({ question: q, answer, correct: res.correct, aiFeedback: res.aiFeedback, marks: res.marks ?? 0, maxMarks });
      }
      setResults({ score, total, correctCount, totalQuestions: testQuestions.length, items });
      setStarted(false);
    } catch (err) {
      setError(err.message || "Could not submit the test. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const activeTopicName = topics.find((t) => t._id === selectedTopic)?.name;
  const activeSubtopicName = subtopicsByTopic[selectedTopic]?.find((s) => s._id === selectedSubtopic)?.name;

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="eyebrow">Test</div>
          <h1 style={{ fontSize: 27.5, marginTop: 4 }}>Timed 5-question test</h1>
        </div>
        {started && (
          <div className="stat" style={{ fontSize: 18.5 }}>
            {Object.keys(answers).length}/{testQuestions.length} answered
          </div>
        )}
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* ---- Setup screen ---- */}
      {!started && !results && (
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
          {/* ---- Main column ---- */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
                <div className="card-title" style={{ marginBottom: 0 }}>
                  Choose what to be tested on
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
                    {Math.min(pool.length, TEST_SIZE)}
                  </span>
                  <span className="muted" style={{ fontSize: 15.5, marginLeft: 8 }}>
                    of {TEST_SIZE} question{TEST_SIZE === 1 ? "" : "s"} available for this filter
                  </span>
                </div>
                <button className="btn btn-primary" disabled={!pool.length} onClick={beginTest}>
                  Start test →
                </button>
              </div>
              {pool.length > 0 && pool.length < TEST_SIZE && (
                <p className="muted" style={{ fontSize: 14.5, marginTop: 10 }}>
                  Only {pool.length} approved question{pool.length === 1 ? "" : "s"} match this filter — your test will
                  use all of them.
                </p>
              )}
            </div>
          </div>

          {/* ---- Right sidebar: all topics & subtopics (same as Practice) ---- */}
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
      )}

      {/* ---- All 5 questions on one page, no feedback yet ---- */}
      {started && (
        <div>
          {testQuestions.map((q, i) => {
            const options = q.options ? Object.entries(q.options) : [];
            const selected = answers[q._id];
            return (
              <div key={q._id} className="card" style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span className="eyebrow">
                    Question {i + 1} of {testQuestions.length} · {q.topic?.name || "Topic"} ·{" "}
                    {q.subtopic?.name || "Subtopic"}
                  </span>
                  <span className="badge badge-medium">{q.answerType}</span>
                </div>
                <p style={{ fontSize: 18.5, lineHeight: 1.5, marginBottom: 16 }}>{q.questionText}</p>

                {q.answerType === "MCQ" ? (
                  <div>
                    {options.map(([key, text]) => (
                      <div
                        key={key}
                        className={"option-row" + (selected === key ? " selected" : "")}
                        onClick={() => setAnswer(q._id, key)}
                      >
                        <span className="option-letter">{key}</span>
                        <span>{text}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="field" style={{ maxWidth: 220 }}>
                    <label>Your numeric answer</label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={selected || ""}
                      onChange={(e) => setAnswer(q._id, e.target.value)}
                      placeholder="e.g. 42"
                    />
                  </div>
                )}
              </div>
            );
          })}

          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button className="btn btn-primary" disabled={!allAnswered || submitting} onClick={submitTest}>
              {submitting ? "Submitting…" : "Submit test"}
            </button>
            <button className="btn btn-ghost" disabled={submitting} onClick={() => setStarted(false)}>
              Cancel
            </button>
            {!allAnswered && (
              <span className="muted" style={{ fontSize: 14.5 }}>
                Answer all {testQuestions.length} questions to submit.
              </span>
            )}
          </div>
        </div>
      )}

      {/* ---- Results screen: marks + correct answers + feedback ---- */}
      {results && (
        <div>
          <div className="card" style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 20 }}>
            <div
              className={
                "score-circle score-circle-lg " +
                (results.score / results.total >= 0.7
                  ? "score-circle-green"
                  : results.score / results.total >= 0.4
                  ? "score-circle-orange"
                  : "score-circle-red")
              }
            >
              {results.score}/{results.total}
              <span style={{ fontSize: 11, fontWeight: 500, opacity: 0.8 }}>marks</span>
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 17 }}>Your marks for this test</div>
              <div className="muted" style={{ fontSize: 15 }}>
                {results.correctCount}/{results.totalQuestions} correct ·{" "}
                {Math.round((results.correctCount / results.totalQuestions) * 100)}% accuracy · scored just now
              </div>
              <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
                Marks per correct answer — Easy: 2 · Medium: 3 · Hard: 5
              </div>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
              <button className="btn btn-ghost" onClick={beginTest}>
                Take another test
              </button>
              <Link to="/app/leaderboard" className="btn btn-primary">
                View leaderboard
              </Link>
            </div>
          </div>

          {results.items.map((item, i) => {
            const options = item.question.options ? Object.entries(item.question.options) : [];
            return (
              <div className="card" key={item.question._id} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span className="eyebrow">
                    Question {i + 1} · {item.question.topic?.name} · {item.question.subtopic?.name}
                  </span>
                  <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span className="muted" style={{ fontSize: 12.5 }}>
                      {item.correct ? `+${item.marks}` : `+0`}/{item.maxMarks} marks
                    </span>
                    <span className={"badge " + (item.correct ? "badge-strong" : "badge-weak")}>
                      {item.correct ? "Correct" : "Incorrect"}
                    </span>
                  </span>
                </div>
                <p style={{ fontSize: 17, marginBottom: 14 }}>{item.question.questionText}</p>

                {options.length > 0 ? (
                  <div>
                    {options.map(([key, text]) => {
                      let cls = "option-row";
                      if (key === item.question.correctAnswer) cls += " correct";
                      else if (key === item.answer) cls += " incorrect";
                      return (
                        <div key={key} className={cls}>
                          <span className="option-letter">{key}</span>
                          <span>{text}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p style={{ fontSize: 15.5 }}>
                    Your answer: <strong>{item.answer}</strong> · Correct answer:{" "}
                    <strong>{item.question.correctAnswer}</strong>
                  </p>
                )}

                {item.question.explanation && (
                  <div className="card" style={{ background: "var(--paper)", marginTop: 12 }}>
                    <div className="card-title" style={{ fontSize: 15 }}>
                      Explanation
                    </div>
                    <p style={{ fontSize: 15.5, margin: 0 }}>{item.question.explanation}</p>
                  </div>
                )}

                {item.aiFeedback && (
                  <div className="card" style={{ background: "var(--coral-soft)", marginTop: 12, border: "none" }}>
                    <div className="card-title" style={{ fontSize: 15, color: "var(--coral)" }}>
                      {item.aiFeedback.errorType ? item.aiFeedback.errorType.replace("_", " ") : "Why this went wrong"}
                    </div>
                    <p style={{ fontSize: 15.5, margin: "0 0 6px" }}>{item.aiFeedback.explanation}</p>
                    {item.aiFeedback.improvementTip && (
                      <p style={{ fontSize: 15.5, margin: 0, fontWeight: 600 }}>Tip: {item.aiFeedback.improvementTip}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!started && !results && !pool.length && (
        <EmptyState title="No questions available" hint="Try a different topic or ask your admin to approve more questions." />
      )}
    </div>
  );
}
