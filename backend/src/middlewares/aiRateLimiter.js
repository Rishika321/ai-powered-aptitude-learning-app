const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

// Keyed per authenticated user (falls back to IP if somehow unauthenticated)
// so one student can't burn through the whole app's AI budget.
const aiRateLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: Number(process.env.AI_REQUESTS_PER_HOUR_PER_USER) || 20,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => (req.user && req.user.id ? `user:${req.user.id}` : ipKeyGenerator(req.ip)),
    message: {
        success: false,
        message: "AI request limit reached for this hour. Please try again later.",
    },
});

module.exports = aiRateLimiter;
