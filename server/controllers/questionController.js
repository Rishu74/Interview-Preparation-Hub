const Question = require("../models/Question");

// Get all questions by category
const getQuestionsByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    // Validate category
    const validCategories = ["JavaScript", "React", "Node.js", "Database", "DSA", "General"];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        message: "Invalid category",
      });
    }

    const questions = await Question.find({ category });

    if (questions.length === 0) {
      return res.status(404).json({
        message: "No questions found for this category",
      });
    }

    res.status(200).json({
      message: "Questions fetched successfully",
      questions: questions,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Add new question (Admin only)
const addQuestion = async (req, res) => {
  try {
    const { question, options, correctAnswer, category, difficulty } = req.body;

    // Validation
    if (!question || !options || options.length !== 4 || correctAnswer === undefined || !category || !difficulty) {
      return res.status(400).json({
        message: "Please provide all required fields: question, options (4), correctAnswer, category, difficulty",
      });
    }

    if (typeof correctAnswer !== "number" || correctAnswer < 0 || correctAnswer > 3) {
      return res.status(400).json({
        message: "correctAnswer must be between 0 and 3",
      });
    }

    const newQuestion = await Question.create({
      question,
      options,
      correctAnswer,
      category,
      difficulty,
    });

    res.status(201).json({
      message: "Question added successfully",
      question: newQuestion,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get question by ID (without correct answer for quiz)
const getQuestionById = async (req, res) => {
  try {
    const { id } = req.params;

    const question = await Question.findById(id).select("-correctAnswer");

    if (!question) {
      return res.status(404).json({
        message: "Question not found",
      });
    }

    res.status(200).json({
      message: "Question fetched successfully",
      question: question,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get all questions with correct answers (for admin/verification)
const getAllQuestions = async (req, res) => {
  try {
    const questions = await Question.find();

    res.status(200).json({
      message: "All questions fetched successfully",
      questions: questions,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getQuestionsByCategory,
  addQuestion,
  getQuestionById,
  getAllQuestions,
};
