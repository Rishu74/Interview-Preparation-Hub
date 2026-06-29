import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api';
import '../styles/ResumeAnalyzer.css';

export default function ResumeAnalyzer() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [resumeHistory, setResumeHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Fetch resume history on component mount
  useEffect(() => {
    fetchResumeHistory();
  }, []);

  const fetchResumeHistory = async () => {
    try {
      setHistoryLoading(true);
      const response = await api.get('/resume/history');
      setResumeHistory(response.data.data || []);
    } catch (err) {
      console.error('Error fetching resume history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate file type
      if (selectedFile.type !== 'application/pdf') {
        setError('Please select a PDF file');
        return;
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024;
      if (selectedFile.size > maxSize) {
        setError('File size exceeds 5MB limit');
        return;
      }

      setFile(selectedFile);
      setFileName(selectedFile.name);
      setError('');
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();

    if (!file) {
      setError('Please select a resume PDF file');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const response = await api.post('/resume/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setAnalysisResult(response.data.data);
      setSuccess('Resume analyzed successfully!');
      setFile(null);
      setFileName('');
      
      // Refresh history
      await fetchResumeHistory();

      // Reset file input
      const fileInput = document.getElementById('resume-file');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze resume');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (resumeId) => {
    try {
      const response = await api.get(`/resume/${resumeId}`);
      setAnalysisResult(response.data.data);
      setShowHistory(false);
    } catch (err) {
      setError('Failed to load resume details');
    }
  };

  const handleDeleteResume = async (resumeId) => {
    if (window.confirm('Are you sure you want to delete this resume?')) {
      try {
        await api.delete(`/resume/${resumeId}`);
        await fetchResumeHistory();
        if (analysisResult?._id === resumeId) {
          setAnalysisResult(null);
        }
        setSuccess('Resume deleted successfully');
      } catch (err) {
        setError('Failed to delete resume');
      }
    }
  };

  return (
    <div className="resume-analyzer-wrapper">
      <Navbar />
      <div className="resume-analyzer-container">
        {/* Header */}
        <div className="ra-header">
          <h1>📄 Resume Analyzer</h1>
          <p>Upload your resume and get AI-powered analysis to improve your profile</p>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="ra-content">
          {/* Left Side - Upload Section */}
          <div className="ra-upload-section">
            <div className="upload-card">
              <h2>Upload Your Resume</h2>
              <form onSubmit={handleAnalyze}>
                <div className="file-upload-area">
                  <input
                    id="resume-file"
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="file-input"
                  />
                  <label htmlFor="resume-file" className="file-label">
                    <div className="upload-icon">📤</div>
                    <p className="upload-text">
                      {fileName || 'Click to upload or drag and drop'}
                    </p>
                    <p className="upload-hint">PDF files only • Max 5MB</p>
                  </label>
                </div>

                {file && (
                  <div className="file-preview">
                    <div className="file-info">
                      <span className="file-name">{fileName}</span>
                      <span className="file-size">
                        {(file.size / 1024).toFixed(2)} KB
                      </span>
                    </div>
                    <button
                      type="button"
                      className="remove-file-btn"
                      onClick={() => {
                        setFile(null);
                        setFileName('');
                      }}
                    >
                      ✕
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  className="analyze-btn"
                  disabled={!file || loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner"></span> Analyzing...
                    </>
                  ) : (
                    '🔍 Analyze Resume'
                  )}
                </button>
              </form>

              <div className="tips-section">
                <h3>Tips for Better Analysis:</h3>
                <ul>
                  <li>Ensure your resume is clearly formatted and readable</li>
                  <li>Include all relevant experience and skills</li>
                  <li>Keep the file size under 5MB</li>
                  <li>Use a standard PDF format</li>
                </ul>
              </div>
            </div>

            {/* History Toggle Button */}
            {resumeHistory.length > 0 && (
              <button
                className="toggle-history-btn"
                onClick={() => setShowHistory(!showHistory)}
              >
                {showHistory ? '← Back' : `📚 Resume History (${resumeHistory.length})`}
              </button>
            )}
          </div>

          {/* Right Side - Analysis Results or History */}
          <div className="ra-results-section">
            {showHistory && resumeHistory.length > 0 ? (
              <div className="history-card">
                <h2>Previous Analyses</h2>
                <div className="history-list">
                  {resumeHistory.map((resume) => (
                    <div key={resume._id} className="history-item">
                      <div className="history-header">
                        <div>
                          <p className="history-filename">{resume.fileName}</p>
                          <p className="history-date">
                            {new Date(resume.uploadedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="history-score">
                          <span className="score-value">{resume.analysis.score}</span>
                          <span className="score-label">/100</span>
                        </div>
                      </div>
                      <div className="history-actions">
                        <button
                          className="view-btn"
                          onClick={() => handleViewDetails(resume._id)}
                        >
                          👁️ View
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteResume(resume._id)}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : analysisResult ? (
              <div className="analysis-result">
                <div className="result-header">
                  <h2>Analysis Results</h2>
                  <button
                    className="back-btn"
                    onClick={() => setAnalysisResult(null)}
                  >
                    ← Back
                  </button>
                </div>

                {/* Score Section */}
                <div className="score-section">
                  <div className="score-card">
                    <div className="score-circle">
                      <span className="score-number">{analysisResult.analysis.score}</span>
                      <span className="score-max">/100</span>
                    </div>
                    <p className="score-label">Overall Resume Score</p>
                  </div>
                </div>

                {/* Strengths */}
                <div className="analysis-section">
                  <h3>💪 Strengths</h3>
                  <ul className="analysis-list strengths-list">
                    {analysisResult.analysis.strengths.map((strength, idx) => (
                      <li key={idx}>
                        <span className="check-mark">✓</span>
                        {strength}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses */}
                <div className="analysis-section">
                  <h3>⚠️ Weaknesses</h3>
                  <ul className="analysis-list weaknesses-list">
                    {analysisResult.analysis.weaknesses.map((weakness, idx) => (
                      <li key={idx}>
                        <span className="warning-mark">!</span>
                        {weakness}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Missing Skills */}
                <div className="analysis-section">
                  <h3>🎯 Missing Skills</h3>
                  <ul className="analysis-list skills-list">
                    {analysisResult.analysis.missingSkills.map((skill, idx) => (
                      <li key={idx}>
                        <span className="skill-mark">+</span>
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Suggestions */}
                <div className="analysis-section">
                  <h3>💡 Improvement Suggestions</h3>
                  <ul className="analysis-list suggestions-list">
                    {analysisResult.analysis.suggestions.map((suggestion, idx) => (
                      <li key={idx}>
                        <span className="suggestion-mark">→</span>
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action Buttons */}
                <div className="result-actions">
                  <button
                    className="new-analysis-btn"
                    onClick={() => {
                      setAnalysisResult(null);
                      setFile(null);
                      setFileName('');
                    }}
                  >
                    📤 Analyze Another Resume
                  </button>
                  {analysisResult._id && (
                    <button
                      className="delete-analysis-btn"
                      onClick={() => handleDeleteResume(analysisResult._id)}
                    >
                      🗑️ Delete This Analysis
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <h3>No Analysis Yet</h3>
                <p>Upload your resume to get started with AI-powered analysis</p>
                <p className="empty-hint">Your analysis results will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
