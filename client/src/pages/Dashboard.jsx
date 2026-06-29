import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api';
import '../styles/Dashboard.css';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function Dashboard() {
  const navigate = useNavigate();
  const [userData, setUserData] = useState({
    name: 'Guest',
    email: '',
  });
  const [mcqStats, setMcqStats] = useState({
    testsAttempted: 0,
    averageScore: 0,
    bestScore: 0,
    totalCorrect: 0,
    categoryStats: {},
  });
  const [interviewStats, setInterviewStats] = useState({
    interviewsCompleted: 0,
    averageScore: 0,
    bestScore: 0,
    categoryStats: {},
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [chartData, setChartData] = useState(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const categories = ['JavaScript', 'React', 'Node.js', 'Database', 'DSA', 'General'];

  // Fetch dashboard statistics
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get('/dashboard/statistics');
        const data = response.data;

        setUserData(data.user);
        setMcqStats(data.mcqStats);
        setInterviewStats(data.interviewStats);
        setRecentActivity(data.recentActivity);

        // Prepare chart data
        if (data.chartData && data.chartData.categories.length > 0) {
          setChartData({
            labels: data.chartData.categories,
            datasets: [
              {
                label: 'MCQ Average Score',
                data: data.chartData.mcqAverages,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: '#667eea',
                pointBorderColor: 'white',
                pointBorderWidth: 2,
              },
              {
                label: 'Interview Average Score',
                data: data.chartData.interviewAverages,
                borderColor: '#764ba2',
                backgroundColor: 'rgba(118, 75, 162, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: '#764ba2',
                pointBorderColor: 'white',
                pointBorderWidth: 2,
              },
            ],
          });
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError(err.response?.data?.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleStartMCQ = () => {
    setShowCategoryModal(true);
  };

  const handleSelectCategory = (category) => {
    setShowCategoryModal(false);
    navigate(`/mcq-test/${category}`);
  };

  const handleAIInterview = () => {
    navigate('/ai-interview');
  };

  const handleResumeAnalyzer = () => {
    navigate('/resume-analyzer');
  };

  const formatDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="dashboard-wrapper">
        <Navbar />
        <div className="dashboard-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-wrapper">
      <Navbar />

      <div className="dashboard-container">
        {/* Welcome Card */}
        <div className="welcome-card">
          <h2>Welcome back, {userData.name}! 👋</h2>
          <p>Let's continue your interview preparation journey</p>
        </div>

        {/* Error Message */}
        {error && <div className="error-message">{error}</div>}

        {/* MCQ Statistics Section */}
        <div className="statistics-section">
          <h3>📝 MCQ Tests Statistics</h3>
          <div className="statistics-grid">
            {/* Tests Attempted Card */}
            <div className="stat-card">
              <div className="stat-icon">📚</div>
              <div className="stat-content">
                <h4>Tests Attempted</h4>
                <p className="stat-value">{mcqStats.testsAttempted}</p>
                <span className="stat-label">Total quizzes</span>
              </div>
            </div>

            {/* Average Score Card */}
            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-content">
                <h4>Average Score</h4>
                <p className="stat-value">{mcqStats.averageScore}%</p>
                <span className="stat-label">Overall average</span>
              </div>
            </div>

            {/* Best Score Card */}
            <div className="stat-card">
              <div className="stat-icon">🏆</div>
              <div className="stat-content">
                <h4>Best Score</h4>
                <p className="stat-value">{mcqStats.bestScore}%</p>
                <span className="stat-label">Highest achieved</span>
              </div>
            </div>

            {/* Total Correct Answers Card */}
            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-content">
                <h4>Correct Answers</h4>
                <p className="stat-value">{mcqStats.totalCorrect}</p>
                <span className="stat-label">Total correct</span>
              </div>
            </div>
          </div>
        </div>

        {/* Interview Statistics Section */}
        <div className="statistics-section">
          <h3>🎤 AI Interview Statistics</h3>
          <div className="statistics-grid">
            {/* Interviews Completed Card */}
            <div className="stat-card">
              <div className="stat-icon">🎯</div>
              <div className="stat-content">
                <h4>Interviews Completed</h4>
                <p className="stat-value">{interviewStats.interviewsCompleted}</p>
                <span className="stat-label">Total completed</span>
              </div>
            </div>

            {/* Average Score Card */}
            <div className="stat-card">
              <div className="stat-icon">📈</div>
              <div className="stat-content">
                <h4>Average Score</h4>
                <p className="stat-value">{interviewStats.averageScore}%</p>
                <span className="stat-label">Overall average</span>
              </div>
            </div>

            {/* Best Score Card */}
            <div className="stat-card">
              <div className="stat-icon">⭐</div>
              <div className="stat-content">
                <h4>Best Score</h4>
                <p className="stat-value">{interviewStats.bestScore}%</p>
                <span className="stat-label">Highest achieved</span>
              </div>
            </div>

            {/* Resume Score Card */}
            <div className="stat-card" onClick={handleResumeAnalyzer} style={{ cursor: 'pointer' }}>
              <div className="stat-icon">📄</div>
              <div className="stat-content">
                <h4>Resume Analyzer</h4>
                <p className="stat-value">→</p>
                <span className="stat-label">Analyze your resume</span>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Chart */}
        {chartData && chartData.labels.length > 0 && (
          <div className="chart-section">
            <h3>📊 Category-wise Performance</h3>
            <div className="chart-container">
              <Line
                data={chartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                  plugins: {
                    legend: {
                      position: 'top',
                      labels: {
                        font: {
                          size: 12,
                          weight: 'bold',
                        },
                        padding: 15,
                        usePointStyle: true,
                      },
                    },
                    title: {
                      display: false,
                    },
                    tooltip: {
                      backgroundColor: 'rgba(0, 0, 0, 0.8)',
                      titleFont: {
                        size: 12,
                      },
                      bodyFont: {
                        size: 11,
                      },
                      padding: 12,
                      cornerRadius: 8,
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      max: 100,
                      ticks: {
                        callback: function (value) {
                          return value + '%';
                        },
                      },
                      grid: {
                        color: 'rgba(0, 0, 0, 0.05)',
                      },
                    },
                    x: {
                      grid: {
                        display: false,
                      },
                    },
                  },
                }}
              />
            </div>
          </div>
        )}

        {/* Quick Action Buttons */}
        <div className="quick-actions-section">
          <h3>Quick Actions</h3>
          <div className="actions-grid">
            <button className="action-btn mcq-btn" onClick={handleStartMCQ}>
              <span className="action-icon">📚</span>
              <h4>Start MCQ Test</h4>
              <p>Practice multiple choice questions</p>
            </button>

            <button className="action-btn ai-btn" onClick={handleAIInterview}>
              <span className="action-icon">🎤</span>
              <h4>AI Interview</h4>
              <p>Practice with AI-powered interviews</p>
            </button>

            <button className="action-btn resume-btn" onClick={handleResumeAnalyzer}>
              <span className="action-icon">✨</span>
              <h4>Resume Analyzer</h4>
              <p>Improve your resume ATS score</p>
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="recent-activity-section">
          <h3>📋 Recent Activity</h3>
          {recentActivity.length > 0 ? (
            <div className="activity-table">
              <div className="activity-header">
                <div className="activity-col col-type">Type</div>
                <div className="activity-col col-category">Category</div>
                <div className="activity-col col-score">Score</div>
                <div className="activity-col col-percentage">Percentage</div>
                <div className="activity-col col-date">Date</div>
              </div>
              {recentActivity.map((activity) => (
                <div key={activity._id} className="activity-row">
                  <div className="activity-col col-type">
                    <span className="activity-badge" data-type={activity.type}>
                      {activity.type === 'mcq' ? '📝 MCQ' : '🎤 Interview'}
                    </span>
                  </div>
                  <div className="activity-col col-category">{activity.category}</div>
                  <div className="activity-col col-score">
                    {activity.type === 'mcq' ? (
                      <span>{activity.score}/{activity.totalQuestions}</span>
                    ) : (
                      <span>-</span>
                    )}
                  </div>
                  <div className="activity-col col-percentage">
                    <div className="percentage-bar">
                      <div
                        className={`percentage-fill ${getPercentageColor(activity.percentage)}`}
                        style={{ width: `${activity.percentage}%` }}
                      ></div>
                    </div>
                    <span className="percentage-text">{activity.percentage}%</span>
                  </div>
                  <div className="activity-col col-date">{formatDate(activity.date)}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="activity-empty">
              <p>No recent activity. Start practicing to see your progress here!</p>
            </div>
          )}
        </div>

        {/* Interview History */}
        <div className="interview-history-section">
          <div className="section-header">
            <h3>🎤 Interview History</h3>
            {recentActivity.filter((a) => a.type === 'interview').length > 0 && (
              <button
                className="view-all-btn"
                onClick={() => navigate('/interview-history')}
              >
                View All →
              </button>
            )}
          </div>
          {recentActivity.filter((a) => a.type === 'interview').length > 0 ? (
            <div className="activity-table">
              <div className="activity-header">
                <div className="activity-col col-category">Category</div>
                <div className="activity-col col-percentage">Score</div>
                <div className="activity-col col-date">Date</div>
              </div>
              {recentActivity
                .filter((a) => a.type === 'interview')
                .slice(0, 3)
                .map((interview) => (
                  <div
                    key={interview._id}
                    className="activity-row clickable"
                    onClick={() => navigate(`/interview-result/${interview._id}`)}
                  >
                    <div className="activity-col col-category">{interview.category}</div>
                    <div className="activity-col col-percentage">
                      <div className="percentage-bar">
                        <div
                          className={`percentage-fill ${getPercentageColor(interview.percentage)}`}
                          style={{ width: `${interview.percentage}%` }}
                        ></div>
                      </div>
                      <span className="percentage-text">{interview.percentage}%</span>
                    </div>
                    <div className="activity-col col-date">{formatDate(interview.date)}</div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="interview-empty">
              <p>No interviews completed yet. Start your AI interview practice!</p>
              <button className="start-btn" onClick={handleAIInterview}>
                Start Interview
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Category Selection Modal */}
      {showCategoryModal && (
        <div className="modal-overlay" onClick={() => setShowCategoryModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Select a Category</h3>
              <button
                className="modal-close"
                onClick={() => setShowCategoryModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="category-grid">
              {categories.map((category) => (
                <button
                  key={category}
                  className="category-btn"
                  onClick={() => handleSelectCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper function to get color based on percentage
function getPercentageColor(percentage) {
  if (percentage >= 80) return 'excellent';
  if (percentage >= 60) return 'good';
  if (percentage >= 40) return 'average';
  return 'poor';
}

