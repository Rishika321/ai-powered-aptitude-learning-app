const mongoose = require("mongoose");

const masterySchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        subtopicId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subtopic",
            required: true,
        },
        // Denormalized so topic-level analytics don't need an extra lookup per row
        topicId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Topic",
            default: null,
        },
        masteryScore: {
            type: Number,
            default: 0.5, // baseline score
            min: 0,
            max: 1,
        },

        // ---- Spaced repetition (1 / 3 / 7 day schedule) ----
        reviewStage: {
            type: Number, // 0 = not yet reviewed, 1 = 1-day, 2 = 3-day, 3 = 7-day
            default: 0,
        },
        consecutiveCorrect: {
            type: Number,
            default: 0,
        },
        lastAttemptAt: {
            type: Date,
            default: null,
        },
        nextReviewAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

masterySchema.index({ userId: 1, subtopicId: 1 }, { unique: true });

module.exports = mongoose.model("Mastery", masterySchema);
