import { useEffect, useState } from "react";
import { recommendationApi } from "../../api/client";
import QuestionCard from "../../components/QuestionCard";
import Spinner, { EmptyState } from "../../components/Spinner";

export default function Recommendations() {
  const [question, setQuestion] = useState(null);
  const [dueForReview, setDueForReview] = useState(false);
  const [loadingQ, setLoadingQ] = useState(true);
  const [plan, setPlan] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [planError, setPlanError] = useState("");
  const [noData, setNoData] = useState(false);

  const loadNext = () => {
    setLoadingQ(true);
    setNoData(false);
    recommendationApi
      .next()
      .then((res) => {
        if (!res.data || Array.isArray(res.data)) {
          setNoData(true);
          setQuestion(null);
        } else {
          setQuestion(res.data);
          setDueForReview(res.dueForReview);
        }
      })
      .catch(() => setNoData(true))
      .finally(() => setLoadingQ(false));
  };

  useEffect(() => {
    loadNext();
  }, []);

  const loadPlan = () => {
    setLoadingPlan(true);
    setPlanError("");
    recommendationApi
      .studyPlan()
      .then((res) => setPlan(res.data))
      .catch((err) => setPlanError(err.message))
      .finally(() => setLoadingPlan(false));
  };

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="eyebrow">Adaptive engine</div>
          <h1 style={{ fontSize: 27.5, marginTop: 4 }}>Your next best question</h1>
        </div>
      </div>

      <div className="grid grid-2">
        <div>
          {loadingQ ? (
            <Spinner />
          ) : noData ? (
            <EmptyState
              title="No mastery data yet"
              hint="Answer a few questions in Practice first so the engine can pick your next one."
            />
          ) : question ? (
            <div style={{ maxWidth: 620 }}>
              {dueForReview && (
                <div className="badge badge-medium" style={{ marginBottom: 10 }}>
                  Due for spaced-repetition review
                </div>
              )}
              <QuestionCard question={question} onNext={loadNext} />
            </div>
          ) : (
            <EmptyState title="No question available" hint="Try practicing more subtopics first." />
          )}
        </div>

        <div className="card" style={{ alignSelf: "start" }}>
          <div className="card-title">AI personalized study plan</div>
          {!plan ? (
            <>
              <p className="muted" style={{ fontSize: 15.5 }}>
                Generates 3 weak subtopics, 1 revision subtopic, and a next-10-question plan from your recent
                attempts.
              </p>
              {planError && <div className="error-banner">{planError}</div>}
              <button className="btn btn-primary" disabled={loadingPlan} onClick={loadPlan}>
                {loadingPlan ? "Thinking…" : "Generate study plan"}
              </button>
            </>
          ) : (
            <div style={{ fontSize: 15.5 }}>
              <strong>Focus on:</strong>
              <ul style={{ margin: "6px 0 12px", paddingLeft: 18 }}>
                {(plan.weak_subtopics || []).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
              {plan.revision_subtopic && (
                <p>
                  <strong>Revise:</strong> {plan.revision_subtopic}
                </p>
              )}
              <strong>Next 10 questions:</strong>
              <ol style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                {(plan.next_ten_question_plan || []).map((s, i) => (
                  <li key={i}>
                    {s.subtopic} <span className="muted">(difficulty {s.difficulty})</span>
                  </li>
                ))}
              </ol>
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} onClick={loadPlan}>
                Regenerate
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
