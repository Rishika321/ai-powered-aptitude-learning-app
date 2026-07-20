const Attempt = require("../models/Attempt");
const Mastery = require("../models/Mastery");
const Question = require("../models/Question");
const User = require("../models/User");
const { generateAIFeedback } = require("../services/aiFeedbackService");
const { updateSpacedRepetition, updateStreak } = require("../utils/learningEngine");
const { getMarksForDifficulty } = require("../utils/marks");

const NUMERIC_TOLERANCE = 0.01;

function isAnswerCorrect(question, submittedAnswer) {
    if (question.answerType === "NUMERIC") {
        const expected = Number(question.correctAnswer);
        const actual = Number(submittedAnswer);
        if (Number.isNaN(expected) || Number.isNaN(actual)) return false;
        return Math.abs(expected - actual) <= NUMERIC_TOLERANCE;
    }

    // MCQ: case-insensitive, trimmed comparison so "a" / "A " both match "A"
    return String(question.correctAnswer).trim().toLowerCase() === String(submittedAnswer).trim().toLowerCase();
}

/**
 * POST /api/attempts
 * Save student attempt, generate AI feedback (if wrong), update mastery
 * (with spaced-repetition scheduling), and update the student's streak.
 */
exports.submitAttempt = async (req, res) => {
    try {
        const userId = req.user.id;
        const {
            questionId,
            answer,
            timeTaken = 0,
            hintUsed = false,
            explanationViewed = false,
        } = req.body;

        if (!questionId || answer === undefined || answer === null) {
            return res.status(400).json({ success: false, message: "questionId and answer are required" });
        }

        const question = await Question.findById(questionId);
        if (!question || question.status !== "approved") {
            return res.status(404).json({ success: false, message: "Question not found" });
        }

        const correct = isAnswerCorrect(question, answer);
        const marks = correct ? getMarksForDifficulty(question.difficulty) : 0;

        const attemptData = {
            userId,
            questionId,
            answer,
            correct,
            timeTaken,
            hintUsed,
            explanationViewed,
            difficulty: question.difficulty,
            marks,
        };

        // AI feedback only for wrong answers, and never blocks saving the attempt
        if (!correct) {
            try {
                const aiFeedback = await generateAIFeedback({
                    questionText: question.questionText,
                    options: question.options,
                    correctAnswer: question.correctAnswer,
                    studentAnswer: answer,
                    difficulty: question.difficulty,
                    subtopic: question.subtopic,
                });
                attemptData.aiFeedback = aiFeedback;
            } catch (aiError) {
                console.error("AI feedback failed:", aiError.message);
            }
        }

        const attempt = await Attempt.create(attemptData);

        // ---- Mastery update ----
        let mastery = await Mastery.findOne({ userId, subtopicId: question.subtopic });
        if (!mastery) {
            mastery = await Mastery.create({
                userId,
                subtopicId: question.subtopic,
                topicId: question.topic,
            });
        } else if (!mastery.topicId) {
            mastery.topicId = question.topic; 
        }

        const delta = correct ? 0.1 * (1 - mastery.masteryScore) : -0.1 * mastery.masteryScore;
        mastery.masteryScore = Math.min(1, Math.max(0, mastery.masteryScore + delta));
        updateSpacedRepetition(mastery, correct);
        await mastery.save();

        // ---- Streak update ----
        const user = await User.findById(userId);
        if (user) {
            updateStreak(user);
            await user.save();
        }

        return res.status(201).json({
            success: true,
            correct,
            marks,
            aiFeedback: attempt.aiFeedback || null,
            mastery,
            attempt,
            streak: user ? user.streak : null,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * GET /api/attempts/history
 */
exports.getAttemptHistory = async (req, res) => {
    try {
        const userId = req.user.id;
        const limit = Math.min(Math.max(Number(req.query.limit) || 0, 0), 100) || 0;

        let query = Attempt.find({ userId })
            .sort({ createdAt: -1 })
            .populate({
                path: "questionId",
                select: "questionText topic subtopic difficulty",
                populate: [{ path: "topic", select: "name" }, { path: "subtopic", select: "name" }],
            });

        if (limit) query = query.limit(limit);

        const attempts = await query;

        return res.status(200).json({ success: true, attempts });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
};
