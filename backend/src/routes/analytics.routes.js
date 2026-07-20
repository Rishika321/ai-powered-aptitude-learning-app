const express = require("express");
const router = express.Router();

const auth = require("../middlewares/authMiddleware");

const {
    getOverallAccuracy,
    getTopicPerformance,
    getWeakSubtopics,
    getTimeAnalytics,
    getAdminOverview,
    getStudentsPerformance,
    getAdminTopicsAnalytics,
    getStudentProgress,
    getQuestionAnalytics,
    getStudentInsights,
    getLeaderboard
} = require("../controllers/studentAnalytics.controller");

router.use(auth);

/**
 * @swagger
 * tags:
 *   name: Analytics
 *   description: Student and Admin analytics APIs
 */

/**
 * @swagger
 * /api/analytics/student/accuracy:
 *   get:
 *     summary: Get overall student accuracy
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Overall accuracy returned
 */
router.get("/student/accuracy", getOverallAccuracy);

/**
 * @swagger
 * /api/analytics/student/topics:
 *   get:
 *     summary: Get topic performance for student
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Topic performance returned
 */
router.get("/student/topics", getTopicPerformance);

/**
 * @swagger
 * /api/analytics/student/weak-subtopics:
 *   get:
 *     summary: Get weak subtopics for student
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Weak subtopics returned
 */
router.get("/student/weak-subtopics", getWeakSubtopics);

/**
 * @swagger
 * /api/analytics/student/time:
 *   get:
 *     summary: Get time analytics
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Time analytics returned
 */
router.get("/student/time", getTimeAnalytics);

/**
 * @swagger
 * /api/analytics/admin/overview:
 *   get:
 *     summary: Admin overview analytics
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Admin overview returned
 */
router.get("/admin/overview", getAdminOverview);

/**
 * @swagger
 * /api/analytics/admin/students:
 *   get:
 *     summary: Get student performance analytics
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Student performance returned
 */
router.get("/admin/students", getStudentsPerformance);

/**
 * @swagger
 * /api/analytics/admin/topics:
 *   get:
 *     summary: Get topic analytics for admin
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Topic analytics returned
 */
router.get("/admin/topics", getAdminTopicsAnalytics);

/**
 * @swagger
 * /api/analytics/student/progress:
 *   get:
 *     summary: Get student progress
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Student progress returned
 */
router.get("/student/progress", getStudentProgress);

/**
 * @swagger
 * /api/analytics/admin/questions:
 *   get:
 *     summary: Get question analytics for admin
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Question analytics returned
 */
router.get("/admin/questions", getQuestionAnalytics);

/**
 * @swagger
 * /api/analytics/student/insights:
 *   get:
 *     summary: Get AI learning insights for student
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: AI insights generated
 */
router.get("/student/insights", getStudentInsights);

/**
 * @swagger
 * /api/analytics/leaderboard:
 *   get:
 *     summary: Get leaderboard ranking
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Leaderboard returned
 */
router.get("/leaderboard", getLeaderboard);

module.exports = router;
