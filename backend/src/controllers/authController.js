const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { generateResetToken, hashToken } = require("../utils/tokenUtils");
const { sendEmail, buildResetEmail } = require("../utils/emailService");


exports.signup = async (req, res) => {
    const { name, email, password, role } = req.body;

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role
        });

        res.status(201).json({ message: "User registered successfully" });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};
// Login
exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({ token, role: user.role });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

// Forgot password: issue a time-limited reset token
exports.forgotPassword = async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ email });

       
        const genericResponse = {
            message: "If an account with that email exists, a reset link has been sent.",
        };

        if (!user) {
            return res.status(200).json(genericResponse);
        }

        const { rawToken, tokenHash } = generateResetToken();
        const expiryMinutes = Number(process.env.RESET_TOKEN_EXPIRY_MINUTES) || 30;

        user.resetPasswordTokenHash = tokenHash;
        user.resetPasswordExpires = new Date(Date.now() + expiryMinutes * 60 * 1000);
        await user.save();

        const { subject, text } = buildResetEmail(rawToken);
        await sendEmail({ to: user.email, subject, text });

        return res.status(200).json(genericResponse);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

// Reset password using the token issued by forgotPassword
exports.resetPassword = async (req, res) => {
    const { token, newPassword } = req.body;

    if (!token || !newPassword || newPassword.length < 6) {
        return res.status(400).json({
            message: "A reset token and a new password (min 6 characters) are required",
        });
    }

    try {
        const tokenHash = hashToken(token);

        const user = await User.findOne({
            resetPasswordTokenHash: tokenHash,
            resetPasswordExpires: { $gt: new Date() },
        }).select("+resetPasswordTokenHash +resetPasswordExpires");

        if (!user) {
            return res.status(400).json({ message: "Reset token is invalid or has expired" });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        user.resetPasswordTokenHash = null;
        user.resetPasswordExpires = null;
        await user.save();

        res.status(200).json({ message: "Password has been reset successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
