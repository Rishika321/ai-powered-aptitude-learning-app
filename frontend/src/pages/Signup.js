import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Signup = () => {

    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSignup = async (e) => {
        e.preventDefault();

        try {

            const response = await fetch("http://localhost:5000/api/auth/signup", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            });

            const data = await response.json();

            if (response.ok) {

                setSuccess("Account created successfully!");
                setError("");

                setTimeout(() => {
                    navigate("/login");
                }, 1500);

            } else {
                setError(data.message);
                setSuccess("");
            }

        } catch (err) {
            setError("Server error");
        }
    };

    return (

        <div style={container}>

            <div style={card}>

                <h2 style={{ color: "#4F46E5" }}>Create Quitoo Account</h2>

                <form onSubmit={handleSignup}>

                    <input
                        type="text"
                        placeholder="Enter Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        style={input}
                        required
                    />

                    <input
                        type="email"
                        placeholder="Enter Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={input}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Enter Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={input}
                        required
                    />

                    {error && <p style={{ color: "red" }}>{error}</p>}
                    {success && <p style={{ color: "green" }}>{success}</p>}

                    <button type="submit" style={button}>
                        Sign Up
                    </button>

                </form>

                <p style={{ marginTop: "15px" }}>
                    Already have an account?
                    <span style={link} onClick={() => navigate("/login")}>
                        Login
                    </span>
                </p>

                <p
                    style={{ cursor: "pointer", marginTop: "10px", color: "#4F46E5" }}
                    onClick={() => navigate("/")}
                >
                    ← Back to Home
                </p>

            </div>

        </div>
    );
};

const container = {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#EEF2FF"
};

const card = {
    background: "white",
    padding: "40px",
    borderRadius: "10px",
    width: "350px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.1)"
};

const input = {
    width: "100%",
    padding: "10px",
    margin: "10px 0",
    border: "1px solid #ccc",
    borderRadius: "6px"
};

const button = {
    width: "100%",
    padding: "10px",
    background: "#22C55E",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer"
};

const link = {
    color: "#4F46E5",
    marginLeft: "5px",
    cursor: "pointer",
    fontWeight: "bold"
};

export default Signup;