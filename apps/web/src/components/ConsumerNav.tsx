'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCart } from '../lib/CartContext';

export default function ConsumerNav() {
  const { totalItems } = useCart();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Read user details from localStorage on client render
    const storedUser = localStorage.getItem('farmlink_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error('Error parsing stored user', err);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('farmlink_user');
    localStorage.removeItem('farmlink_token');
    setUser(null);
    window.location.href = '/';
  };

  return (
    <nav className="glass consumer-nav">
      <div className="nav-container">
        <Link href="/" className="logo">
          <span style={{ color: 'var(--color-primary)', fontWeight: 'bold', fontSize: '1.5rem' }}>Farm</span>
          <span style={{ color: 'var(--color-text)', fontWeight: 'bold', fontSize: '1.5rem' }}>Link</span>
        </Link>
        <div className="nav-links">
          <Link href="/">Shop</Link>
          <Link href="/farms">Farms</Link>
          {user && user.role === 'FARMER' && (
            <Link href="/dashboard" style={{ color: 'var(--color-primary)', fontWeight: '600' }}>Farmer Board</Link>
          )}
        </div>
        <div className="nav-actions">
          <Link href="/checkout" className="cart-icon">
            Cart ({totalItems})
          </Link>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Hi, {user.name}</span>
              <button 
                onClick={handleLogout} 
                className="login-btn" 
                style={{ 
                  background: 'none', 
                  border: '1px solid var(--color-border)', 
                  cursor: 'pointer',
                  padding: '0.4rem 0.8rem',
                  borderRadius: 'var(--radius-sm)'
                }}
              >
                Logout
              </button>
            </div>
          ) : (
            <Link href="/login" className="login-btn">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
