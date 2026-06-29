import React, { useEffect, useMemo, useRef, useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../services/api';
import '../styles/AIInterview.css';

const TOPICS = [
  { value: 'Java', label: 'Java', emoji: '☕' },
  { value: 'DBMS', label: 'DBMS', emoji: '🗄️' },
  { value: 'OOP', label: 'Object-Oriented Programming', emoji: '🏗️' },
  { value: 'Data Structures', label: 'Data Structures', emoji: '📊' },
  { value: 'MERN Stack', label: 'MERN Stack', emoji: '⚛️' },
];

const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

export default function AIInterview() {
  const [selectedTopic, setSelectedTopic] = useState('');
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generated, setGenerated] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [scores, setScores] = useState([]);
  const [completed, setCompleted] = useState(false);
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  /**
   * Handle topic selection from the dropdown.
   */
  const handleTopicChange = (e) => {
    setSelectedTopic(e.target.value);
    setError('');
  };

  /**
   * Generate interview questions from the backend and start the interview flow.
   */
  const handleGenerateQuestions = async () => {
    if (!selectedTopic.trim()) {
      setError('Please select a topic first');
      return;
    }

    setLoading(true);
    setError('');
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setUserAnswer('');
    setEvaluation(null);
    setScores([]);
    setCompleted(false);

    try {
      const response = await api.post('/interview/generate', { topic: selectedTopic });

      if (response.data && Array.isArray(response.data.questions)) {
        setQuestions(response.data.questions);
        setGenerated(true);
      } else if (response.data && Array.isArray(response.data)) {
        setQuestions(response.data);
        setGenerated(true);
      } else {
        setError('Invalid response format from server');
        setGenerated(false);
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Failed to generate questions. Please try again.';
      setError(errorMessage);
      setQuestions([]);
      setGenerated(false);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Reset the interview flow and return to topic selection.
   */
  const handleReset = () => {
    stopRecognition();
    stopSpeech();
    setSelectedTopic('');
    setQuestions([]);
    setError('');
    setGenerated(false);
    setCurrentQuestionIndex(0);
    setUserAnswer('');
    setEvaluation(null);
    setScores([]);
    setCompleted(false);
  };

  /**
   * Stop any active speech recognition instance.
   */
  const stopRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  /**
   * Stop any active text-to-speech output.
   */
  const stopSpeech = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setIsSpeaking(false);
  };

  /**
   * Read a given message aloud using speech synthesis.
   */
  const speakText = (text) => {
    if (!text || typeof window === 'undefined' || !window.speechSynthesis) {
      return;
    }

    stopSpeech();
    setIsSpeaking(true);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  /**
   * Initialize speech recognition if the browser supports it.
   */
  useEffect(() => {
    if (!SpeechRecognitionAPI) {
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(' ')
        .trim();

      if (transcript) {
        setUserAnswer(transcript);
      }
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error === 'not-allowed' || event.error === 'permission-denied') {
        setError('Microphone permission was denied. Please allow microphone access and try again.');
      } else if (event.error === 'no-speech') {
        setError('No speech was detected. Please try again.');
      } else {
        setError(`Speech recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, []);

  /**
   * Speak the current question automatically whenever the question changes.
   */
  useEffect(() => {
    if (!generated || questions.length === 0) {
      return;
    }

    const currentQuestion = questions[currentQuestionIndex];
    if (currentQuestion) {
      const prompt = `Question ${currentQuestionIndex + 1} of ${questions.length}. ${currentQuestion.text || currentQuestion.question || 'Please answer this question.'}`;
      speakText(prompt);
    }
  }, [generated, currentQuestionIndex, questions]);

  /**
   * Start listening for the user's answer.
   */
  const startListening = () => {
    if (!recognitionRef.current) {
      setError('Speech recognition is not supported in this browser.');
      return;
    }

    stopSpeech();
    setError('');
    setIsListening(true);
    recognitionRef.current.start();
  };

  /**
   * Submit the current answer to the backend evaluation API.
   */
  const handleSubmitAnswer = async () => {
    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion || !userAnswer.trim()) {
      setError('Please speak or type an answer before submitting.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    stopRecognition();

    try {
      const response = await api.post('/interview/evaluate', {
        question: currentQuestion.text || currentQuestion.question || '',
        answer: userAnswer,
        topic: selectedTopic,
      });

      const result = response.data || {};
      const parsedResult = {
        score: result.score ?? 0,
        feedback: result.feedback || 'Good attempt. Keep practicing.',
        idealAnswer: result.idealAnswer || 'No ideal answer provided.',
      };
      setEvaluation(parsedResult);
      setScores((prev) => [...prev, parsedResult.score]);
      speakText(`Score ${parsedResult.score} out of 10. ${parsedResult.feedback}`);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Evaluation failed. Please try again.';
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Move to the next question or complete the session.
   */
  const handleNextQuestion = () => {
    stopRecognition();
    stopSpeech();
    setEvaluation(null);
    setUserAnswer('');

    if (currentQuestionIndex + 1 >= questions.length) {
      const averageScore = scores.length > 0 ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0;
      const finalPercentage = scores.length > 0 ? Math.round((averageScore / 10) * 100) : 0;
      setCompleted(true);
      setError('');
      const summaryText = `Interview completed. You answered ${scores.length} questions. Average score ${averageScore} out of 10. Final percentage ${finalPercentage} percent.`;
      speakText(summaryText);
      return;
    }

    setCurrentQuestionIndex((prev) => prev + 1);
  };

  /**
   * Derived values for the current question and progress display.
   */
  const currentQuestion = useMemo(() => questions[currentQuestionIndex] || null, [questions, currentQuestionIndex]);
  const progressPercent = questions.length > 0 ? ((currentQuestionIndex + 1) / questions.length) * 100 : 0;

  return (
    <div className="interview-wrapper">
      <Navbar />
      <div className="interview-container">
        {!generated ? (
          <div className="category-selection">
            <h2>🎯 AI Interview Preparation</h2>
            <p>Select a topic to generate interview questions</p>

            {error && <div className="error-message">{error}</div>}

            <div className="topic-selector">
              <label htmlFor="topic-select">Choose Topic:</label>
              <select id="topic-select" value={selectedTopic} onChange={handleTopicChange} disabled={loading}>
                <option value="">-- Select a Topic --</option>
                {TOPICS.map((topic) => (
                  <option key={topic.value} value={topic.value}>
                    {topic.emoji} {topic.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="categories-grid">
              {TOPICS.map((topic) => (
                <button
                  key={topic.value}
                  className="category-card"
                  onClick={() => {
                    setSelectedTopic(topic.value);
                    setError('');
                  }}
                  disabled={loading}
                >
                  <span className="category-emoji">{topic.emoji}</span>
                  <h3>{topic.label}</h3>
                </button>
              ))}
            </div>

            <div className="cta-row">
              <button onClick={handleGenerateQuestions} disabled={loading || !selectedTopic} className="primary-btn">
                {loading ? 'Generating...' : '✨ Generate Questions'}
              </button>
            </div>

            {loading && (
              <div className="loading-state">
                <div className="spinner"></div>
              </div>
            )}
          </div>
        ) : completed ? (
          <div className="interview-session">
            <div className="interview-header summary-card">
              <div className="header-left">
                <h2>✅ Interview Summary</h2>
                <p>{selectedTopic} • Completed on {new Date().toLocaleDateString()}</p>
              </div>
              <div className="header-right">
                <p className="progress-info">Finished</p>
              </div>
            </div>

            <div className="summary-grid">
              <div className="summary-card">
                <h3>Total Questions</h3>
                <p>{questions.length}</p>
              </div>
              <div className="summary-card">
                <h3>Correct Answers</h3>
                <p>{scores.filter((score) => score >= 7).length}</p>
              </div>
              <div className="summary-card">
                <h3>Average Score</h3>
                <p>{scores.length > 0 ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0}/10</p>
              </div>
              <div className="summary-card">
                <h3>Final Percentage</h3>
                <p>{scores.length > 0 ? Math.round((scores.reduce((sum, score) => sum + score, 0) / (scores.length * 10)) * 100) : 0}%</p>
              </div>
            </div>

            <div className="action-row">
              <button onClick={handleReset} className="secondary-btn">
                ← Start New Interview
              </button>
            </div>
          </div>
        ) : (
          <div className="interview-session">
            <div className="interview-header">
              <div className="header-left">
                <h2>🗣️ AI Interview Session</h2>
                <p>{selectedTopic} • Question {currentQuestionIndex + 1} / {questions.length}</p>
              </div>
              <div className="header-right">
                <p className="progress-info">{Math.round(progressPercent)}% complete</p>
              </div>
            </div>

            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progressPercent}%` }}></div>
            </div>

            <div className="question-section">
              <div className="question-text">
                <h3>{currentQuestion?.text || currentQuestion?.question || 'Loading question...'}</h3>
                <p className="question-meta">Difficulty: {currentQuestion?.difficulty || 'Medium'}</p>
              </div>

              <div className="voice-controls">
                <button className={`voice-btn ${isListening ? 'listening' : ''}`} onClick={startListening} disabled={isSubmitting || isListening}>
                  {isListening ? '🎙️ Listening...' : '🎤 Start Speaking'}
                </button>
                <button className="voice-btn secondary" onClick={stopRecognition} disabled={!isListening}>
                  ⏹ Stop
                </button>
                <span className={`status-pill ${isSpeaking ? 'speaking' : ''}`}>
                  {isSpeaking ? '🔊 Speaking...' : '🔈 Ready'}
                </span>
              </div>

              <div className="answer-input-section">
                <label htmlFor="answer">Your Answer</label>
                <textarea
                  id="answer"
                  className="answer-textarea"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Your spoken answer will appear here. You can edit it before submitting."
                  disabled={isSubmitting}
                />
              </div>

              <div className="action-row">
                <button onClick={handleSubmitAnswer} className="primary-btn" disabled={isSubmitting || !userAnswer.trim()}>
                  {isSubmitting ? 'Submitting...' : 'Submit Answer'}
                </button>
                <button onClick={handleNextQuestion} className="secondary-btn" disabled={isSubmitting}>
                  {currentQuestionIndex + 1 >= questions.length ? 'Finish Interview' : 'Next Question'}
                </button>
              </div>

              {evaluation && (
                <div className="evaluation-card">
                  <h3>Evaluation</h3>
                  <div className="evaluation-stats">
                    <div className="score-pill">Score: {evaluation.score}/10</div>
                    <div className="score-pill secondary">{evaluation.feedback}</div>
                  </div>
                  <div className="feedback-block">
                    <h4>Ideal Answer</h4>
                    <p>{evaluation.idealAnswer}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}