const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { getDashboardStatistics } = require("../controllers/dashboardController");

// Get complete dashboard statistics (protected)
router.get("/statistics", authMiddleware, getDashboardStatistics);

module.exports = router;
