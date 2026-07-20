const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");
const isAdmin = require("../middlewares/isAdmin");
const {
    createTopic,
    listTopics,
    updateTopic,
    deleteTopic,
    createSubtopic,
    listSubtopics,
    updateSubtopic,
    deleteSubtopic,
} = require("../controllers/topicController");

/**
 * @swagger
 * tags:
 *   name: Topics
 *   description: Topic and subtopic management APIs
 */

/**
 * @swagger
 * /api/topics:
 *   post:
 *     summary: Create a new topic (Admin only)
 *     tags: [Topics]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             example:
 *               name: Quantitative Aptitude
 *               description: Questions related to quantitative reasoning
 *     responses:
 *       201:
 *         description: Topic created successfully
 */
router.post("/", authMiddleware, isAdmin, createTopic);

/**
 * @swagger
 * /api/topics:
 *   get:
 *     summary: Get all topics
 *     tags: [Topics]
 *     responses:
 *       200:
 *         description: List of topics
 */
router.get("/", listTopics);

/**
 * @swagger
 * /api/topics/{topicId}:
 *   patch:
 *     summary: Update a topic (Admin only)
 *     tags: [Topics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: topicId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Topic updated
 */
router.patch("/:topicId", authMiddleware, isAdmin, updateTopic);

/**
 * @swagger
 * /api/topics/{topicId}:
 *   delete:
 *     summary: Delete a topic (Admin only, must have no subtopics)
 *     tags: [Topics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: topicId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Topic deleted
 */
router.delete("/:topicId", authMiddleware, isAdmin, deleteTopic);

/**
 * @swagger
 * /api/topics/{topicId}/subtopics:
 *   post:
 *     summary: Create a subtopic (Admin only)
 *     tags: [Topics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: topicId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             example:
 *               name: Percentages
 *               description: Questions related to percentages
 *     responses:
 *       201:
 *         description: Subtopic created successfully
 */
router.post("/:topicId/subtopics", authMiddleware, isAdmin, createSubtopic);

/**
 * @swagger
 * /api/topics/{topicId}/subtopics:
 *   get:
 *     summary: Get subtopics by topic
 *     tags: [Topics]
 *     parameters:
 *       - in: path
 *         name: topicId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of subtopics
 */
router.get("/:topicId/subtopics", listSubtopics);

/**
 * @swagger
 * /api/topics/{topicId}/subtopics/{subtopicId}:
 *   patch:
 *     summary: Update a subtopic (Admin only)
 *     tags: [Topics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: topicId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: subtopicId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Subtopic updated
 */
router.patch("/:topicId/subtopics/:subtopicId", authMiddleware, isAdmin, updateSubtopic);

/**
 * @swagger
 * /api/topics/{topicId}/subtopics/{subtopicId}:
 *   delete:
 *     summary: Delete a subtopic (Admin only, must have no questions)
 *     tags: [Topics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: topicId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: subtopicId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Subtopic deleted
 */
router.delete("/:topicId/subtopics/:subtopicId", authMiddleware, isAdmin, deleteSubtopic);

module.exports = router;
