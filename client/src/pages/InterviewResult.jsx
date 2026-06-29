import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api';
import '../styles/InterviewResult.css';

export default function InterviewResult() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedQuestion, setExpandedQuestion] = useState(null);

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get(`/interviews/${id}`);
        setInterview(response.data.interview);
      } catch (err) {
        console.error('Error fetching interview:', err);
        setError(err.response?.data?.message || 'Failed to load interview details');
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [id]);

  const getPerformanceLevel = (score) => {
    if (score >= 80) return { level: 'Excellent', icon: '🌟' };
    if (score >= 60) return { level: 'Good', icon: '👍' };
    if (score >= 40) return { level: 'Average', icon: '📈' };
    return { level: 'Needs Improvement', icon: '💪' };
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'average';
    return 'poor';
  };

  const formatDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="interview-result-wrapper">
        <Navbar />
        <div className="interview-result-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading interview details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="interview-result-wrapper">
        <Navbar />
        <div className="interview-result-container">
          <div className="error-state">
            <div className="error-icon">❌</div>
            <h2>Error Loading Interview</h2>
            <p>{error || 'Interview not found'}</p>
            <button className="back-btn" onClick={() => navigate('/interview-history')}>
              Back to History
            </button>
          </div>
        </div>
      </div>
    );
  }

  const performance = getPerformanceLevel(interview.score);

  return (
    <div className="interview-result-wrapper">
      <Navbar />

      <div className="interview-result-container">
        {/* Header */}
        <div className="result-header">
          <button className="back-link" onClick={() => navigate('/interview-history')}>
            ← Back to History
          </button>
          <h1>{interview.category} Interview Results</h1>
        </div>

        {/* Score Card */}
        <div className={`score-card ${getScoreColor(interview.score)}`}>
          <div className="score-left">
            <div className="large-score">
              <div className="score-number">{interview.score}%</div>
              <div className="score-circle-bg"></div>
            </div>
          </div>

          <div className="score-right">
            <div className="performance">
              <span className="performance-icon">{performance.icon}</span>
              <span className="performance-level">{performance.level} Performance</span>
            </div>

            <div className="score-meta">
              <div className="meta-item">
                <span className="meta-label">Category:</span>
                <span className="meta-value">{interview.category}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Date:</span>
                <span className="meta-value">{formatDate(interview.createdAt)}</span>
              </div>
              {interview.duration && (
                <div className="meta-item">
                  <span className="meta-label">Duration:</span>
                  <span className="meta-value">{interview.duration} minutes</span>
                </div>
              )}
              <div className="meta-item">
                <span className="meta-label">Status:</span>
                <span className="meta-value">
                  {interview.status === 'completed' ? '✅ Completed' : '⏳ In Progress'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Overall Feedback */}
        {interview.feedback?.overall && (
          <div className="feedback-card">
            <h2>📋 Overall Feedback</h2>
            <p>{interview.feedback.overall}</p>
          </div>
        )}

        {/* Strengths and Weaknesses */}
        <div className="analysis-grid">
          {/* Strengths */}
          {interview.feedback?.strengths?.length > 0 && (
            <div className="analysis-card strengths-card">
              <h3>✅ Strengths</h3>
              <ul>
                {interview.feedback.strengths.map((strength, idx) => (
                  <li key={idx}>{strength}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Weaknesses */}
          {interview.feedback?.weaknesses?.length > 0 && (
            <div className="analysis-card weaknesses-card">
              <h3>⚠️ Areas to Improve</h3>
              <ul>
                {interview.feedback.weaknesses.map((weakness, idx) => (
                  <li key={idx}>{weakness}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Improvement Suggestions */}
        {interview.feedback?.improvementSuggestions?.length > 0 && (
          <div className="suggestions-card">
            <h3>🚀 Improvement Suggestions</h3>
            <ul>
              {interview.feedback.improvementSuggestions.map((suggestion, idx) => (
                <li key={idx}>{suggestion}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Detailed Q&A Review */}
        {interview.questions?.length > 0 && (
          <div className="qa-review-section">
            <h2>📝 Questions & Answers Review</h2>
            <div className="qa-list">
              {interview.questions.map((qa, idx) => (
                <div
                  key={idx}
                  className="qa-item"
                  onClick={() => setExpandedQuestion(expandedQuestion === idx ? null : idx)}
                >
                  <div className="qa-header">
                    <span className="qa-number">Question {idx + 1}</span>
                    <span className="qa-toggle">{expandedQuestion === idx ? '▼' : '▶'}</span>
                  </div>

                  <div className="qa-question">
                    <strong>{qa.question}</strong>
                  </div>

                  {expandedQuestion === idx && (
                    <div className="qa-expanded">
                      <div className="qa-answer">
                        <h4>Your Answer:</h4>
                        <p>{qa.userAnswer || 'No answer provided'}</p>
                      </div>

                      {qa.aiFeedback && (
                        <div className="qa-feedback">
                          <h4>AI Feedback:</h4>
                          <p>{qa.aiFeedback}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="result-actions">
          <button
            className="action-btn primary"
            onClick={() => navigate('/interview-history')}
          >
            Back to History
          </button>
          <button
            className="action-btn secondary"
            onClick={() => navigate('/ai-interview', { state: { selectedCategory: interview.category } })}
          >
            Retake Interview
          </button>
          <button
            className="action-btn tertiary"
            onClick={() => navigate('/dashboard')}
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
