import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/authApi';
import { AlertTriangle, CheckCircle } from 'lucide-react';

export const OAuthCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    const authError = searchParams.get('error');

    if (authError) {
      setError(decodeURIComponent(authError));
      return;
    }

    if (!token) {
      setError('No authentication token received from GitHub.');
      return;
    }

    localStorage.setItem('token', token);

    authApi
      .getMe()
      .then((res) => {
        if (res && res.data && res.data.user) {
          login(token, res.data.user);
          navigate('/', { replace: true });
        } else {
          setError('Failed to load user profile after GitHub sign in.');
        }
      })
      .catch((err) => {
        setError(err.message || 'Failed to authenticate user.');
      });
  }, [searchParams, login, navigate]);

  return (
    <div className="auth-container" style={{ textAlign: 'center' }}>
      {error ? (
        <div>
          <AlertTriangle size={36} color="var(--primary-hover)" style={{ marginBottom: 12 }} />
          <h2 style={{ fontSize: '1.3rem', marginBottom: 8 }}>Authentication Error</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 20 }}>
            {error}
          </p>
          <Link to="/login" className="btn btn-secondary">
            Return to Login
          </Link>
        </div>
      ) : (
        <div>
          <CheckCircle size={36} color="var(--accent-cyan)" style={{ marginBottom: 12 }} />
          <h2 style={{ fontSize: '1.3rem', marginBottom: 8 }}>Authenticating with GitHub...</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Finalizing your session. Please hold on.
          </p>
        </div>
      )}
    </div>
  );
};
