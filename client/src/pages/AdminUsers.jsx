import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import adminAPI from '../services/adminAPI';
import '../styles/AdminUsers.css';

export default function AdminUsers() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, [page]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminAPI.getAllUsers(page, limit);
      if (response.success) {
        setUsers(response.data);
        setTotal(response.total);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getRoleBadge = (role) => {
    return role === 'admin' ? '👑 Admin' : '👤 User';
  };

  if (loading && users.length === 0) {
    return (
      <div className="admin-wrapper">
        <Navbar />
        <div className="admin-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading users...</p>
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
          <h1>👥 User Management</h1>
          <p>Total Users: {total}</p>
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

        {/* Users Table */}
        {filteredUsers.length > 0 ? (
          <div className="table-section">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>MCQ Attempts</th>
                  <th>Interviews</th>
                  <th>Resume Analyses</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user._id} className={`user-row ${user.role}`}>
                    <td className="user-name">{user.name}</td>
                    <td className="user-email">{user.email}</td>
                    <td>
                      <span className={`role-badge ${user.role}`}>
                        {getRoleBadge(user.role)}
                      </span>
                    </td>
                    <td className="stat-cell">
                      <span className="stat-badge">{user.mcqAttempts}</span>
                    </td>
                    <td className="stat-cell">
                      <span className="stat-badge">{user.interviewAttempts}</span>
                    </td>
                    <td className="stat-cell">
                      <span className="stat-badge">{user.resumeAnalyses}</span>
                    </td>
                    <td className="date-cell">{formatDate(user.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <p>No users found</p>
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
