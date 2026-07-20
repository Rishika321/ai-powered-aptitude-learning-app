/**
 * Thin email wrapper. If SMTP_HOST is not configured (e.g. local dev),
 * it logs the message to the console instead of failing, so the reset-password
 * flow is always testable without real SMTP credentials.
 */
async function sendEmail({ to, subject, text, html }) {
    const smtpConfigured = !!process.env.SMTP_HOST;

    if (!smtpConfigured) {
        console.log("\n--- EMAIL (SMTP not configured, logging instead) ---");
        console.log("To:", to);
        console.log("Subject:", subject);
        console.log("Body:\n", text);
        console.log("--- END EMAIL ---\n");
        return { delivered: false, reason: "SMTP not configured" };
    }

    let nodemailer;
    try {
        nodemailer = require("nodemailer");
    } catch (err) {
        console.error("nodemailer is not installed. Run `npm install nodemailer`.");
        console.log("\n--- EMAIL (fallback) ---\nTo:", to, "\nSubject:", subject, "\nBody:\n", text, "\n--- END EMAIL ---\n");
        return { delivered: false, reason: "nodemailer not installed" };
    }

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: process.env.SMTP_USER
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
            : undefined,
    });

    await transporter.sendMail({
        from: process.env.SMTP_FROM || "no-reply@example.com",
        to,
        subject,
        text,
        html,
    });

    return { delivered: true };
}

function buildResetEmail(rawToken) {
    const resetUrl = `${process.env.CLIENT_URLS ? process.env.CLIENT_URLS.split(",")[0] : "http://localhost:3000"}/reset-password?token=${rawToken}`;
    return {
        subject: "Reset your password",
        text: `You requested a password reset. Use this link within ${process.env.RESET_TOKEN_EXPIRY_MINUTES || 30} minutes:\n\n${resetUrl}\n\nIf you didn't request this, you can ignore this email.`,
    };
}

module.exports = { sendEmail, buildResetEmail };
