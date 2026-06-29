import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import adminAPI from '../services/adminAPI';
import '../styles/AdminInterviews.css';

export default function AdminInterviews() {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = ['Java', 'DBMS', 'OOP', 'Data Structures', 'MERN Stack'];
  const statuses = ['in-progress', 'completed'];

  useEffect(() => {
    fetchInterviews();
  }, [page, categoryFilter, statusFilter]);

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      setError('');
      const filters = {};
      if (categoryFilter) filters.category = categoryFilter;
      if (statusFilter) filters.status = statusFilter;
      const response = await adminAPI.getInterviewSessions(page, limit, filters);
      if (response.success) {
        setInterviews(response.data);
        setTotal(response.total);
      }
    } catch (err) {
      console.error('Error fetching interviews:', err);
      setError(err.message || 'Failed to load interviews');
    } finally {
      setLoading(false);
    }
  };

  const filteredInterviews = interviews.filter((interview) =>
    interview.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    interview.userEmail.toLowerCase().includes(searchTerm.toLowerCase())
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

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getStatusBadge = (status) => {
    return status === 'completed' ? (
      <span className="status-badge completed">✓ Completed</span>
    ) : (
      <span className="status-badge in-progress">⟳ In Progress</span>
    );
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'average';
    return 'poor';
  };

  if (loading && interviews.length === 0) {
    return (
      <div className="admin-wrapper">
        <Navbar />
        <div className="admin-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading interview sessions...</p>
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
          <h1>🎤 Interview Sessions</h1>
          <p>Total Sessions: {total}</p>
        </div>

        {/* Error Message */}
        {error && <div className="error-message">{error}</div>}

        {/* Filters Section */}
        <div className="filters-section">
          <div className="filter-group">
            <label>Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="filter-select"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Status</label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="filter-select"
            >
              <option value="">All Statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Search</label>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="filter-input"
            />
          </div>
        </div>

        {/* Interviews Table */}
        {filteredInterviews.length > 0 ? (
          <div className="table-section">
            <table className="interviews-table">
              <thead>
                <tr>
                  <th>User Name</th>
                  <th>Email</th>
                  <th>Category</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Duration</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredInterviews.map((interview) => (
                  <tr key={interview._id} className="interview-row">
                    <td className="user-name">{interview.userName}</td>
                    <td className="user-email">{interview.userEmail}</td>
                    <td className="category">{interview.category}</td>
                    <td className="score">
                      <div className={`score-badge ${getScoreColor(interview.score)}`}>
                        {Math.round(interview.score)}/100
                      </div>
                    </td>
                    <td className="status">{getStatusBadge(interview.status)}</td>
                    <td className="duration">{formatDuration(interview.duration)}</td>
                    <td className="date">{formatDate(interview.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <p>No interviews found</p>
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
