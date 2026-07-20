const Mastery = require("../models/Mastery");
const Attempt = require("../models/Attempt");
const AiLog = require("../models/AiLog");
const { generateWithAI } = require("../utils/aiClient");
const { hashText } = require("../utils/contentModeration");

function cleanAIResponse(text) {
    if (!text) return "";
    return text.replace(/```json/gi, "").replace(/```/g, "").trim();
}

/**
 * Builds a mastery snapshot + last 20 attempts for a student, sends it to the
 * AI, and returns { weakSubtopics, revisionSubtopic, nextTenQuestionPlan }.
 * Logs the call to AiLog for prompt-version tracking / auditing.
 */
async function getStudyPlan(userId) {
    const startedAt = Date.now();

    const masteries = await Mastery.find({ userId })
        .populate("topicId", "name")
        .populate("subtopicId", "name");

    const recentAttempts = await Attempt.find({ userId })
        .sort({ createdAt: -1 })
        .limit(20)
        .populate({ path: "questionId", select: "topic subtopic difficulty" });

    const masterySnapshot = masteries.map((m) => ({
        topic: m.topicId?.name || "Unknown",
        subtopic: m.subtopicId?.name || "Unknown",
        masteryScore: m.masteryScore,
        dueForReview: m.nextReviewAt ? new Date(m.nextReviewAt) <= new Date() : false,
    }));

    const attemptSummary = recentAttempts.map((a) => ({
        correct: a.correct,
        timeTaken: a.timeTaken,
        difficulty: a.difficulty,
        errorType: a.aiFeedback?.errorType || null,
    }));

    const prompt = `
You are an aptitude learning coach. Output STRICT JSON only. No markdown, no extra text.

Given this student's mastery snapshot and their last ${attemptSummary.length} attempts, recommend a study plan.

Mastery snapshot:
${JSON.stringify(masterySnapshot)}

Recent attempts:
${JSON.stringify(attemptSummary)}

Respond in this exact JSON shape:
{
  "weak_subtopics": ["string", "string", "string"],
  "revision_subtopic": "string",
  "next_ten_question_plan": [
    { "subtopic": "string", "difficulty": 1 }
  ]
}
`;

    let status = "SUCCESS";
    let errorMessage = null;
    let parsed = null;

    try {
        const raw = await generateWithAI(prompt);
        const cleaned = cleanAIResponse(raw);
        try {
            parsed = JSON.parse(cleaned);
        } catch (err) {
            status = "INVALID_JSON";
            throw new Error("AI returned invalid JSON for study plan");
        }

        if (
            !Array.isArray(parsed.weak_subtopics) ||
            !parsed.revision_subtopic ||
            !Array.isArray(parsed.next_ten_question_plan)
        ) {
            status = "VALIDATION_FAILED";
            throw new Error("AI study plan response missing required fields");
        }
    } catch (err) {
        status = status === "SUCCESS" ? "AI_ERROR" : status;
        errorMessage = err.message;
        throw err;
    } finally {
        await AiLog.create({
            userId,
            promptType: "STUDY_PLAN",
            promptVersion: "v1",
            inputSummary: hashText(JSON.stringify(masterySnapshot)).slice(0, 16),
            outputHash: parsed ? hashText(JSON.stringify(parsed)) : null,
            status,
            errorMessage,
            durationMs: Date.now() - startedAt,
        });
    }

    return {
        weakSubtopics: parsed.weak_subtopics,
        revisionSubtopic: parsed.revision_subtopic,
        nextTenQuestionPlan: parsed.next_ten_question_plan,
    };
}

module.exports = { getStudyPlan };
