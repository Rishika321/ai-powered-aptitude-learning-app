import { Link } from "react-router-dom";
import MasteryDial from "../components/MasteryDial";

const FEATURES = [
  { title: "Practice", body: "Hundreds of quant, verbal, reasoning, and DI questions, sorted by difficulty." },
  { title: "Instant evaluation", body: "Submit an answer and get the correct solution with a full explanation." },
  { title: "Mock tests", body: "Timed sets that mirror real placement and competitive-exam patterns." },
  { title: "AI insights", body: "The engine finds your weak subtopics and tells you exactly what to revise." },
];

const STEPS = [
  { n: "1", title: "Choose a topic", body: "Pick quant, reasoning, verbal, or data interpretation — questions are tagged by difficulty from beginner to advanced." },
  { n: "2", title: "Solve questions", body: "MCQ or numeric answers, with hints and explanations that teach the concept instead of just the answer." },
  { n: "3", title: "Instant evaluation", body: "Every submission is scored immediately, with the correct solution and reasoning shown right away." },
  { n: "4", title: "Performance analytics", body: "Accuracy, time-per-question, and mastery by subtopic, tracked automatically after every attempt." },
  { n: "5", title: "AI recommendations", body: "The adaptive engine weights your next set toward weak areas and schedules spaced reviews." },
  { n: "6", title: "Mock exams", body: "Full-length, timed sets that build the speed and confidence a real exam demands." },
];

const FAQS = [
  { q: "Is QuizMania free to use?", a: "Yes — core practice questions and progress analytics are free for every student." },
  { q: "Can I track my performance?", a: "Yes. Accuracy, time-per-question, and mastery by topic are all in your Analytics tab." },
  { q: "Do mock tests match real exams?", a: "They follow the timing and question patterns used in common placement and competitive aptitude tests." },
  { q: "Can beginners use it?", a: "Yes — questions are tagged from beginner to advanced, and the engine adjusts to your level automatically." },
];

export default function Landing() {
  return (
    <div style={{ background: "var(--paper)", minHeight: "100vh" }}>
      {/* HEADER */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "18px 40px",
          borderBottom: "1px solid var(--line)",
          background: "var(--surface)",
        }}
      >
        <div className="brand" style={{ color: "var(--ink)", padding: 0 }}>
          <img src="/logo-icon.png" alt="QuizMania" className="brand-mark" />
          QuizMania
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link to="/login" className="btn btn-ghost">
            Log in
          </Link>
          <Link to="/signup" className="btn btn-primary">
            Sign up free
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 48,
          alignItems: "center",
          padding: "64px 40px",
          maxWidth: 1180,
          margin: "0 auto",
        }}
      >
        <div style={{ flex: "1 1 420px" }}>
          <div className="eyebrow">AI-powered aptitude practice</div>
          <h1 style={{ fontSize: 46, marginTop: 10, lineHeight: 1.15 }}>
            Learn faster. <br /> Practice smarter.
          </h1>
          <p style={{ fontSize: 19, marginTop: 18, color: "var(--ink-soft)", maxWidth: 460 }}>
            QuizMania is an AI-powered aptitude platform that adapts to you — built for placements,
            competitive exams, and problem-solving interviews.
          </p>
          <p style={{ fontSize: 16.5, marginTop: 18, fontStyle: "italic", color: "var(--ink-soft)" }}>
            Practice → Evaluate → Improve → Succeed.
          </p>
          <div style={{ display: "flex", gap: 12, marginTop: 26 }}>
            <Link to="/signup" className="btn btn-primary">
              Start practicing
            </Link>
            <Link to="/login" className="btn btn-ghost">
              I already have an account
            </Link>
          </div>
        </div>

        <div
          style={{
            flex: "1 1 380px",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
          }}
        >
          {FEATURES.map((f) => (
            <div className="card" key={f.title}>
              <div className="card-title">{f.title}</div>
              <p className="muted" style={{ fontSize: 15.5, margin: 0 }}>
                {f.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ background: "var(--surface)", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)", padding: "64px 40px" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <div className="eyebrow">The loop</div>
            <h2 style={{ fontSize: 32, marginTop: 8 }}>How QuizMania works</h2>
          </div>
          <div className="grid grid-3">
            {STEPS.map((s) => (
              <div className="card" key={s.n}>
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    background: "var(--indigo-soft)",
                    color: "var(--indigo)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "JetBrains Mono, monospace",
                    fontWeight: 600,
                    marginBottom: 12,
                  }}
                >
                  {s.n}
                </div>
                <div className="card-title">{s.title}</div>
                <p className="muted" style={{ fontSize: 15.5, margin: 0 }}>
                  {s.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SAMPLE QUESTION */}
      <section style={{ padding: "64px 40px", maxWidth: 1180, margin: "0 auto" }}>
        <div style={{ display: "flex", gap: 40, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ flex: "1 1 380px" }}>
            <div className="eyebrow">Try one</div>
            <h2 style={{ fontSize: 30, marginTop: 8, marginBottom: 18 }}>A sample aptitude question</h2>
            <div className="card">
              <div className="eyebrow" style={{ marginBottom: 8 }}>
                Quant · Averages · Difficulty 1
              </div>
              <p style={{ fontSize: 18, marginBottom: 14 }}>
                If the average of 5 numbers is 20, what is their total?
              </p>
              {[
                ["A", "80"],
                ["B", "100"],
                ["C", "120"],
                ["D", "90"],
              ].map(([k, v]) => (
                <div key={k} className={"option-row" + (k === "B" ? " correct" : "")}>
                  <span className="option-letter">{k}</span>
                  <span>{v}</span>
                </div>
              ))}
              <p className="muted" style={{ fontSize: 14.5, marginTop: 4 }}>
                Sum = average × count = 20 × 5 = 100.
              </p>
            </div>
          </div>
          <div style={{ flex: "1 1 280px", display: "flex", justifyContent: "center" }}>
            <div className="card" style={{ textAlign: "center" }}>
              <MasteryDial value={0.72} label="Where your mastery heads with steady practice" size={160} />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ background: "var(--surface)", borderTop: "1px solid var(--line)", padding: "64px 40px" }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 30 }}>
            <div className="eyebrow">Questions</div>
            <h2 style={{ fontSize: 30, marginTop: 8 }}>Help center</h2>
          </div>
          <div className="card">
            {FAQS.map((f) => (
              <details key={f.q} className="faq-item">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ textAlign: "center", padding: "24px", color: "var(--ink-soft)", fontSize: 15 }}>
        © {new Date().getFullYear()} QuizMania · AI-powered aptitude learning
      </footer>
    </div>
  );
}

