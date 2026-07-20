const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true,
            unique: true
        },
        password: {
            type: String,
            required: true
        },
        role: {
            type: String,
            enum: ["student", "admin", "superadmin"],
            default: "student"
        },

        // ---- Onboarding survey ----
        onboarding: {
            completed: { type: Boolean, default: false },
            grade: { type: String, default: null },
            examTarget: { type: String, default: null },
            dailyGoalMinutes: { type: Number, default: 15 },
            strengths: [{ type: String }],
            weaknesses: [{ type: String }],
        },

        // ---- Streaks ----
        streak: {
            current: { type: Number, default: 0 },
            longest: { type: Number, default: 0 },
            lastActiveDate: { type: Date, default: null },
        },

        // ---- Forgot / reset password ----
        resetPasswordTokenHash: { type: String, default: null, select: false },
        resetPasswordExpires: { type: Date, default: null, select: false },
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
