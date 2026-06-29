import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import adminAPI from '../services/adminAPI';
import '../styles/AdminResults.css';

export default function AdminResults() {
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = ['JavaScript', 'React', 'Node.js', 'Database', 'DSA', 'General'];

  useEffect(() => {
    fetchResults();
  }, [page, categoryFilter]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      setError('');
      const filters = categoryFilter ? { category: categoryFilter } : {};
      const response = await adminAPI.getMCQResults(page, limit, filters);
      if (response.success) {
        setResults(response.data);
        setTotal(response.total);
      }
    } catch (err) {
      console.error('Error fetching results:', err);
      setError(err.message || 'Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = results.filter((result) =>
    result.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.userEmail.toLowerCase().includes(searchTerm.toLowerCase())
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

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'excellent';
    if (percentage >= 60) return 'good';
    if (percentage >= 40) return 'average';
    return 'poor';
  };

  if (loading && results.length === 0) {
    return (
      <div className="admin-wrapper">
        <Navbar />
        <div className="admin-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading MCQ results...</p>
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
          <h1>📝 MCQ Test Results</h1>
          <p>Total Attempts: {total}</p>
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

        {/* Results Table */}
        {filteredResults.length > 0 ? (
          <div className="table-section">
            <table className="results-table">
              <thead>
                <tr>
                  <th>User Name</th>
                  <th>Email</th>
                  <th>Category</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Questions</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredResults.map((result) => (
                  <tr key={result._id} className="result-row">
                    <td className="user-name">{result.userName}</td>
                    <td className="user-email">{result.userEmail}</td>
                    <td className="category">{result.category}</td>
                    <td className="score">
                      {result.score}/{result.totalQuestions}
                    </td>
                    <td className="percentage">
                      <div className="percentage-container">
                        <div className={`percentage-badge ${getScoreColor(result.percentage)}`}>
                          {result.percentage}%
                        </div>
                      </div>
                    </td>
                    <td className="questions">{result.totalQuestions}</td>
                    <td className="date">{formatDate(result.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <p>No results found</p>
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
