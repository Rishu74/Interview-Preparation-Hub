import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import adminAPI from '../services/adminAPI';
import '../styles/AdminDashboard.css';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    users: { total: 0, admins: 0, regular: 0 },
    mcq: { total: 0, avgScore: 0 },
    resumes: { total: 0, avgScore: 0 },
    interviews: { total: 0, completed: 0, avgScore: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminAPI.getDashboardStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (err) {
      console.error('Error fetching admin stats:', err);
      setError(err.message || 'Failed to load admin statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = (path) => {
    navigate(path);
  };

  if (loading) {
    return (
      <div className="admin-wrapper">
        <Navbar />
        <div className="admin-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading admin dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-wrapper">
      <Navbar />

      <div className="admin-container">
        {/* Admin Header */}
        <div className="admin-header">
          <h1>🛡️ Admin Dashboard</h1>
          <p>Monitor users and activity across Interview Preparation Hub</p>
        </div>

        {/* Error Message */}
        {error && <div className="error-message">{error}</div>}

        {/* Dashboard Statistics Cards */}
        <div className="stats-section">
          <h2>Overview Statistics</h2>
          <div className="stats-grid">
            {/* Total Users Card */}
            <div className="stat-card users-card" onClick={() => handleNavigate('/admin/users')}>
              <div className="card-header">
                <div className="card-icon">👥</div>
                <h3>Total Users</h3>
              </div>
              <div className="card-body">
                <div className="card-value">{stats.users.total}</div>
                <div className="card-details">
                  <span className="detail-item">
                    <strong>{stats.users.admins}</strong> Admins
                  </span>
                  <span className="detail-item">
                    <strong>{stats.users.regular}</strong> Users
                  </span>
                </div>
              </div>
              <div className="card-footer">Click to view users →</div>
            </div>

            {/* Total MCQ Attempts Card */}
            <div className="stat-card mcq-card" onClick={() => handleNavigate('/admin/results')}>
              <div className="card-header">
                <div className="card-icon">📝</div>
                <h3>MCQ Tests</h3>
              </div>
              <div className="card-body">
                <div className="card-value">{stats.mcq.total}</div>
                <div className="card-details">
                  <span className="detail-item">
                    Avg Score: <strong>{stats.mcq.avgScore}%</strong>
                  </span>
                </div>
              </div>
              <div className="card-footer">Click to view results →</div>
            </div>

            {/* Total Resume Analyses Card */}
            <div className="stat-card resume-card" onClick={() => handleNavigate('/admin/resumes')}>
              <div className="card-header">
                <div className="card-icon">📄</div>
                <h3>Resume Analyses</h3>
              </div>
              <div className="card-body">
                <div className="card-value">{stats.resumes.total}</div>
                <div className="card-details">
                  <span className="detail-item">
                    Avg Score: <strong>{stats.resumes.avgScore}%</strong>
                  </span>
                </div>
              </div>
              <div className="card-footer">Click to view resumes →</div>
            </div>

            {/* Total Interview Sessions Card */}
            <div className="stat-card interview-card" onClick={() => handleNavigate('/admin/interviews')}>
              <div className="card-header">
                <div className="card-icon">🎤</div>
                <h3>Interview Sessions</h3>
              </div>
              <div className="card-body">
                <div className="card-value">{stats.interviews.total}</div>
                <div className="card-details">
                  <span className="detail-item">
                    Completed: <strong>{stats.interviews.completed}</strong>
                  </span>
                  <span className="detail-item">
                    Avg Score: <strong>{stats.interviews.avgScore}%</strong>
                  </span>
                </div>
              </div>
              <div className="card-footer">Click to view interviews →</div>
            </div>
          </div>
        </div>

        {/* Quick Actions Section */}
        <div className="quick-actions-section">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <button
              className="action-card users-action"
              onClick={() => handleNavigate('/admin/users')}
            >
              <div className="action-icon">👥</div>
              <h4>Manage Users</h4>
              <p>View and manage all users</p>
            </button>

            <button
              className="action-card results-action"
              onClick={() => handleNavigate('/admin/results')}
            >
              <div className="action-icon">📊</div>
              <h4>MCQ Results</h4>
              <p>Review test results and scores</p>
            </button>

            <button
              className="action-card resumes-action"
              onClick={() => handleNavigate('/admin/resumes')}
            >
              <div className="action-icon">📄</div>
              <h4>Resume Analyses</h4>
              <p>View resume analysis history</p>
            </button>

            <button
              className="action-card interviews-action"
              onClick={() => handleNavigate('/admin/interviews')}
            >
              <div className="action-icon">🎤</div>
              <h4>Interview Records</h4>
              <p>Track interview sessions</p>
            </button>
          </div>
        </div>

        {/* Category Statistics Section */}
        {(stats.mcq.byCategory?.length > 0 || stats.interviews.byCategory?.length > 0) && (
          <div className="category-section">
            <h2>Category Performance</h2>
            <div className="category-grid">
              {/* MCQ by Category */}
              {stats.mcq.byCategory?.length > 0 && (
                <div className="category-box">
                  <h3>📝 MCQ by Category</h3>
                  <div className="category-list">
                    {stats.mcq.byCategory.map((cat) => (
                      <div key={cat._id} className="category-item">
                        <span className="cat-name">{cat._id}</span>
                        <span className="cat-stats">
                          {cat.count} attempts - {Math.round(cat.avgScore)}% avg
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Interviews by Category */}
              {stats.interviews.byCategory?.length > 0 && (
                <div className="category-box">
                  <h3>🎤 Interviews by Category</h3>
                  <div className="category-list">
                    {stats.interviews.byCategory.map((cat) => (
                      <div key={cat._id} className="category-item">
                        <span className="cat-name">{cat._id}</span>
                        <span className="cat-stats">
                          {cat.count} sessions - {Math.round(cat.avgScore)}% avg
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Refresh Stats Button */}
        <div className="footer-actions">
          <button className="refresh-btn" onClick={fetchDashboardStats}>
            🔄 Refresh Statistics
          </button>
        </div>
      </div>
    </div>
  );
}
