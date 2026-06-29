import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import adminAPI from '../services/adminAPI';
import '../styles/AdminResumes.css';

export default function AdminResumes() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchResumes();
  }, [page]);

  const fetchResumes = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminAPI.getResumeAnalyses(page, limit);
      if (response.success) {
        setResumes(response.data);
        setTotal(response.total);
      }
    } catch (err) {
      console.error('Error fetching resumes:', err);
      setError(err.message || 'Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  const filteredResumes = resumes.filter((resume) =>
    resume.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    resume.userEmail.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'average';
    return 'poor';
  };

  if (loading && resumes.length === 0) {
    return (
      <div className="admin-wrapper">
        <Navbar />
        <div className="admin-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading resume analyses...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-wrapper">
      <Navbar />

      <div className="admin-container">
        {/* Header */}
        <div className="admin-header">
          <button className="back-btn" onClick={() => navigate('/admin')}>
            ← Back to Dashboard
          </button>
          <h1>📄 Resume Analyses</h1>
          <p>Total Analyses: {total}</p>
        </div>

        {/* Error Message */}
        {error && <div className="error-message">{error}</div>}

        {/* Search Bar */}
        <div className="search-section">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        {/* Resumes Table */}
        {filteredResumes.length > 0 ? (
          <div className="table-section">
            <table className="resumes-table">
              <thead>
                <tr>
                  <th>User Name</th>
                  <th>Email</th>
                  <th>File Name</th>
                  <th>File Size</th>
                  <th>Score</th>
                  <th>Strengths</th>
                  <th>Weaknesses</th>
                  <th>Missing Skills</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredResumes.map((resume) => (
                  <tr key={resume._id} className="resume-row">
                    <td className="user-name">{resume.userName}</td>
                    <td className="user-email">{resume.userEmail}</td>
                    <td className="file-name">{resume.fileName}</td>
                    <td className="file-size">{formatFileSize(resume.fileSize)}</td>
                    <td className="score">
                      <div className={`score-badge ${getScoreColor(resume.score)}`}>
                        {resume.score}/100
                      </div>
                    </td>
                    <td className="stat-cell">
                      <span className="stat-badge strengths">{resume.strengths}</span>
                    </td>
                    <td className="stat-cell">
                      <span className="stat-badge weaknesses">{resume.weaknesses}</span>
                    </td>
                    <td className="stat-cell">
                      <span className="stat-badge missing-skills">{resume.missingSkills}</span>
                    </td>
                    <td className="date">{formatDate(resume.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <p>No resumes found</p>
          </div>
        )}

        {/* Pagination */}
        {total > limit && (
          <div className="pagination">
            <button
              className="pagination-btn"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
            >
              ← Previous
            </button>
            <span className="page-info">
              Page {page} of {Math.ceil(total / limit)}
            </span>
            <button
              className="pagination-btn"
              onClick={() => setPage(Math.min(Math.ceil(total / limit), page + 1))}
              disabled={page === Math.ceil(total / limit)}
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
