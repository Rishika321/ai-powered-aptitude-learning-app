const express = require("express");
const router = express.Router();
const Question = require("../models/Question");
const Topic = require("../models/Topic");
const Subtopic = require("../models/Subtopic");
const AiLog = require("../models/AiLog");
const authMiddleware = require("../middlewares/authMiddleware");
const aiRateLimiter = require("../middlewares/aiRateLimiter");
const geminiModel = require("../utils/gemini");
const { validateGeneratedQuestion, hashText } = require("../utils/contentModeration");

const PROMPT_VERSION = "v1";

function cleanAIResponse(text) {
    if (!text) return "";
    return text.replace(/```json/gi, "").replace(/```/g, "").trim();
}

async function callGemini(prompt) {
    const result = await geminiModel.generateContent(prompt);
    return result?.response?.candidates?.[0]?.content?.parts?.[0]?.text
        || (result?.response?.text ? result.response.text() : null);
}

/**
 * @swagger
 * /api/ai/generate-question:
 *   post:
 *     summary: Generate a new AI question draft (Admin/authenticated)
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             example:
 *               topicName: Number System
 *               subtopicName: Remainders
 *               difficulty: 2
 *               answerType: MCQ
 *     responses:
 *       200:
 *         description: AI question created (or reused from cache)
 *       400:
 *         description: Invalid topic/subtopic
 *       502:
 *         description: AI generation or validation failed
 */
router.post("/generate-question", authMiddleware, aiRateLimiter, async (req, res) => {
    const {
        topic, subtopic, topicId, subtopicId,
        topicName, subtopicName,
        difficulty = 2,
        answerType = "MCQ",
        forceNew = false, // set true to bypass the 24h cache (e.g. bulk-generating several distinct questions)
    } = req.body;

    const startedAt = Date.now();
    let status = "SUCCESS";
    let errorMessage = null;
    let parsed = null;

    try {
        let topicValue = topic || topicId;
        let subtopicValue = subtopic || subtopicId;

        if (!topicValue && topicName) {
            const topicDoc = await Topic.findOne({ name: topicName });
            if (!topicDoc) return res.status(400).json({ error: `Topic '${topicName}' not found` });
            topicValue = topicDoc._id;
        }

        if (!subtopicValue && subtopicName) {
            const subtopicDoc = await Subtopic.findOne({ name: subtopicName });
            if (!subtopicDoc) return res.status(400).json({ error: `Subtopic '${subtopicName}' not found` });
            subtopicValue = subtopicDoc._id;
        }

        if (!topicValue || !subtopicValue) {
            return res.status(400).json({ error: "Missing topic or subtopic. Provide either IDs or names." });
        }

        // ---- Caching: reuse a recently generated draft for the same params instead of re-calling the AI ----
        // (skipped when forceNew is set, e.g. bulk-generating several distinct questions for the same subtopic)
        if (!forceNew) {
            const cacheWindow = new Date(Date.now() - 24 * 60 * 60 * 1000);
            const cached = await Question.findOne({
                topic: topicValue,
                subtopic: subtopicValue,
                difficulty,
                source: "AI",
                status: "draft",
                createdAt: { $gte: cacheWindow },
            }).sort({ createdAt: -1 });

            if (cached) {
                return res.json({ success: true, message: "Reused a recently generated draft (cache hit)", data: cached, cached: true });
            }
        }

        const prompt = `
You are an aptitude question generator.
Output STRICT JSON only.
No markdown.
No extra text.

Generate ONE ${answerType} aptitude question with a single unambiguous correct answer.

Topic: ${topicName || topicValue}
Subtopic: ${subtopicName || subtopicValue}
Difficulty: ${difficulty}
Constraints: no ambiguous questions, exactly one correct answer, avoid "all/none of the above".

JSON format:
{
  "question_text": "",
  "options": { "A": "", "B": "", "C": "", "D": "" },
  "correct_answer": "A",
  "solution_steps": "",
  "explanation_short": "",
  "tags": [],
  "common_traps": []
}
${answerType === "NUMERIC" ? "\nFor NUMERIC questions, omit \"options\" and set correct_answer to a plain number as a string." : ""}
`;

        const raw = await callGemini(prompt);
        if (!raw) {
            status = "AI_ERROR";
            errorMessage = "Gemini returned an empty response";
            return res.status(502).json({ error: "AI generation failed", details: errorMessage });
        }

        try {
            parsed = JSON.parse(cleanAIResponse(raw));
        } catch (err) {
            status = "INVALID_JSON";
            errorMessage = "Gemini returned invalid JSON";
            return res.status(502).json({ error: "AI generation failed", details: errorMessage });
        }

        const { valid, reasons } = validateGeneratedQuestion(parsed, answerType);
        if (!valid) {
            status = "VALIDATION_FAILED";
            errorMessage = reasons.join("; ");
            return res.status(502).json({ error: "AI question failed validation", details: reasons });
        }

        const question = await Question.create({
            topic: topicValue,
            subtopic: subtopicValue,
            questionText: parsed.question_text,
            options: parsed.options,
            answerType,
            correctAnswer: String(parsed.correct_answer),
            explanation: parsed.explanation_short || parsed.explanation,
            difficulty,
            tags: parsed.tags || [],
            commonTraps: parsed.common_traps || [],
            source: "AI",
            status: "draft",
        });

        res.json({ success: true, message: "AI question created successfully", data: question, cached: false });
    } catch (err) {
        status = "AI_ERROR";
        errorMessage = err.message;
        console.error(err);
        res.status(502).json({ error: "AI generation failed", details: err.message });
    } finally {
        await AiLog.create({
            userId: req.user?.id || null,
            promptType: "GENERATE_QUESTION",
            promptVersion: PROMPT_VERSION,
            inputSummary: `${topicName || topic || ""}/${subtopicName || subtopic || ""} diff=${difficulty}`,
            outputHash: parsed ? hashText(JSON.stringify(parsed)) : null,
            status,
            errorMessage,
            durationMs: Date.now() - startedAt,
        });
    }
});

/**
 * @swagger
 * /api/ai/evaluate-answer:
 *   post:
 *     summary: AI-evaluate a free-text/numeric student answer against a question
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             example:
 *               questionId: 665f3a0b3c2d4f001234abcd
 *               studentAnswer: "42"
 *     responses:
 *       200:
 *         description: Evaluation result
 *       502:
 *         description: AI evaluation failed
 */
router.post("/evaluate-answer", authMiddleware, aiRateLimiter, async (req, res) => {
    const { questionId, studentAnswer } = req.body;
    const startedAt = Date.now();
    let status = "SUCCESS";
    let errorMessage = null;
    let parsed = null;

    try {
        const question = await Question.findById(questionId);
        if (!question) return res.status(404).json({ success: false, message: "Question not found" });

        const prompt = `
You are grading a student's aptitude answer. Output STRICT JSON only. No markdown, no extra text.

Question: ${question.questionText}
Correct answer: ${question.correctAnswer}
Student answer: ${studentAnswer}

Determine if the student's answer is equivalent to the correct answer (accounting for formatting,
units, or equivalent numeric expressions), and classify the primary error type if wrong.

Respond in this exact JSON shape:
{
  "correct": true,
  "errorType": "CONCEPTUAL | CALCULATION | LOGICAL | MISINTERPRETATION | GUESS | TIME_PRESSURE | UNKNOWN | null",
  "feedback": "string"
}
`;

        const raw = await callGemini(prompt);
        if (!raw) {
            status = "AI_ERROR";
            errorMessage = "Gemini returned an empty response";
            return res.status(502).json({ success: false, message: errorMessage });
        }

        try {
            parsed = JSON.parse(cleanAIResponse(raw));
        } catch (err) {
            status = "INVALID_JSON";
            errorMessage = "Gemini returned invalid JSON";
            return res.status(502).json({ success: false, message: errorMessage });
        }

        if (typeof parsed.correct !== "boolean") {
            status = "VALIDATION_FAILED";
            errorMessage = "AI response missing boolean 'correct' field";
            return res.status(502).json({ success: false, message: errorMessage });
        }

        res.json({ success: true, data: parsed });
    } catch (err) {
        status = "AI_ERROR";
        errorMessage = err.message;
        res.status(502).json({ success: false, message: err.message });
    } finally {
        await AiLog.create({
            userId: req.user?.id || null,
            promptType: "EVALUATE_ANSWER",
            promptVersion: PROMPT_VERSION,
            inputSummary: `question=${questionId}`,
            outputHash: parsed ? hashText(JSON.stringify(parsed)) : null,
            status,
            errorMessage,
            durationMs: Date.now() - startedAt,
        });
    }
});

module.exports = router;
