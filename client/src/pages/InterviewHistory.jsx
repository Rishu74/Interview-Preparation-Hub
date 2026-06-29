import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api';
import '../styles/InterviewHistory.css';

export default function InterviewHistory() {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('recent');

  const categories = ['all', 'Java', 'DBMS', 'OOP', 'Data Structures', 'MERN Stack'];

  // Fetch interview history
  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get('/interviews/history');
        const data = response.data.interviews || [];

        // Filter by category
        let filtered = data;
        if (selectedCategory !== 'all') {
          filtered = data.filter((interview) => interview.category === selectedCategory);
        }

        // Sort
        if (sortBy === 'recent') {
          filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        } else if (sortBy === 'highestScore') {
          filtered.sort((a, b) => b.score - a.score);
        } else if (sortBy === 'lowestScore') {
          filtered.sort((a, b) => a.score - b.score);
        }

        setInterviews(filtered);
      } catch (err) {
        console.error('Error fetching interviews:', err);
        setError(err.response?.data?.message || 'Failed to load interview history');
      } finally {
        setLoading(false);
      }
    };

    fetchInterviews();
  }, [selectedCategory, sortBy]);

  const handleViewDetails = (interviewId) => {
    navigate(`/interview-result/${interviewId}`);
  };

  const handleRetakeInterview = (category) => {
    navigate('/ai-interview', { state: { selectedCategory: category } });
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

  const getScoreColor = (score) => {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'average';
    return 'poor';
  };

  if (loading) {
    return (
      <div className="interview-history-wrapper">
        <Navbar />
        <div className="interview-history-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading your interview history...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="interview-history-wrapper">
      <Navbar />

      <div className="interview-history-container">
        {/* Header */}
        <div className="history-header">
          <div className="header-content">
            <h1>🎤 Interview History</h1>
            <p>Review your past AI interviews and track your progress</p>
          </div>
          <button className="new-interview-btn" onClick={() => navigate('/ai-interview')}>
            + Start New Interview
          </button>
        </div>

        {/* Error Message */}
        {error && <div className="error-message">{error}</div>}

        {/* Filters */}
        <div className="filters-section">
          <div className="filter-group">
            <label>Category:</label>
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Sort By:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="recent">Most Recent</option>
              <option value="highestScore">Highest Score</option>
              <option value="lowestScore">Lowest Score</option>
            </select>
          </div>
        </div>

        {/* Interviews List */}
        {interviews.length > 0 ? (
          <div className="interviews-grid">
            {interviews.map((interview) => (
              <div key={interview._id} className={`interview-card ${getScoreColor(interview.score)}`}>
                {/* Category Badge */}
                <div className="card-category">
                  <span className="category-label">{interview.category}</span>
                  <span className="category-emoji">
                    {interview.category === 'Java' && '☕'}
                    {interview.category === 'DBMS' && '🗄️'}
                    {interview.category === 'OOP' && '🏗️'}
                    {interview.category === 'Data Structures' && '📊'}
                    {interview.category === 'MERN Stack' && '⚛️'}
                  </span>
                </div>

                {/* Score Circle */}
                <div className="score-circle">
                  <div className="score-value">{interview.score}%</div>
                  <div className="score-label">Score</div>
                </div>

                {/* Details */}
                <div className="card-details">
                  <div className="detail-row">
                    <span className="detail-label">Status:</span>
                    <span className="detail-value">
                      {interview.status === 'completed' ? '✅ Completed' : '⏳ In Progress'}
                    </span>
                  </div>

                  <div className="detail-row">
                    <span className="detail-label">Date:</span>
                    <span className="detail-value">{formatDate(interview.createdAt)}</span>
                  </div>

                  {interview.duration && (
                    <div className="detail-row">
                      <span className="detail-label">Duration:</span>
                      <span className="detail-value">{interview.duration} minutes</span>
                    </div>
                  )}
                </div>

                {/* Summary */}
                <div className="card-summary">
                  {interview.feedback?.strengths?.length > 0 && (
                    <div className="summary-item">
                      <span className="summary-icon">✅</span>
                      <span className="summary-text">
                        {interview.feedback.strengths.length} Strength
                        {interview.feedback.strengths.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  )}

                  {interview.feedback?.weaknesses?.length > 0 && (
                    <div className="summary-item">
                      <span className="summary-icon">⚠️</span>
                      <span className="summary-text">
                        {interview.feedback.weaknesses.length} Area
                        {interview.feedback.weaknesses.length !== 1 ? 's' : ''} to Improve
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="card-actions">
                  <button
                    className="btn btn-primary"
                    onClick={() => handleViewDetails(interview._id)}
                  >
                    View Details
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => handleRetakeInterview(interview.category)}
                  >
                    Retake
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">🎤</div>
            <h2>No interviews yet</h2>
            <p>Start your first AI interview to see your history here!</p>
            <button className="empty-btn" onClick={() => navigate('/ai-interview')}>
              Start Interview
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
