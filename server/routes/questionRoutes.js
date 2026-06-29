const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const {
  getQuestionsByCategory,
  addQuestion,
  getQuestionById,
  getAllQuestions,
} = require("../controllers/questionController");

// Get questions by category (public)
router.get("/:category", getQuestionsByCategory);

// Get all questions (admin only - protected)
router.get("/", authMiddleware, getAllQuestions);

// Get specific question by ID (protected)
router.get("/id/:id", authMiddleware, getQuestionById);

// Add new question (admin only - protected)
router.post("/", authMiddleware, addQuestion);

module.exports = router;
