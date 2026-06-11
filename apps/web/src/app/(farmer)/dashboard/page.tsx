'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface Farm {
  id: string;
  name: string;
  location: string;
  bio: string | null;
  verified: boolean;
  rating: number;
}

interface Listing {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  quantity: number;
  imageUrl?: string | null;
}

export default function FarmerDashboard() {
  const [user, setUser] = useState<any>(null);
  const [farm, setFarm] = useState<Farm | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Farm creation form state
  const [farmName, setFarmName] = useState('');
  const [farmLocation, setFarmLocation] = useState('');
  const [farmBio, setFarmBio] = useState('');
  const [creatingFarm, setCreatingFarm] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('farmlink_user');
    if (!storedUser) {
      setError('Please sign in to view the farmer dashboard.');
      setLoading(false);
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      fetchFarmAndListings(parsedUser.id);
    } catch (err) {
      setError('Failed to load user session.');
      setLoading(false);
    }
  }, []);

  const fetchFarmAndListings = async (userId: string) => {
    try {
      // 1. Fetch farm details
      const farmRes = await fetch(`http://localhost:4000/api/v1/farms/owner/${userId}`);
      if (!farmRes.ok) {
        throw new Error('Failed to retrieve farm details.');
      }
      const farmData = await farmRes.json();
      const currentFarm = farmData.data.farm;

      if (currentFarm) {
        setFarm(currentFarm);
        // Save farm info to localStorage for other pages to use
        localStorage.setItem('farmlink_farm', JSON.stringify(currentFarm));

        // 2. Fetch listings if farm exists
        const listingsRes = await fetch(`http://localhost:4000/api/v1/farms/${currentFarm.id}/listings`);
        if (listingsRes.ok) {
          const listingsData = await listingsRes.json();
          setListings(listingsData.data.listings);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setCreatingFarm(true);
    setError('');

    try {
      const res = await fetch('http://localhost:4000/api/v1/farms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          name: farmName,
          location: farmLocation,
          bio: farmBio,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to create farm profile.');
      }

      setFarm(data.data.farm);
      localStorage.setItem('farmlink_farm', JSON.stringify(data.data.farm));
      alert('Farm profile created successfully!');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCreatingFarm(false);
    }
  };

  if (loading) {
    return <div className="dashboard-container">Loading dashboard...</div>;
  }

  if (error && !user) {
    return (
      <div className="dashboard-container" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <div className="glass" style={{ padding: '3rem', maxWidth: '500px', margin: '0 auto' }}>
          <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>{error}</p>
          <Link href="/login" className="primary-btn" style={{ textDecoration: 'none' }}>
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  // Render Setup Farm Profile if the user doesn't own a farm yet
  if (!farm) {
    return (
      <div className="dashboard-container">
        <div className="glass" style={{ padding: '3rem', maxWidth: '600px', margin: '0 auto', borderRadius: 'var(--radius-lg)' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Setup Your Farm</h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
            Before you can list produce and accept customer orders, please create your farm profile.
          </p>

          {error && (
            <div style={{ color: 'var(--color-error)', padding: '1rem', background: '#FFEBEE', borderRadius: '8px', marginBottom: '1.5rem' }}>
              {error}
            </div>
          )}

          <form className="auth-form" style={{ marginTop: 0 }} onSubmit={handleCreateFarm}>
            <div className="form-group">
              <label>Farm Name</label>
              <input 
                type="text" 
                className="form-input" 
                required 
                placeholder="e.g., Green Valley Organic" 
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Location (City, Country)</label>
              <input 
                type="text" 
                className="form-input" 
                required 
                placeholder="e.g., Ibadan, NG" 
                value={farmLocation}
                onChange={(e) => setFarmLocation(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Farm Description / Bio</label>
              <textarea 
                className="form-input" 
                rows={4}
                style={{ resize: 'vertical', fontFamily: 'inherit', padding: '0.8rem' }}
                placeholder="Tell consumers about your farming practices, values, and produce..."
                value={farmBio}
                onChange={(e) => setFarmBio(e.target.value)}
              />
            </div>
            <button 
              type="submit" 
              className="primary-btn" 
              style={{ width: '100%', marginTop: '1rem' }}
              disabled={creatingFarm}
            >
              {creatingFarm ? 'Setting up...' : 'Create Farm Profile'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalStock = listings.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <div className="dashboard-container">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{farm.name}</h1>
        <p style={{ color: 'var(--color-text-muted)' }}>📍 {farm.location} | {farm.verified ? '✓ Verified Partner Farm' : 'Pending Verification'}</p>
      </div>

      <div className="stats-row">
        <div className="stat-card glass" style={{ textAlign: 'center', padding: '2rem' }}>
          <h3>Produce Listings</h3>
          <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--color-primary)', margin: '1rem 0' }}>
            {listings.length}
          </div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Active listings in store</p>
        </div>
        <div className="stat-card glass" style={{ textAlign: 'center', padding: '2rem' }}>
          <h3>Total Stock</h3>
          <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--color-primary)', margin: '1rem 0' }}>
            {totalStock}
          </div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Available units of produce</p>
        </div>
        <div className="stat-card glass" style={{ textAlign: 'center', padding: '2rem' }}>
          <h3>Farm Rating</h3>
          <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--color-success)', margin: '1rem 0' }}>
            {farm.rating.toFixed(1)} ★
          </div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Customer satisfaction score</p>
        </div>
      </div>

      <div className="inventory-section glass" style={{ marginTop: '3rem' }}>
        <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2>Current Produce Inventory</h2>
          <Link href="/inventory" className="primary-btn-small" style={{ textDecoration: 'none' }}>
            Manage Inventory
          </Link>
        </div>
        
        {listings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
            No listings added yet. Click "Manage Inventory" to create your first produce listing.
          </div>
        ) : (
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Produce Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((item) => (
                <tr key={item.id}>
                  <td style={{ fontWeight: '600' }}>{item.name}</td>
                  <td>{item.category}</td>
                  <td>GH₵{item.price.toFixed(2)} / {item.unit}</td>
                  <td>{item.quantity} {item.unit}s</td>
                  <td>
                    <span className={`status-badge ${item.quantity < 20 ? 'warning' : 'success'}`}>
                      {item.quantity === 0 ? 'Out of Stock' : item.quantity < 20 ? 'Low Stock' : 'In Stock'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
