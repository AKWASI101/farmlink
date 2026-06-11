import React from 'react';
import './auth.css';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-layout">
      <div className="auth-sidebar">
        <div className="auth-sidebar-content">
          <h1 style={{ fontSize: '3rem', color: 'white', marginBottom: '1rem' }}>FarmLink</h1>
          <p style={{ fontSize: '1.2rem', color: 'rgba(255,255,255,0.8)' }}>
            The most trusted farm-to-door ecosystem in West Africa.
          </p>
        </div>
      </div>
      <div className="auth-main">
        <div className="auth-card glass">
          {children}
        </div>
      </div>
    </div>
  );
}
