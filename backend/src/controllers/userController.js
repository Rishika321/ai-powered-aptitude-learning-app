const User = require("../models/User");
const bcrypt = require("bcryptjs");

// GET /api/users/me
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        res.status(200).json({ success: true, data: user });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PATCH /api/users/me
// Update the logged-in user's own profile (currently just the display name).
exports.updateProfile = async (req, res) => {
    try {
        const { name } = req.body;

        if (name !== undefined && !String(name).trim()) {
            return res.status(400).json({ success: false, message: "Name cannot be empty" });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (name !== undefined) user.name = String(name).trim();

        await user.save();

        const safeUser = user.toObject();
        delete safeUser.password;

        res.status(200).json({ success: true, data: safeUser });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PATCH /api/users/me/password
// Change the logged-in user's own password. Requires the current password
// and stores the new one bcrypt-hashed (matches signup/reset behavior).
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required",
            });
        }

        if (String(newPassword).length < 6) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 6 characters",
            });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Current password is incorrect" });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.status(200).json({ success: true, message: "Password updated successfully" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PATCH /api/users/onboarding
// Student onboarding survey: grade/level, exam target, daily goal, strengths/weaknesses
exports.updateOnboarding = async (req, res) => {
    try {
        const { grade, examTarget, dailyGoalMinutes, strengths, weaknesses } = req.body;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (grade !== undefined) user.onboarding.grade = grade;
        if (examTarget !== undefined) user.onboarding.examTarget = examTarget;
        if (dailyGoalMinutes !== undefined) user.onboarding.dailyGoalMinutes = dailyGoalMinutes;
        if (Array.isArray(strengths)) user.onboarding.strengths = strengths;
        if (Array.isArray(weaknesses)) user.onboarding.weaknesses = weaknesses;
        user.onboarding.completed = true;

        await user.save();

        res.status(200).json({ success: true, data: user.onboarding });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/users  (admin/superadmin only)
exports.listUsers = async (req, res) => {
    try {
        const { role } = req.query;
        const filter = role ? { role } : {};
        const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: users.length, data: users });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PATCH /api/users/:id/promote (superadmin only)
exports.promoteToAdmin = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        if (user.role === "admin") {
            return res.status(400).json({ success: false, message: "User is already an admin" });
        }
        if (user.role === "superadmin") {
            return res.status(400).json({ success: false, message: "Cannot change a super-admin's role" });
        }

        user.role = "admin";
        await user.save();

        res.json({ success: true, message: `${user.name} has been promoted to admin` });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PATCH /api/users/:id/demote (superadmin only)
exports.demoteToStudent = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        if (user.role !== "admin") {
            return res.status(400).json({ success: false, message: "User is not an admin" });
        }

        user.role = "student";
        await user.save();

        res.json({ success: true, message: `${user.name} has been demoted to student` });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
