import { useEffect, useRef, useState } from "react";
import { attemptApi } from "../api/client";

export default function QuestionCard({ question, onNext }) {
  const [selected, setSelected] = useState(null);
  const [numericAnswer, setNumericAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [hintUsed, setHintUsed] = useState(false);
  const [explanationViewed, setExplanationViewed] = useState(false);
  const startRef = useRef(Date.now());

  useEffect(() => {
    startRef.current = Date.now();
    setSelected(null);
    setNumericAnswer("");
    setResult(null);
    setError("");
    setHintUsed(false);
    setExplanationViewed(false);
  }, [question?._id]);

  const answerValue = question.answerType === "NUMERIC" ? numericAnswer : selected;

  const submit = async () => {
    if (answerValue === null || answerValue === "" || answerValue === undefined) return;
    setBusy(true);
    setError("");
    try {
      const timeTaken = Math.round((Date.now() - startRef.current) / 1000);
      const res = await attemptApi.submit({
        questionId: question._id,
        answer: answerValue,
        timeTaken,
        hintUsed,
        explanationViewed,
      });
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const options = question.options ? Object.entries(question.options) : [];

  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
        <span className="eyebrow">
          {question.topic?.name || "Topic"} · {question.subtopic?.name || "Subtopic"} · Difficulty{" "}
          {question.difficulty}
        </span>
        <span className="badge badge-medium">{question.answerType}</span>
      </div>

      <p style={{ fontSize: 18.5, lineHeight: 1.5, marginBottom: 16 }}>{question.questionText}</p>

      {question.answerType === "MCQ" ? (
        <div>
          {options.map(([key, text]) => {
            let cls = "option-row";
            if (result) {
              if (key === question.correctAnswer) cls += " correct";
              else if (key === selected) cls += " incorrect";
            } else if (selected === key) {
              cls += " selected";
            }
            return (
              <div key={key} className={cls} onClick={() => !result && setSelected(key)}>
                <span className="option-letter">{key}</span>
                <span>{text}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="field" style={{ maxWidth: 220 }}>
          <label>Your numeric answer</label>
          <input
            type="text"
            inputMode="decimal"
            disabled={!!result}
            value={numericAnswer}
            onChange={(e) => setNumericAnswer(e.target.value)}
            placeholder="e.g. 42"
          />
        </div>
      )}

      {!result && (
        <div style={{ display: "flex", gap: 14, marginTop: 12, fontSize: 14.5 }} className="muted">
          <label style={{ display: "flex", gap: 6, alignItems: "center", cursor: "pointer" }}>
            <input type="checkbox" checked={hintUsed} onChange={(e) => setHintUsed(e.target.checked)} />
            Used a hint
          </label>
        </div>
      )}

      {error && <div className="error-banner" style={{ marginTop: 12 }}>{error}</div>}

      {!result ? (
        <button
          className="btn btn-primary"
          style={{ marginTop: 16 }}
          disabled={busy || answerValue === null || answerValue === ""}
          onClick={submit}
        >
          {busy ? "Checking…" : "Submit answer"}
        </button>
      ) : (
        <div style={{ marginTop: 16 }}>
          <div className={result.correct ? "success-banner" : "error-banner"}>
            {result.correct ? "Correct." : "Not quite."} Mastery on this subtopic is now{" "}
            {Math.round((result.mastery?.masteryScore || 0) * 100)}%.
          </div>
          {question.explanation && (
            <div className="card" style={{ background: "var(--paper)", marginBottom: 12 }}>
              <div className="card-title" style={{ fontSize: 15 }}>
                Explanation
              </div>
              <p style={{ fontSize: 15.5, margin: 0 }}>{question.explanation}</p>
            </div>
          )}
          {result.aiFeedback && (
            <div className="card" style={{ background: "var(--coral-soft)", marginBottom: 12, border: "none" }}>
              <div className="card-title" style={{ fontSize: 15, color: "var(--coral)" }}>
                {result.aiFeedback.errorType ? result.aiFeedback.errorType.replace("_", " ") : "Why this went wrong"}
              </div>
              <p style={{ fontSize: 15.5, margin: "0 0 6px" }}>{result.aiFeedback.explanation}</p>
              {result.aiFeedback.improvementTip && (
                <p style={{ fontSize: 15.5, margin: 0, fontWeight: 600 }}>
                  Tip: {result.aiFeedback.improvementTip}
                </p>
              )}
            </div>
          )}
          <button className="btn btn-primary" onClick={() => onNext?.(result)}>
            Next question →
          </button>
        </div>
      )}
    </div>
  );
}
