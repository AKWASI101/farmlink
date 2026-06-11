'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface Farm {
  id: string;
  name: string;
  location: string;
  bio: string | null;
  verified: boolean;
}

export default function FarmsDirectory() {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('http://localhost:4000/api/v1/farms')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to fetch partner farms');
        }
        return res.json();
      })
      .then((data) => {
        setFarms(data.data.farms);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <div className="home-container">
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Our Partner Farms</h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
        Discover and support local farmers committed to quality and sustainability.
      </p>

      {error && (
        <div style={{ color: 'var(--color-error)', margin: '1rem 0', padding: '1rem', background: '#FFEBEE', borderRadius: '8px' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div>Loading farms...</div>
      ) : farms.length === 0 ? (
        <div style={{ color: 'var(--color-text-muted)', padding: '2rem', textAlign: 'center' }}>
          No partner farms are currently registered or verified.
        </div>
      ) : (
        <div className="grid">
          {farms.map((farm) => (
            <div key={farm.id} className="glass product-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.3rem' }}>{farm.name}</h3>
                {farm.verified && <span className="status-badge success">Verified</span>}
              </div>
              <p style={{ color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>📍 {farm.location}</p>
              <p style={{ marginBottom: '1.5rem', fontSize: '0.95rem' }}>{farm.bio || 'No bio available.'}</p>
              
              <Link href={`/farms/${farm.id}`} className="primary-btn" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', display: 'inline-block' }}>
                View Produce
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
