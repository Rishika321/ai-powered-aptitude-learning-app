const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");
const isSuperAdmin = require("../middlewares/isSuperAdmin");
const isAdmin = require("../middlewares/isAdmin");
const {
    getProfile,
    updateProfile,
    changePassword,
    updateOnboarding,
    listUsers,
    promoteToAdmin,
    demoteToStudent,
} = require("../controllers/userController");

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Profile, onboarding, and admin user management APIs
 */

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     summary: Get the logged-in user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile returned
 */
router.get("/me", authMiddleware, getProfile);

/**
 * @swagger
 * /api/users/me:
 *   patch:
 *     summary: Update the logged-in user's profile (name)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             example:
 *               name: "Jane Doe"
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.patch("/me", authMiddleware, updateProfile);

/**
 * @swagger
 * /api/users/me/password:
 *   patch:
 *     summary: Change the logged-in user's password
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             example:
 *               currentPassword: "oldSecret123"
 *               newPassword: "newSecret456"
 *     responses:
 *       200:
 *         description: Password updated
 *       400:
 *         description: Current password incorrect or new password too short
 */
router.patch("/me/password", authMiddleware, changePassword);

/**
 * @swagger
 * /api/users/onboarding:
 *   patch:
 *     summary: Submit/update the student onboarding survey
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             example:
 *               grade: "12"
 *               examTarget: "CAT"
 *               dailyGoalMinutes: 30
 *               strengths: ["Verbal"]
 *               weaknesses: ["Quant"]
 *     responses:
 *       200:
 *         description: Onboarding saved
 */
router.patch("/onboarding", authMiddleware, updateOnboarding);

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: List users (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *         description: Optional filter by role (student/admin/superadmin)
 *     responses:
 *       200:
 *         description: List of users
 */
router.get("/", authMiddleware, isAdmin, listUsers);

/**
 * @swagger
 * /api/users/{id}/promote:
 *   patch:
 *     summary: Promote a user to admin
 *     tags: [Users]
 *     description: Only super-admin can promote a user to admin role
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: User ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User promoted to admin successfully
 *       400:
 *         description: User is already an admin
 *       404:
 *         description: User not found
 */
router.patch("/:id/promote", authMiddleware, isSuperAdmin, promoteToAdmin);

/**
 * @swagger
 * /api/users/{id}/demote:
 *   patch:
 *     summary: Demote an admin back to student
 *     tags: [Users]
 *     description: Only super-admin can demote an admin
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User demoted successfully
 */
router.patch("/:id/demote", authMiddleware, isSuperAdmin, demoteToStudent);

module.exports = router;
