const User = require("../models/User");
const Result = require("../models/Result");
const InterviewSession = require("../models/InterviewSession");
const Resume = require("../models/Resume");

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}, "-password").select(
      "name email role createdAt"
    );

    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const mcqCount = await Result.countDocuments({ userId: user._id });
        const interviewCount = await InterviewSession.countDocuments({
          userId: user._id,
        });
        const resumeCount = await Resume.countDocuments({ userId: user._id });

        return {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
          mcqAttempts: mcqCount,
          interviewAttempts: interviewCount,
          resumeAnalyses: resumeCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      total: usersWithStats.length,
      data: usersWithStats,
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch users",
      error: error.message,
    });
  }
};

// Get MCQ results
const getMCQResults = async (req, res) => {
  try {
    const { page = 1, limit = 10, userId, category } = req.query;
    const skip = (page - 1) * limit;

    const query = {};
    if (userId) query.userId = userId;
    if (category) query.category = category;

    const results = await Result.find(query)
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Result.countDocuments(query);

    const formattedResults = results.map((result) => ({
      _id: result._id,
      userId: result.userId?._id,
      userName: result.userId?.name || "Unknown",
      userEmail: result.userId?.email || "N/A",
      category: result.category,
      score: result.score,
      totalQuestions: result.totalQuestions,
      percentage: result.percentage,
      createdAt: result.createdAt,
    }));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      data: formattedResults,
    });
  } catch (error) {
    console.error("Error fetching MCQ results:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch MCQ results",
      error: error.message,
    });
  }
};

// Get resume analyses
const getResumeAnalyses = async (req, res) => {
  try {
    const { page = 1, limit = 10, userId } = req.query;
    const skip = (page - 1) * limit;

    const query = {};
    if (userId) query.userId = userId;

    const resumes = await Resume.find(query)
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Resume.countDocuments(query);

    const formattedResumes = resumes.map((resume) => ({
      _id: resume._id,
      userId: resume.userId?._id,
      userName: resume.userId?.name || "Unknown",
      userEmail: resume.userId?.email || "N/A",
      fileName: resume.fileName,
      fileSize: resume.fileSize,
      score: resume.analysis?.score || 0,
      strengths: resume.analysis?.strengths?.length || 0,
      weaknesses: resume.analysis?.weaknesses?.length || 0,
      missingSkills: resume.analysis?.missingSkills?.length || 0,
      createdAt: resume.createdAt,
    }));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      data: formattedResumes,
    });
  } catch (error) {
    console.error("Error fetching resume analyses:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch resume analyses",
      error: error.message,
    });
  }
};

// Get interview sessions
const getInterviewSessions = async (req, res) => {
  try {
    const { page = 1, limit = 10, userId, category, status } = req.query;
    const skip = (page - 1) * limit;

    const query = {};
    if (userId) query.userId = userId;
    if (category) query.category = category;
    if (status) query.status = status;

    const interviews = await InterviewSession.find(query)
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await InterviewSession.countDocuments(query);

    const formattedInterviews = interviews.map((interview) => ({
      _id: interview._id,
      userId: interview.userId?._id,
      userName: interview.userId?.name || "Unknown",
      userEmail: interview.userId?.email || "N/A",
      category: interview.category,
      score: interview.score,
      status: interview.status,
      duration: interview.duration,
      createdAt: interview.createdAt,
    }));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      data: formattedInterviews,
    });
  } catch (error) {
    console.error("Error fetching interview sessions:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch interview sessions",
      error: error.message,
    });
  }
};

// Get dashboard statistics
const getAdminDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const adminUsers = await User.countDocuments({ role: "admin" });
    const regularUsers = await User.countDocuments({ role: "user" });

    const totalMCQAttempts = await Result.countDocuments();
    const averageMCQScore = await Result.aggregate([
      {
        $group: {
          _id: null,
          avgScore: { $avg: "$percentage" },
        },
      },
    ]);

    const totalResumeAnalyses = await Resume.countDocuments();
    const averageResumeScore = await Resume.aggregate([
      {
        $group: {
          _id: null,
          avgScore: { $avg: "$analysis.score" },
        },
      },
    ]);

    const totalInterviews = await InterviewSession.countDocuments();
    const completedInterviews = await InterviewSession.countDocuments({
      status: "completed",
    });
    const averageInterviewScore = await InterviewSession.aggregate([
      {
        $group: {
          _id: null,
          avgScore: { $avg: "$score" },
        },
      },
    ]);

    // Category-wise breakdowns
    const mcqByCategory = await Result.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          avgScore: { $avg: "$percentage" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const interviewByCategory = await InterviewSession.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          avgScore: { $avg: "$score" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          admins: adminUsers,
          regular: regularUsers,
        },
        mcq: {
          total: totalMCQAttempts,
          avgScore: Math.round(averageMCQScore[0]?.avgScore || 0),
          byCategory: mcqByCategory,
        },
        resumes: {
          total: totalResumeAnalyses,
          avgScore: Math.round(averageResumeScore[0]?.avgScore || 0),
        },
        interviews: {
          total: totalInterviews,
          completed: completedInterviews,
          avgScore: Math.round(averageInterviewScore[0]?.avgScore || 0),
          byCategory: interviewByCategory,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching admin dashboard stats:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch admin statistics",
      error: error.message,
    });
  }
};

module.exports = {
  getAllUsers,
  getMCQResults,
  getResumeAnalyses,
  getInterviewSessions,
  getAdminDashboardStats,
};
