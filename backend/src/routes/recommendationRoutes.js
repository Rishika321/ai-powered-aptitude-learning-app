const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authMiddleware");
const aiRateLimiter = require("../middlewares/aiRateLimiter");
const { getNextQuestion, getPersonalizedStudyPlan } = require("../controllers/recommendationControllers");

/**
 * @swagger
 * tags:
 *   name: Recommendations
 *   description: AI-powered question recommendation APIs
 */

/**
 * @swagger
 * /api/recommendations/next:
 *   get:
 *     summary: Get next recommended question
 *     tags: [Recommendations]
 *     description: Returns the next AI-recommended question for the logged-in student
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Recommended question returned
 *       401:
 *         description: Unauthorized
 */
router.get("/next", authMiddleware, getNextQuestion);

/**
 * @swagger
 * /api/recommendations/study-plan:
 *   get:
 *     summary: Get an AI-generated personalized study plan
 *     tags: [Recommendations]
 *     description: Returns 3 weak subtopics, 1 revision subtopic, and a next-10-question plan based on mastery + recent attempts
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Study plan returned
 *       502:
 *         description: AI generation failed
 */
router.get("/study-plan", authMiddleware, aiRateLimiter, getPersonalizedStudyPlan);

module.exports = router;