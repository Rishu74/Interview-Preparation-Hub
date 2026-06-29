const mongoose = require("mongoose");

const interviewSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: ["Java", "DBMS", "OOP", "Data Structures", "MERN Stack"],
    },
    questions: [
      {
        questionId: mongoose.Schema.Types.ObjectId,
        question: String,
        userAnswer: String,
        aiFeedback: String,
      },
    ],
    answers: [String],
    feedback: {
      overall: String,
      strengths: [String],
      weaknesses: [String],
      improvementSuggestions: [String],
    },
    score: {
      type: Number,
      default: 0,
    },
    duration: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["in-progress", "completed"],
      default: "in-progress",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("InterviewSession", interviewSessionSchema);
