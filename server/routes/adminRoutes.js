const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const {
  getAllUsers,
  getMCQResults,
  getResumeAnalyses,
  getInterviewSessions,
  getAdminDashboardStats,
} = require("../controllers/adminController");

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

// Admin dashboard statistics
router.get("/stats", getAdminDashboardStats);

// User management
router.get("/users", getAllUsers);

// MCQ results
router.get("/results", getMCQResults);

// Resume analyses
router.get("/resumes", getResumeAnalyses);

// Interview sessions
router.get("/interviews", getInterviewSessions);

module.exports = router;
