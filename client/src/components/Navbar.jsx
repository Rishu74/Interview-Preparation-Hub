import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import '../styles/Navbar.css';

export default function Navbar() {
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState('user');
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    // Get user data from localStorage
    const userData = localStorage.getItem('userData');
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        setUserName(parsed.name);
        setUserEmail(parsed.email);
        setUserRole(parsed.role || 'user');
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('userData');

      // Redirect to login
      navigate('/');
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-brand">
          <h1>🎯 Interview Preparation Hub</h1>
        </Link>

        {token && (
          <div className="navbar-user-section">
            <div className="nav-links">
              {userRole === 'admin' && (
                <Link to="/admin" className="admin-link">
                  🛡️ Admin Panel
                </Link>
              )}
            </div>
            <div className="user-info">
              <span className="user-name">{userName || 'User'}</span>
              <span className="user-email">{userEmail}</span>
              {userRole === 'admin' && <span className="admin-badge">Admin</span>}
            </div>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

