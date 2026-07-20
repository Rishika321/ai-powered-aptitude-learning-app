const Mastery = require("../models/Mastery");
const Question = require("../models/Question");
const { getStudyPlan } = require("../services/studyPlanService");

/**
 * GET /api/recommendations/next
 * Picks the next question for a student:
 * 1) Prefer subtopics that are due for spaced-repetition review
 * 2) Otherwise fall back to weighted selection: 60% weak / 30% medium / 10% strong
 */
exports.getNextQuestion = async (req, res) => {
    try {
        const userId = req.user.id;

        const masteries = await Mastery.find({ userId });
        if (!masteries.length) {
            return res.status(200).json({ success: true, message: "No mastery data found, start anywhere", data: [] });
        }

        const now = new Date();
        const dueForReview = masteries.filter((m) => m.nextReviewAt && m.nextReviewAt <= now);

        let chosenSubtopic;

        if (dueForReview.length) {
            chosenSubtopic = dueForReview[Math.floor(Math.random() * dueForReview.length)].subtopicId;
        } else {
            const weak = masteries.filter((m) => m.masteryScore < 0.4).map((m) => m.subtopicId);
            const medium = masteries.filter((m) => m.masteryScore >= 0.4 && m.masteryScore < 0.7).map((m) => m.subtopicId);
            const strong = masteries.filter((m) => m.masteryScore >= 0.7).map((m) => m.subtopicId);

            const random = Math.random();
            if (random < 0.6 && weak.length) {
                chosenSubtopic = weak[Math.floor(Math.random() * weak.length)];
            } else if (random < 0.9 && medium.length) {
                chosenSubtopic = medium[Math.floor(Math.random() * medium.length)];
            } else if (strong.length) {
                chosenSubtopic = strong[Math.floor(Math.random() * strong.length)];
            } else {
                chosenSubtopic = masteries[Math.floor(Math.random() * masteries.length)].subtopicId;
            }
        }

        const question = await Question.findOne({
            subtopic: chosenSubtopic,
            status: "approved",
        }).sort({ createdAt: -1 });

        if (!question) {
            return res.status(404).json({ success: false, message: "No question available for this subtopic" });
        }

        res.status(200).json({
            success: true,
            dueForReview: dueForReview.length > 0,
            data: question,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * GET /api/recommendations/study-plan
 * AI-generated: 3 weak subtopics, 1 revision subtopic, next 10-question plan.
 */
exports.getPersonalizedStudyPlan = async (req, res) => {
    try {
        const plan = await getStudyPlan(req.user.id);
        res.status(200).json({ success: true, data: plan });
    } catch (error) {
        res.status(502).json({ success: false, message: "Could not generate study plan", error: error.message });
    }
};
