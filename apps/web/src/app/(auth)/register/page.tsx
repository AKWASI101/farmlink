'use client';
import React, { useState } from 'react';
import Link from 'next/link';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'CONSUMER'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('http://localhost:4000/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      alert('Registration successful! Please log in.');
      window.location.href = '/login';
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Create Account</h2>
      <p style={{ color: 'var(--color-text-muted)' }}>Join the FarmLink ecosystem today.</p>

      {error && <div style={{ color: 'var(--color-error)', marginTop: '1rem', padding: '1rem', background: '#FFEBEE', borderRadius: '8px' }}>{error}</div>}

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>I am a...</label>
          <select name="role" className="form-input" value={formData.role} onChange={handleChange}>
            <option value="CONSUMER">Shopper (Consumer)</option>
            <option value="FARMER">Farmer / Producer</option>
          </select>
        </div>
        <div className="form-group">
          <label>Full Name</label>
          <input name="name" type="text" className="form-input" value={formData.name} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Email Address</label>
          <input name="email" type="email" className="form-input" value={formData.email} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Phone Number</label>
          <input name="phone" type="tel" className="form-input" value={formData.phone} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input name="password" type="password" className="form-input" value={formData.password} onChange={handleChange} required />
        </div>
        
        <button 
          type="submit" 
          className="primary-btn" 
          style={{ width: '100%', marginTop: '1rem' }}
          disabled={loading}
        >
          {loading ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>

      <div className="auth-links">
        Already have an account? <Link href="/login">Sign in here</Link>
      </div>
    </>
  );
}
