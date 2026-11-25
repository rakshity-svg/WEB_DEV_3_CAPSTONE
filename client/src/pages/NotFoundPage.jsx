import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '80px 20px',
        maxWidth: 500,
        margin: '0 auto'
      }}
    >
      <Compass size={56} color="var(--primary-hover)" style={{ marginBottom: 16 }} />
      <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: 8 }}>404</h1>
      <h2 style={{ fontSize: '1.3rem', marginBottom: 12 }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
        The page or show event you are looking for does not exist or has been moved.
      </p>
      <Link to="/" className="btn btn-primary">
        Back to Home
      </Link>
    </div>
  );
};
