const mongoose = require("mongoose");

const attemptSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        questionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Question",
            required: true,
        },

        answer: {
            type: String,
            required: true,
        },

        correct: {
            type: Boolean,
            required: true,
        },

        timeTaken: {
            type: Number,
            default: 0, // seconds
        },

        hintUsed: {
            type: Boolean,
            default: false,
        },

        explanationViewed: {
            type: Boolean,
            default: false,
        },

        difficulty: {
            type: Number,
            min: 1,
            max: 5,
        },

        // Marks earned for this attempt: 2 for Easy, 3 for Medium, 5 for Hard
        // when correct; 0 when incorrect.
        marks: {
            type: Number,
            default: 0,
        },

        // ✅ NEW: AI feedback (only for wrong answers)
        aiFeedback: {
            errorType: {
                type: String,
                enum: [
                    "CONCEPTUAL",
                    "CALCULATION",
                    "LOGICAL",
                    "MISINTERPRETATION",
                    "GUESS",
                    "TIME_PRESSURE",
                    "UNKNOWN",
                ],
            },

            explanation: {
                type: String,
            },

            improvementTip: {
                type: String,
            },

            confidenceScore: {
                type: Number,
                min: 0,
                max: 1,
            },
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Attempt", attemptSchema);
