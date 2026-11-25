import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Ticket, User, LogOut, Shield, Compass, BookmarkCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="nav-container">
        <Link to="/" className="brand-logo">
          <div className="brand-icon">
            <Ticket size={20} />
          </div>
          <span>Book<span style={{ color: 'var(--primary-hover)' }}>My</span>Show</span>
        </Link>

        <nav className="nav-links">
          <NavLink
            to="/"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Compass size={16} style={{ display: 'inline', marginRight: 6, verticalAlign: -2 }} />
            Browse Shows
          </NavLink>

          {isAuthenticated && (
            <NavLink
              to="/my-bookings"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <BookmarkCheck size={16} style={{ display: 'inline', marginRight: 6, verticalAlign: -2 }} />
              My Bookings
            </NavLink>
          )}

          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Shield size={16} style={{ display: 'inline', marginRight: 6, verticalAlign: -2 }} />
              Admin Portal
            </NavLink>
          )}
        </nav>

        <div className="nav-user-actions">
          {isAuthenticated ? (
            <>
              <div className="user-badge">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="user-avatar" />
                ) : (
                  <div className="user-avatar">
                    <User size={14} />
                  </div>
                )}
                <span>{user?.name?.split(' ')[0]}</span>
                {isAdmin && <span className="role-pill">Admin</span>}
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-secondary"
                title="Sign Out"
                style={{ padding: '6px 12px' }}
              >
                <LogOut size={16} />
                <span>Exit</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
