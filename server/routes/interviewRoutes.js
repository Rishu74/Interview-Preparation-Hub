const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const {
  generateInterviewQuestions,
  startInterview,
  submitAnswer,
  completeInterview,
  getInterviewHistory,
  getInterviewById,
  getInterviewStatistics,
} = require("../controllers/InterviewController");

/**
 * Interview Routes
 * All routes require authentication via authMiddleware
 */

/**
 * POST /api/interview/generate
 * Generate interview questions for a specific topic using Gemini AI
 * @requires authentication
 * @body {string} topic - The topic for interview questions
 * @returns {Object} Generated interview questions
 */
router.post("/generate", authMiddleware, generateInterviewQuestions);

/**
 * POST /api/interview/start
 * Start a new interview session with predefined questions
 * @requires authentication
 * @body {string} category - The interview category
 * @returns {Object} Interview session details
 */
router.post("/start", authMiddleware, startInterview);

/**
 * POST /api/interview/:sessionId/answer
 * Submit an answer to an interview question
 * @requires authentication
 * @param {string} sessionId - The interview session ID
 * @body {number} questionId - The question ID
 * @body {string} answer - The user's answer
 * @returns {Object} AI feedback for the answer
 */
router.post("/:sessionId/answer", authMiddleware, submitAnswer);

/**
 * PUT /api/interview/:sessionId/complete
 * Mark an interview session as complete and get feedback
 * @requires authentication
 * @param {string} sessionId - The interview session ID
 * @returns {Object} Interview results and overall feedback
 */
router.put("/:sessionId/complete", authMiddleware, completeInterview);

/**
 * GET /api/interview/history
 * Get all interview history for the authenticated user
 * @requires authentication
 * @returns {Object} Array of past interview sessions
 */
router.get("/history", authMiddleware, getInterviewHistory);

/**
 * GET /api/interview/statistics
 * Get interview statistics and performance metrics
 * @requires authentication
 * @returns {Object} User's interview statistics and category performance
 */
router.get("/statistics", authMiddleware, getInterviewStatistics);

/**
 * GET /api/interview/:sessionId
 * Get details of a specific interview session
 * @requires authentication
 * @param {string} sessionId - The interview session ID
 * @returns {Object} Complete interview session details
 */
router.get("/:sessionId", authMiddleware, getInterviewById);

module.exports = router;
