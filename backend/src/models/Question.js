const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
    {
        topic: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Topic",
            required: true,
        },
        subtopic: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subtopic",
            required: true,
        },
        questionText: { type: String, required: true },
        options: { type: Object }, // for MCQ
        answerType: {
            type: String,
            enum: ["MCQ", "NUMERIC"],
            default: "MCQ",
        },
        correctAnswer: { type: String, required: true },
        explanation: { type: String },
        difficulty: { type: Number, min: 1, max: 5 },
        tags: [String],
        commonTraps: [String],
        source: {
            type: String,
            enum: ["AI", "MANUAL"],
            default: "AI",
        },
        status: {
            type: String,
            enum: ["draft", "approved", "rejected"],
            default: "draft",
        },
        approvedAt: { type: Date, default: null },
        approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
        rejectedAt: { type: Date, default: null },
        rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Question", questionSchema);
