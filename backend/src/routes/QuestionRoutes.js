const express = require("express");
const router = express.Router();

const Question = require("../models/Question");
const authMiddleware = require("../middlewares/authMiddleware");
const isAdmin = require("../middlewares/isAdmin");
const { approveQuestion } = require("../controllers/questionController");

/**
 * @swagger
 * tags:
 *   name: Questions
 *   description: Question management APIs
 */

/**
 * @swagger
 * /api/questions:
 *   get:
 *     summary: Get all approved questions
 *     tags: [Questions]
 *     description: Fetch all approved questions for students
 *     responses:
 *       200:
 *         description: List of approved questions
 */
router.get("/", async (req, res) => {
    try {
        const questions = await Question.find({ status: "approved" })
            .populate("topic")
            .populate("subtopic")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: questions.length,
            data: questions,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch questions",
            error: error.message,
        });
    }
});

/**
 * @swagger
 * /api/questions/drafts:
 *   get:
 *     summary: Get draft questions (Admin only)
 *     tags: [Questions]
 *     description: Fetch all draft questions awaiting approval
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Draft questions returned
 */
router.get(
    "/drafts",
    authMiddleware,
    isAdmin,
    async (req, res) => {
        try {
            const drafts = await Question.find({ status: "draft" })
                .populate("topic")
                .populate("subtopic")
                .sort({ createdAt: -1 });

            res.status(200).json({
                success: true,
                count: drafts.length,
                data: drafts,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Failed to fetch draft questions",
                error: error.message,
            });
        }
    }
);

/**
 * @swagger
 * /api/questions/{id}/approve:
 *   patch:
 *     summary: Approve a draft question
 *     tags: [Questions]
 *     description: Admin approves a draft question
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Question ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Question approved successfully
 */
router.patch("/:id/approve", authMiddleware, isAdmin, approveQuestion);

/**
 * @swagger
 * /api/questions/{id}:
 *   delete:
 *     summary: Delete a draft question
 *     tags: [Questions]
 *     description: Admin deletes a draft question
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Question ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Draft question deleted
 */
router.delete(
    "/:id",
    authMiddleware,
    isAdmin,
    async (req, res) => {
        try {
            const { id } = req.params;

            const question = await Question.findById(id);

            if (!question) {
                return res.status(404).json({ message: "Question not found" });
            }

            if (question.status !== "draft") {
                return res.status(400).json({
                    message: "Only draft questions can be deleted",
                });
            }

            await Question.findByIdAndDelete(id);

            res.status(200).json({
                success: true,
                message: "Draft question deleted successfully",
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Failed to delete question",
                error: error.message,
            });
        }
    }
);

/**
 * @swagger
 * /api/questions/{id}/reject:
 *   patch:
 *     summary: Reject a draft question
 *     tags: [Questions]
 *     description: Admin rejects a draft question
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Question ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Draft question rejected
 */
router.patch("/:id/reject", authMiddleware, isAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const question = await Question.findById(id);
        if (!question) {
            return res.status(404).json({ success: false, message: "Question not found" });
        }

        if (question.status !== "draft") {
            return res.status(400).json({
                success: false,
                message: "Only draft questions can be rejected",
            });
        }

        question.status = "rejected";
        question.rejectedAt = new Date();
        question.rejectedBy = req.user.id;

        await question.save();

        res.status(200).json({
            success: true,
            message: "Draft question rejected successfully",
            data: question,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to reject question",
            error: error.message,
        });
    }
});

module.exports = router;