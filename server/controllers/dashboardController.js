const Result = require("../models/Result");
const InterviewSession = require("../models/InterviewSession");
const User = require("../models/User");

// Get complete dashboard statistics
const getDashboardStatistics = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch user info
    const user = await User.findById(userId).select("name email");

    // Fetch all test results
    const testResults = await Result.find({ userId }).sort({ createdAt: -1 });

    // Fetch all interview sessions
    const interviewSessions = await InterviewSession.find({ userId }).sort({
      createdAt: -1,
    });

    // Calculate MCQ Statistics
    let mcqStats = {
      testsAttempted: 0,
      averageScore: 0,
      bestScore: 0,
      totalCorrect: 0,
      categoryStats: {},
    };

    if (testResults.length > 0) {
      mcqStats.testsAttempted = testResults.length;
      const totalScore = testResults.reduce((sum, result) => sum + result.percentage, 0);
      mcqStats.averageScore = Math.round(totalScore / testResults.length);
      mcqStats.bestScore = Math.max(...testResults.map((r) => r.percentage));
      mcqStats.totalCorrect = testResults.reduce((sum, result) => sum + result.score, 0);

      // Category-wise statistics
      testResults.forEach((result) => {
        if (!mcqStats.categoryStats[result.category]) {
          mcqStats.categoryStats[result.category] = {
            attempts: 0,
            totalScore: 0,
            averageScore: 0,
            bestScore: 0,
          };
        }
        mcqStats.categoryStats[result.category].attempts++;
        mcqStats.categoryStats[result.category].totalScore += result.percentage;
        mcqStats.categoryStats[result.category].bestScore = Math.max(
          mcqStats.categoryStats[result.category].bestScore || 0,
          result.percentage
        );
        mcqStats.categoryStats[result.category].averageScore = Math.round(
          mcqStats.categoryStats[result.category].totalScore /
            mcqStats.categoryStats[result.category].attempts
        );
      });
    }

    // Calculate Interview Statistics
    let interviewStats = {
      interviewsCompleted: 0,
      averageScore: 0,
      bestScore: 0,
      categoryStats: {},
    };

    const completedInterviews = interviewSessions.filter((s) => s.status === "completed");

    if (completedInterviews.length > 0) {
      interviewStats.interviewsCompleted = completedInterviews.length;
      const totalScore = completedInterviews.reduce((sum, session) => sum + session.score, 0);
      interviewStats.averageScore = Math.round(totalScore / completedInterviews.length);
      interviewStats.bestScore = Math.max(...completedInterviews.map((s) => s.score));

      // Category-wise interview statistics
      completedInterviews.forEach((session) => {
        if (!interviewStats.categoryStats[session.category]) {
          interviewStats.categoryStats[session.category] = {
            attempts: 0,
            totalScore: 0,
            averageScore: 0,
            bestScore: 0,
          };
        }
        interviewStats.categoryStats[session.category].attempts++;
        interviewStats.categoryStats[session.category].totalScore += session.score;
        interviewStats.categoryStats[session.category].bestScore = Math.max(
          interviewStats.categoryStats[session.category].bestScore || 0,
          session.score
        );
        interviewStats.categoryStats[session.category].averageScore = Math.round(
          interviewStats.categoryStats[session.category].totalScore /
            interviewStats.categoryStats[session.category].attempts
        );
      });
    }

    // Get recent test history (last 5)
    const recentTests = testResults.slice(0, 5).map((result) => ({
      _id: result._id,
      category: result.category,
      score: result.score,
      percentage: result.percentage,
      totalQuestions: result.totalQuestions,
      date: result.createdAt,
      type: "mcq",
    }));

    // Get recent interview history (last 5)
    const recentInterviews = completedInterviews.slice(0, 5).map((session) => ({
      _id: session._id,
      category: session.category,
      score: session.score,
      percentage: session.score,
      date: session.updatedAt,
      type: "interview",
    }));

    // Combine and sort recent activities (limit to 10)
    const recentActivity = [...recentTests, ...recentInterviews]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);

    // Prepare category-wise chart data
    const allCategories = new Set([
      ...Object.keys(mcqStats.categoryStats),
      ...Object.keys(interviewStats.categoryStats),
    ]);

    const chartData = {
      categories: Array.from(allCategories).sort(),
      mcqAverages: [],
      interviewAverages: [],
    };

    chartData.categories.forEach((category) => {
      chartData.mcqAverages.push(mcqStats.categoryStats[category]?.averageScore || 0);
      chartData.interviewAverages.push(
        interviewStats.categoryStats[category]?.averageScore || 0
      );
    });

    res.status(200).json({
      message: "Dashboard statistics fetched successfully",
      user: {
        name: user.name,
        email: user.email,
      },
      mcqStats,
      interviewStats,
      recentActivity,
      chartData,
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);
    res.status(500).json({
      message: error.message || "Failed to fetch dashboard statistics",
    });
  }
};

module.exports = {
  getDashboardStatistics,
};
