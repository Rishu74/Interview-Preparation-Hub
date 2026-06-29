const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    analysis: {
      score: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
      },
      strengths: [String],
      weaknesses: [String],
      missingSkills: [String],
      suggestions: [String],
    },
    rawText: {
      type: String,
      required: true,
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resume", resumeSchema);
