const crypto = require("crypto");

/**
 * Generates a random reset token. Returns both the raw token (sent to the
 * user via email/link) and its hash (stored in the DB) so a leaked DB never
 * exposes usable tokens.
 */
function generateResetToken() {
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    return { rawToken, tokenHash };
}

function hashToken(rawToken) {
    return crypto.createHash("sha256").update(rawToken || "").digest("hex");
}

module.exports = { generateResetToken, hashToken };
