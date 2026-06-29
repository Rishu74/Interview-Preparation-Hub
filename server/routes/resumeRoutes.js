const express = require("express");
const multer = require("multer");
const authMiddleware = require("../middleware/authMiddleware");
const {
  analyzeResume,
  getResumeHistory,
  getResumeById,
  deleteResume,
} = require("../controllers/resumeController");

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage(); // Store file in memory
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  },
});

// Apply authentication middleware to all routes
router.use(authMiddleware);

// POST: Analyze resume
router.post("/analyze", upload.single("resume"), analyzeResume);

// GET: Get all resume history for user
router.get("/history", getResumeHistory);

// GET: Get specific resume by ID
router.get("/:id", getResumeById);

// DELETE: Delete resume by ID
router.delete("/:id", deleteResume);

module.exports = router;
