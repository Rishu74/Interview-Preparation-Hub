import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api';
import '../styles/MCQTest.css';

export default function MCQTest() {
  const navigate = useNavigate();
  const { category } = useParams();

  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch questions on component mount
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/questions/${category}`);
        setQuestions(response.data.questions);
        setSelectedAnswers({});
        setTimeLeft(600);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load questions');
      } finally {
        setLoading(false);
      }
    };

    if (category) {
      fetchQuestions();
    }
  }, [category]);

  // Timer effect
  useEffect(() => {
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleSelectAnswer = (optionIndex) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: optionIndex,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      // Format answers for submission
      const answers = questions.map((q, index) => ({
        questionId: q._id,
        selectedAnswer: selectedAnswers[index] !== undefined ? selectedAnswers[index] : -1,
      }));

      const response = await api.post('/results', {
        category,
        answers,
      });

      // Navigate to results page with result ID
      navigate(`/results/${response.data.result._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit quiz');
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (loading) {
    return (
      <div className="mcq-wrapper">
        <Navbar />
        <div className="mcq-container">
          <div className="loading">
            <p>Loading questions...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && questions.length === 0) {
    return (
      <div className="mcq-wrapper">
        <Navbar />
        <div className="mcq-container">
          <div className="error-box">
            <h2>Error</h2>
            <p>{error}</p>
            <button onClick={() => navigate('/dashboard')} className="back-btn">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="mcq-wrapper">
        <Navbar />
        <div className="mcq-container">
          <div className="error-box">
            <h2>No Questions Available</h2>
            <p>There are no questions in the {category} category.</p>
            <button onClick={() => navigate('/dashboard')} className="back-btn">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const selectedAnswer = selectedAnswers[currentQuestionIndex];
  const answeredCount = Object.keys(selectedAnswers).length;
  const totalQuestions = questions.length;

  // Timer color based on time left
  const timerClass =
    timeLeft <= 60 ? 'timer-critical' : timeLeft <= 180 ? 'timer-warning' : '';

  return (
    <div className="mcq-wrapper">
      <Navbar />

      <div className="mcq-container">
        {/* Header */}
        <div className="mcq-header">
          <div className="header-left">
            <h2>{category} Quiz</h2>
            <p>Question {currentQuestionIndex + 1} of {totalQuestions}</p>
          </div>
          <div className={`header-right ${timerClass}`}>
            <div className="timer">
              <span className="timer-icon">⏱️</span>
              <span className="timer-value">{formatTime(timeLeft)}</span>
            </div>
            <div className="progress-info">
              <span>{answeredCount} / {totalQuestions} answered</span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
          ></div>
        </div>

        {/* Question Section */}
        <div className="question-section">
          <div className="question-text">
            <h3>{currentQuestion.question}</h3>
          </div>

          {/* Options */}
          <div className="options-list">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                className={`option-button ${selectedAnswer === index ? 'selected' : ''}`}
                onClick={() => handleSelectAnswer(index)}
              >
                <span className="option-letter">
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="option-text">{option}</span>
              </button>
            ))}
          </div>

          {/* Difficulty Badge */}
          <div className="difficulty-badge">
            <span className={`difficulty ${currentQuestion.difficulty.toLowerCase()}`}>
              {currentQuestion.difficulty}
            </span>
          </div>
        </div>

        {/* Navigation */}
        <div className="navigation-section">
          <button
            className="nav-btn prev-btn"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
          >
            ← Previous
          </button>

          <div className="question-navigator">
            {questions.map((_, index) => (
              <button
                key={index}
                className={`question-dot ${
                  index === currentQuestionIndex
                    ? 'current'
                    : selectedAnswers[index] !== undefined
                    ? 'answered'
                    : 'unanswered'
                }`}
                onClick={() => setCurrentQuestionIndex(index)}
                title={`Question ${index + 1}`}
              />
            ))}
          </div>

          <button
            className={`nav-btn next-btn ${
              currentQuestionIndex === totalQuestions - 1 ? 'submit-btn' : ''
            }`}
            onClick={
              currentQuestionIndex === totalQuestions - 1 ? handleSubmit : handleNext
            }
            disabled={isSubmitting}
          >
            {currentQuestionIndex === totalQuestions - 1
              ? isSubmitting
                ? 'Submitting...'
                : 'Submit Quiz'
              : 'Next →'}
          </button>
        </div>

        {/* Quick Stats */}
        <div className="quick-stats">
          <div className="stat-item">
            <span className="stat-icon">✓</span>
            <span className="stat-text">Answered: {answeredCount}</span>
          </div>
          <div className="stat-item">
            <span className="stat-icon">○</span>
            <span className="stat-text">Remaining: {totalQuestions - answeredCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
