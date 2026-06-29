const Result = require("../models/Result");
const Question = require("../models/Question");

// Submit quiz result
const submitQuizResult = async (req, res) => {
  try {
    const { category, answers } = req.body;
    const userId = req.user.id;

    if (!category || !answers || !Array.isArray(answers)) {
      return res.status(400).json({
        message: "Please provide category and answers array",
      });
    }

    // Calculate score
    let correctCount = 0;
    const processedAnswers = [];

    for (const answer of answers) {
      const question = await Question.findById(answer.questionId);

      if (!question) {
        return res.status(404).json({
          message: `Question not found: ${answer.questionId}`,
        });
      }

      const isCorrect = question.correctAnswer === answer.selectedAnswer;

      if (isCorrect) {
        correctCount++;
      }

      processedAnswers.push({
        questionId: answer.questionId,
        selectedAnswer: answer.selectedAnswer,
        isCorrect: isCorrect,
      });
    }

    const totalQuestions = answers.length;
    const percentage = Math.round((correctCount / totalQuestions) * 100);

    const result = await Result.create({
      userId,
      category,
      score: correctCount,
      totalQuestions,
      percentage,
      answers: processedAnswers,
    });

    res.status(201).json({
      message: "Quiz submitted successfully",
      result: {
        _id: result._id,
        category: result.category,
        score: result.score,
        totalQuestions: result.totalQuestions,
        percentage: result.percentage,
        submittedAt: result.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get results by user ID
const getResultsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    const results = await Result.find({ userId }).sort({ createdAt: -1 });

    if (results.length === 0) {
      return res.status(200).json({
        message: "No results found for this user",
        results: [],
      });
    }

    res.status(200).json({
      message: "Results fetched successfully",
      results: results,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get result by result ID
const getResultById = async (req, res) => {
  try {
    const { resultId } = req.params;

    const result = await Result.findById(resultId).populate({
      path: "answers.questionId",
      model: "Question",
    });

    if (!result) {
      return res.status(404).json({
        message: "Result not found",
      });
    }

    res.status(200).json({
      message: "Result fetched successfully",
      result: result,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get user statistics
const getUserStatistics = async (req, res) => {
  try {
    const userId = req.user.id;

    const results = await Result.find({ userId });

    if (results.length === 0) {
      return res.status(200).json({
        message: "No attempts yet",
        statistics: {
          testsAttempted: 0,
          averageScore: 0,
          bestScore: 0,
          totalCorrect: 0,
          categoryStats: [],
        },
      });
    }

    // Calculate statistics
    const testsAttempted = results.length;
    const totalScore = results.reduce((sum, result) => sum + result.percentage, 0);
    const averageScore = Math.round(totalScore / testsAttempted);
    const bestScore = Math.max(...results.map((r) => r.percentage));
    const totalCorrect = results.reduce((sum, result) => sum + result.score, 0);

    // Category statistics
    const categoryStats = {};
    results.forEach((result) => {
      if (!categoryStats[result.category]) {
        categoryStats[result.category] = {
          attempts: 0,
          totalScore: 0,
          averageScore: 0,
        };
      }
      categoryStats[result.category].attempts++;
      categoryStats[result.category].totalScore += result.percentage;
      categoryStats[result.category].averageScore = Math.round(
        categoryStats[result.category].totalScore / categoryStats[result.category].attempts
      );
    });

    res.status(200).json({
      message: "Statistics fetched successfully",
      statistics: {
        testsAttempted,
        averageScore,
        bestScore,
        totalCorrect,
        categoryStats,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  submitQuizResult,
  getResultsByUserId,
  getResultById,
  getUserStatistics,
};
