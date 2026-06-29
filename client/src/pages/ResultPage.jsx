import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api';
import '../styles/ResultPage.css';

export default function ResultPage() {
  const navigate = useNavigate();
  const { resultId } = useParams();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/results/${resultId}`);
        setResult(response.data.result);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load results');
      } finally {
        setLoading(false);
      }
    };

    if (resultId) {
      fetchResult();
    }
  }, [resultId]);

  if (loading) {
    return (
      <div className="result-wrapper">
        <Navbar />
        <div className="result-container">
          <div className="loading">
            <p>Loading results...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="result-wrapper">
        <Navbar />
        <div className="result-container">
          <div className="error-box">
            <h2>Error</h2>
            <p>{error || 'Result not found'}</p>
            <button onClick={() => navigate('/dashboard')} className="action-btn">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const correctAnswers = result.answers.filter((a) => a.isCorrect).length;
  const wrongAnswers = result.answers.filter((a) => !a.isCorrect).length;
  const scorePercentage = result.percentage;

  // Determine performance level
  let performanceLevel = 'Excellent';
  let performanceColor = 'excellent';
  if (scorePercentage < 40) {
    performanceLevel = 'Poor';
    performanceColor = 'poor';
  } else if (scorePercentage < 60) {
    performanceLevel = 'Average';
    performanceColor = 'average';
  } else if (scorePercentage < 80) {
    performanceLevel = 'Good';
    performanceColor = 'good';
  }

  return (
    <div className="result-wrapper">
      <Navbar />

      <div className="result-container">
        {/* Score Card */}
        <div className={`score-card ${performanceColor}`}>
          <div className="score-circle">
            <div className="score-percentage">{scorePercentage}%</div>
            <div className="score-label">Score</div>
          </div>

          <div className="score-details">
            <h2>Performance: {performanceLevel}</h2>
            <p className="category">{result.category} Category</p>

            <div className="score-stats">
              <div className="stat">
                <span className="stat-number">{result.score}</span>
                <span className="stat-label">Correct</span>
              </div>
              <div className="stat">
                <span className="stat-number">{result.totalQuestions}</span>
                <span className="stat-label">Total</span>
              </div>
              <div className="stat">
                <span className="stat-number">{wrongAnswers}</span>
                <span className="stat-label">Wrong</span>
              </div>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="summary-section">
          <div className="summary-card">
            <div className="summary-icon">✓</div>
            <h3>Correct Answers</h3>
            <p className="summary-value">{correctAnswers}</p>
          </div>

          <div className="summary-card">
            <div className="summary-icon">✕</div>
            <h3>Incorrect Answers</h3>
            <p className="summary-value">{wrongAnswers}</p>
          </div>

          <div className="summary-card">
            <div className="summary-icon">📝</div>
            <h3>Total Questions</h3>
            <p className="summary-value">{result.totalQuestions}</p>
          </div>

          <div className="summary-card">
            <div className="summary-icon">📊</div>
            <h3>Accuracy</h3>
            <p className="summary-value">{scorePercentage}%</p>
          </div>
        </div>

        {/* Detailed Answer Review */}
        <div className="detailed-review">
          <div className="review-header">
            <h3>Detailed Answer Review</h3>
            <button
              className="toggle-btn"
              onClick={() => setShowDetails(!showDetails)}
            >
              {showDetails ? 'Hide Details ▼' : 'Show Details ▶'}
            </button>
          </div>

          {showDetails && (
            <div className="review-list">
              {result.answers.map((answer, index) => (
                <div key={index} className={`review-item ${answer.isCorrect ? 'correct' : 'incorrect'}`}>
                  <div className="review-question">
                    <div className={`question-status ${answer.isCorrect ? 'correct' : 'wrong'}`}>
                      {answer.isCorrect ? '✓' : '✕'}
                    </div>
                    <div className="question-content">
                      <p className="question-number">Question {index + 1}</p>
                      <p className="question-text">
                        {answer.questionId?.question}
                      </p>
                    </div>
                  </div>

                  <div className="answer-details">
                    <div className="answer-row">
                      <span className="answer-label">Your Answer:</span>
                      <span className="answer-value">
                        {answer.selectedAnswer >= 0
                          ? answer.questionId?.options[answer.selectedAnswer]
                          : 'Not answered'}
                      </span>
                    </div>

                    {!answer.isCorrect && (
                      <div className="answer-row">
                        <span className="answer-label">Correct Answer:</span>
                        <span className="answer-value correct">
                          {answer.questionId?.options[answer.questionId?.correctAnswer]}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button className="action-btn primary" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </button>
          <button
            className="action-btn secondary"
            onClick={() => navigate(`/mcq-test/${result.category}`)}
          >
            Retake Quiz
          </button>
        </div>

        {/* Date and Time */}
        <div className="result-meta">
          <p>Submitted on {new Date(result.createdAt).toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
}
