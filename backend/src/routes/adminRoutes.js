const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");
const isAdmin = require("../middlewares/isAdmin");
const AiLog = require("../models/AiLog");

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin-only audit and moderation APIs
 */

/**
 * @swagger
 * /api/admin/ai-logs:
 *   get:
 *     summary: List AI prompt/response audit logs (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: promptType
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: AI logs returned
 */
router.get("/ai-logs", authMiddleware, isAdmin, async (req, res) => {
    try {
        const { promptType, status, limit = 50 } = req.query;
        const filter = {};
        if (promptType) filter.promptType = promptType;
        if (status) filter.status = status;

        const logs = await AiLog.find(filter)
            .sort({ createdAt: -1 })
            .limit(Math.min(Number(limit) || 50, 200))
            .populate("userId", "name email");

        res.status(200).json({ success: true, count: logs.length, data: logs });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
