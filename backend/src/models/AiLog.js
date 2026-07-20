const mongoose = require("mongoose");

const aiLogSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
        promptType: {
            type: String,
            enum: ["GENERATE_QUESTION", "EVALUATE_ANSWER", "FEEDBACK", "STUDY_PLAN"],
            required: true,
        },
        promptVersion: {
            type: String,
            default: "v1",
        },
        model: {
            type: String,
            default: "gemini-2.5-flash",
        },
        // Short, truncated preview only — never store full PII-laden payloads long-term
        inputSummary: { type: String, default: "" },
        outputHash: { type: String, default: null },
        // Gemini's SDK doesn't always return usage metadata; store what's available
        estimatedInputTokens: { type: Number, default: 0 },
        estimatedOutputTokens: { type: Number, default: 0 },
        status: {
            type: String,
            enum: ["SUCCESS", "INVALID_JSON", "VALIDATION_FAILED", "AI_ERROR", "FLAGGED"],
            required: true,
        },
        safetyFlags: [String],
        errorMessage: { type: String, default: null },
        durationMs: { type: Number, default: 0 },
    },
    { timestamps: true }
);

aiLogSchema.index({ createdAt: -1 });
aiLogSchema.index({ userId: 1, promptType: 1, createdAt: -1 });

module.exports = mongoose.model("AiLog", aiLogSchema);
