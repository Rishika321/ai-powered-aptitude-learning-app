import React from "react";
import { useNavigate } from "react-router-dom";

const BeforeLogin = () => {

    const navigate = useNavigate();

    return (
        <div style={{ fontFamily: "Arial, sans-serif", background: "#f9fbff" }}>

            {/* HEADER */}
            <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "20px 50px",
                background: "#4F46E5",
                color: "white"
            }}>

                {/* Logo + Name */}
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        background: "white",
                        color: "#4F46E5",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        fontWeight: "bold"
                    }}>
                        Q
                    </div>

                    <h2>quizzy</h2>
                </div>

                {/* Buttons */}
                <div>
                    <button
                        onClick={() => navigate("/login")}
                        style={{
                            marginRight: "10px",
                            padding: "8px 18px",
                            border: "none",
                            borderRadius: "6px",
                            background: "white",
                            color: "#4F46E5",
                            fontWeight: "bold",
                            cursor: "pointer"
                        }}
                    >
                        Login
                    </button>

                    <button
                        onClick={() => navigate("/signup")}
                        style={{
                            padding: "8px 18px",
                            border: "none",
                            borderRadius: "6px",
                            background: "#22C55E",
                            color: "white",
                            fontWeight: "bold",
                            cursor: "pointer"
                        }}
                    >
                        Sign Up
                    </button>
                </div>

            </div>

            {/* HERO SECTION */}
            <div style={{
                display: "flex",
                padding: "70px",
                gap: "60px",
                alignItems: "center"
            }}>

                {/* LEFT SIDE */}
                <div style={{ flex: 1 }}>

                    <h1 style={{ color: "#4F46E5" }}>
                        Learn Faster. Practice Smarter.
                    </h1>

                    <p style={{ fontSize: "18px", marginTop: "15px" }}>
                        quizzy is an AI-powered aptitude learning platform that helps
                        students prepare for placements, competitive exams, and
                        problem-solving interviews.
                    </p>

                    <p style={{ marginTop: "20px" }}>
                        “Success in aptitude comes from daily practice.”
                    </p>

                    <p>
                        “Small improvements every day lead to big achievements.”
                    </p>

                    <p>
                        “Practice → Evaluate → Improve → Succeed.”
                    </p>

                </div>

                {/* RIGHT GRID */}
                <div style={{
                    flex: 1,
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "20px"
                }}>

                    <div style={box}>
                        <h3>Practice</h3>
                        <p>Solve hundreds of aptitude questions.</p>
                    </div>

                    <div style={box}>
                        <h3>Evaluation</h3>
                        <p>Get instant feedback and solutions.</p>
                    </div>

                    <div style={box}>
                        <h3>Mock Tests</h3>
                        <p>Simulate real placement exams.</p>
                    </div>

                    <div style={box}>
                        <h3>AI Insights</h3>
                        <p>AI detects weak areas automatically.</p>
                    </div>

                </div>

            </div>


            {/* HOW THE APP WORKS */}
            <div style={{
                padding: "70px",
                background: "#EEF2FF"
            }}>

                <h2 style={{ textAlign: "center", color: "#4F46E5" }}>
                    How quizzy Works
                </h2>

                <p style={{ textAlign: "center", marginTop: "10px" }}>
                    quizzy simplifies aptitude learning using structured practice,
                    intelligent evaluation, and personalized recommendations.
                </p>

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3,1fr)",
                    gap: "40px",
                    marginTop: "50px"
                }}>

                    <div style={stepBox}>
                        <h3>1️⃣ Choose a Topic</h3>
                        <p>
                            Start by selecting aptitude topics such as quantitative
                            aptitude, logical reasoning, probability, data
                            interpretation, or puzzles. Questions are categorized by
                            difficulty so beginners and advanced learners can practice.
                        </p>
                    </div>

                    <div style={stepBox}>
                        <h3>2️⃣ Solve Questions</h3>
                        <p>
                            Attempt questions with multiple choices or numerical
                            answers. The system provides hints and explanations so
                            learners understand the concepts rather than memorizing
                            answers.
                        </p>
                    </div>

                    <div style={stepBox}>
                        <h3>3️⃣ Instant Evaluation</h3>
                        <p>
                            After submitting answers, quizzy immediately evaluates your
                            responses and shows the correct solutions with detailed
                            explanations.
                        </p>
                    </div>

                    <div style={stepBox}>
                        <h3>4️⃣ Performance Analytics</h3>
                        <p>
                            View graphs and statistics showing your accuracy, time
                            taken, strengths, and weak areas across different topics.
                        </p>
                    </div>

                    <div style={stepBox}>
                        <h3>5️⃣ AI Recommendations</h3>
                        <p>
                            The AI system analyzes your mistakes and recommends
                            practice questions specifically designed to improve the
                            areas where you struggle.
                        </p>
                    </div>

                    <div style={stepBox}>
                        <h3>6️⃣ Mock Exams</h3>
                        <p>
                            Take full-length mock tests that simulate real placement
                            exams. Timed tests help improve speed, accuracy, and
                            confidence.
                        </p>
                    </div>

                </div>

            </div>


            {/* SAMPLE QUESTION */}
            <div style={{ padding: "70px" }}>

                <h2 style={{ color: "#4F46E5" }}>Example Aptitude Question</h2>

                <p style={{ marginTop: "20px" }}>
                    If the average of 5 numbers is 20, what is their total?
                </p>

                <ul>
                    <li>A) 80</li>
                    <li>B) 100</li>
                    <li>C) 120</li>
                    <li>D) 90</li>
                </ul>

                <p><b>Correct Answer:</b> 100</p>

            </div>


            {/* HELP CENTER */}
            <div style={{
                padding: "70px",
                background: "#EEF2FF"
            }}>

                <h2 style={{ color: "#4F46E5" }}>Help Center</h2>

                <p style={{ marginTop: "20px" }}>
                    <b>Is quizzy free to use?</b>
                </p>
                <p>
                    Yes, basic aptitude practice questions are free for all users.
                </p>

                <p>
                    <b>Can I track my performance?</b>
                </p>
                <p>
                    Yes, quizzy provides analytics and performance dashboards.
                </p>

                <p>
                    <b>Do mock tests simulate real exams?</b>
                </p>
                <p>
                    Yes, mock tests follow exam patterns used in placement
                    aptitude tests.
                </p>

                <p>
                    <b>Can beginners use quizzy?</b>
                </p>
                <p>
                    Absolutely! Questions are organized from beginner to advanced
                    levels.
                </p>

            </div>


            {/* FOOTER */}
            <div style={{
                textAlign: "center",
                padding: "20px",
                background: "#4F46E5",
                color: "white"
            }}>

                <p>© 2026 quizzy • AI Powered Aptitude Learning</p>

            </div>

        </div>
    );
};

const box = {
    padding: "20px",
    background: "white",
    borderRadius: "10px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
};

const stepBox = {
    background: "white",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
};

export default BeforeLogin;