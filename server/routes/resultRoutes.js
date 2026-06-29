const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const {
  submitQuizResult,
  getResultsByUserId,
  getResultById,
  getUserStatistics,
} = require("../controllers/resultController");

// Submit quiz result (protected)
router.post("/", authMiddleware, submitQuizResult);

// Get user statistics (protected)
router.get("/statistics", authMiddleware, getUserStatistics);

// Get results by user ID (protected)
router.get("/user/:userId", authMiddleware, getResultsByUserId);

// Get result by result ID (protected)
router.get("/:resultId", authMiddleware, getResultById);

module.exports = router;
