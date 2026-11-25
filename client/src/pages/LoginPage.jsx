import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { authApi } from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { LogIn, Github, AlertTriangle } from 'lucide-react';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await authApi.login({ email, password });
      if (response && response.data) {
        login(response.data.token, response.data.user);
        navigate(redirectPath, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGitHubLogin = () => {
    window.location.href = authApi.getGitHubAuthUrl();
  };

  return (
    <div className="auth-container">
      <div className="auth-header">
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 6 }}>Welcome Back</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Sign in to access your bookings and reserved tickets.
        </p>
      </div>

      {error && (
        <div
          style={{
            padding: '10px 14px',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 'var(--radius-sm)',
            marginBottom: 20,
            color: '#fca5a5',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      <button
        type="button"
        className="btn btn-github"
        onClick={handleGitHubLogin}
        style={{ marginBottom: 16 }}
      >
        <Github size={18} />
        <span>Continue with GitHub</span>
      </button>

      <div className="auth-divider">Or continue with email</div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input
            type="email"
            required
            className="form-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Password</label>
          <input
            type="password"
            required
            className="form-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', marginTop: 8 }}
          disabled={isSubmitting}
        >
          <LogIn size={16} />
          <span>{isSubmitting ? 'Signing In...' : 'Sign In'}</span>
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: 24, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
        Do not have an account?{' '}
        <Link to="/register" style={{ color: 'var(--primary-hover)', fontWeight: 600 }}>
          Create an account
        </Link>
      </div>
    </div>
  );
};
