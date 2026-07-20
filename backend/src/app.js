require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/authRoutes");
const topicsRoutes = require("./routes/topics");
const aiRoutes = require("./routes/aiRoutes");
const questionsRoutes = require("./routes/QuestionRoutes");
const userRoutes = require("./routes/userRoutes");
const attemptRoutes = require("./routes/attemptRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const adminRoutes = require("./routes/adminRoutes");

const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");

const app = express();

/* SECURITY MIDDLEWARE */
app.use(helmet());

const allowedOrigins = (process.env.CLIENT_URLS || "http://localhost:3000")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        // Allow non-browser tools (curl/Postman) that send no Origin header
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true,
}));

// Global per-IP limiter (baseline abuse protection for all routes)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: "Too many requests from this IP, please try again later.",
});
app.use("/api", limiter);

/* BODY PARSER */
app.use(express.json());

/* ROUTES */
app.use("/api/auth", authRoutes);
app.use("/api/topics", topicsRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/questions", questionsRoutes);
app.use("/api/users", userRoutes);
app.use("/api/attempts", attemptRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/analytics", require("./routes/analytics.routes"));
app.use("/api/admin", adminRoutes);

/* SWAGGER DOCS */
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (req, res) => {
    res.send("API is running");
});

module.exports = app;
