const crypto = require("crypto");

// Minimal unsafe-content gate. This is NOT a substitute for a real moderation
// API — it's a cheap first line of defense against obviously unsafe AI output
// slipping into the question bank before a human reviews it.
const UNSAFE_PATTERNS = [
    /\b(kill|suicide|self[-\s]?harm)\b/i,
    /\b(rape|molest)\b/i,
    /\b(bomb|explosive)\s+(making|instructions)\b/i,
    /\b(racial slur|ethnic slur)\b/i,
];

const AMBIGUOUS_PHRASES = [
    /\bit depends\b/i,
    /\ball of the above\b/i,
    /\bnone of the above\b/i,
    /\bmay or may not\b/i,
];

function containsUnsafeContent(text) {
    if (!text) return false;
    return UNSAFE_PATTERNS.some((re) => re.test(text));
}

function hasAmbiguousLanguage(text) {
    if (!text) return false;
    return AMBIGUOUS_PHRASES.some((re) => re.test(text));
}

/**
 * Validates an AI-generated MCQ/numeric question before it's allowed to be
 * saved as a draft. Returns { valid: boolean, reasons: string[] }.
 */
function validateGeneratedQuestion(parsed, answerType = "MCQ") {
    const reasons = [];

    if (!parsed || typeof parsed !== "object") {
        return { valid: false, reasons: ["AI did not return an object"] };
    }

    if (!parsed.question_text || typeof parsed.question_text !== "string" || parsed.question_text.trim().length < 8) {
        reasons.push("question_text missing or too short");
    }

    if (containsUnsafeContent(parsed.question_text) || containsUnsafeContent(parsed.explanation)) {
        reasons.push("unsafe content detected");
    }

    if (hasAmbiguousLanguage(parsed.question_text)) {
        reasons.push("ambiguous language detected in question text");
    }

    if (answerType === "MCQ") {
        const options = parsed.options;
        if (!options || typeof options !== "object" || Array.isArray(options)) {
            reasons.push("options missing or not an object");
        } else {
            const keys = Object.keys(options);
            if (keys.length < 2) {
                reasons.push("MCQ must have at least 2 options");
            }
            if (!parsed.correct_answer || !keys.includes(parsed.correct_answer)) {
                reasons.push("correct_answer must match exactly one option key");
            }
        }
    } else if (answerType === "NUMERIC") {
        if (parsed.correct_answer === undefined || parsed.correct_answer === null || isNaN(Number(parsed.correct_answer))) {
            reasons.push("correct_answer must be numeric for NUMERIC questions");
        }
    }

    return { valid: reasons.length === 0, reasons };
}

function hashText(text) {
    return crypto.createHash("sha256").update(text || "").digest("hex");
}

module.exports = {
    containsUnsafeContent,
    hasAmbiguousLanguage,
    validateGeneratedQuestion,
    hashText,
};
