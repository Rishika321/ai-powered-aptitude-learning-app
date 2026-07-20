const express = require("express");
const router = express.Router();

const { submitAttempt, getAttemptHistory } = require("../controllers/attemptControllers");

const authMiddleware = require("../middlewares/authMiddleware");

/**
 * @swagger
 * tags:
 *   name: Attempts
 *   description: APIs related to question attempts
 */

/**
 * @swagger
 * /api/attempts:
 *   post:
 *     summary: Submit a question attempt
 *     tags: [Attempts]
 *     description: Records a student's answer attempt for a question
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
 *               answer: B
 *               timeTaken: 25
 *     responses:
 *       200:
 *         description: Attempt recorded successfully
 */
router.post("/", authMiddleware, submitAttempt);

/**
 * @swagger
 * /api/attempts/history:
 *   get:
 *     summary: Get attempt history
 *     tags: [Attempts]
 *     description: Returns the history of attempts for the logged-in student
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Attempt history returned
 */
router.get("/history", authMiddleware, getAttemptHistory);

module.exports = router;