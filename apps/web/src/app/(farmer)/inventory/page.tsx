'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface Farm {
  id: string;
  name: string;
}

interface Listing {
  id: string;
  farmId: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  quantity: number;
  harvestDate: string | null;
  imageUrl?: string | null;
}

export default function FarmerInventory() {
  const [farm, setFarm] = useState<Farm | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // New listing form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Vegetables');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('lb');
  const [quantity, setQuantity] = useState('');
  const [harvestDate, setHarvestDate] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('http://localhost:4000/api/v1/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Image upload failed');
      }

      setImageUrl(data.data.url);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('farmlink_user');
    if (!storedUser) {
      setError('Please sign in to view inventory.');
      setLoading(false);
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      const storedFarm = localStorage.getItem('farmlink_farm');
      
      if (storedFarm) {
        const parsedFarm = JSON.parse(storedFarm);
        setFarm(parsedFarm);
        fetchListings(parsedFarm.id);
      } else {
        // Fetch farm profile from backend in case localStorage was cleared
        fetch(`http://localhost:4000/api/v1/farms/owner/${parsedUser.id}`)
          .then((res) => {
            if (!res.ok) throw new Error('Farm lookup failed');
            return res.json();
          })
          .then((data) => {
            const fetchedFarm = data.data.farm;
            if (fetchedFarm) {
              setFarm(fetchedFarm);
              localStorage.setItem('farmlink_farm', JSON.stringify(fetchedFarm));
              fetchListings(fetchedFarm.id);
            } else {
              setError('Please set up your farm profile on the Dashboard first.');
              setLoading(false);
            }
          })
          .catch((err) => {
            setError('Please set up your farm profile on the Dashboard first.');
            setLoading(false);
          });
      }
    } catch (err) {
      setError('Failed to load user session.');
      setLoading(false);
    }
  }, []);

  const fetchListings = async (farmId: string) => {
    try {
      const res = await fetch(`http://localhost:4000/api/v1/farms/${farmId}/listings`);
      if (!res.ok) {
        throw new Error('Failed to retrieve listings.');
      }
      const data = await res.json();
      setListings(data.data.listings);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!farm) return;

    setSaving(true);
    setError('');

    try {
      const res = await fetch(`http://localhost:4000/api/v1/farms/${farm.id}/listings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          category,
          price: parseFloat(price),
          unit,
          quantity: parseInt(quantity),
          harvestDate: harvestDate || null,
          imageUrl: imageUrl || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to save listing.');
      }

      // Reset form and refresh list
      setName('');
      setCategory('Vegetables');
      setPrice('');
      setUnit('lb');
      setQuantity('');
      setHarvestDate('');
      setImageUrl('');
      setShowAddForm(false);
      
      // Fetch fresh listings
      fetchListings(farm.id);
      alert('Produce listing added successfully!');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="dashboard-container">Loading inventory...</div>;
  }

  if (error && !farm) {
    return (
      <div className="dashboard-container" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <div className="glass" style={{ padding: '3rem', maxWidth: '500px', margin: '0 auto' }}>
          <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>{error}</p>
          <Link href="/dashboard" className="primary-btn" style={{ textDecoration: 'none' }}>
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem' }}>Inventory Management</h1>
        <button 
          className="primary-btn-small" 
          onClick={() => setShowAddForm(!showAddForm)}
        >
          {showAddForm ? 'Cancel' : '+ New Listing'}
        </button>
      </div>

      {error && (
        <div style={{ color: 'var(--color-error)', padding: '1rem', background: '#FFEBEE', borderRadius: '8px', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      {showAddForm && (
        <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>Add New Produce Listing</h2>
          <form className="auth-form" style={{ marginTop: 0 }} onSubmit={handleSaveListing}>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div className="form-group" style={{ flex: '2', minWidth: '250px' }}>
                <label>Produce Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required 
                  placeholder="e.g., Organic Heirloom Tomatoes" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="form-group" style={{ flex: '1', minWidth: '150px' }}>
                <label>Category</label>
                <select 
                  className="form-input" 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option>Vegetables</option>
                  <option>Fruits</option>
                  <option>Grains</option>
                  <option>Poultry</option>
                  <option>Dairy</option>
                </select>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div className="form-group" style={{ flex: '1', minWidth: '100px' }}>
                <label>Price (GH₵)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  className="form-input" 
                  required 
                  placeholder="5.99" 
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
              <div className="form-group" style={{ flex: '1', minWidth: '100px' }}>
                <label>Unit</label>
                <select 
                  className="form-input" 
                  value={unit} 
                  onChange={(e) => setUnit(e.target.value)}
                >
                  <option value="lb">per lb</option>
                  <option value="kg">per kg</option>
                  <option value="bunch">per bunch</option>
                  <option value="dozen">per dozen</option>
                  <option value="box">per box</option>
                </select>
              </div>
              <div className="form-group" style={{ flex: '1', minWidth: '100px' }}>
                <label>Available Quantity</label>
                <input 
                  type="number" 
                  className="form-input" 
                  required 
                  placeholder="100" 
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <div className="form-group" style={{ flex: '1', minWidth: '150px' }}>
                <label>Harvest Date</label>
                <input 
                  type="date" 
                  className="form-input" 
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                />
              </div>
              <div className="form-group" style={{ flex: '2', minWidth: '250px' }}>
                <label>Attach Product Image</label>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="form-input" 
                  style={{ padding: '0.6rem 1rem' }}
                  onChange={handleImageUpload}
                />
                {uploading && <div style={{ fontSize: '0.85rem', color: 'var(--color-primary)', marginTop: '0.25rem' }}>Uploading image...</div>}
              </div>
            </div>

            {imageUrl && (
              <div style={{ marginTop: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: '500', marginBottom: '0.5rem' }}>Image Preview</label>
                <div style={{ position: 'relative', width: '120px', height: '120px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
                  <img 
                    src={imageUrl} 
                    alt="Preview" 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <button 
                    type="button" 
                    onClick={() => setImageUrl('')}
                    style={{ 
                      position: 'absolute', 
                      top: '4px', 
                      right: '4px', 
                      background: 'rgba(211, 47, 47, 0.9)', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '50%', 
                      width: '24px', 
                      height: '24px', 
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 'bold',
                      fontSize: '0.8rem'
                    }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            <button 
              type="submit" 
              className="primary-btn" 
              style={{ marginTop: '1rem', alignSelf: 'flex-start' }}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Listing'}
            </button>
          </form>
        </div>
      )}

      <div className="inventory-section glass">
        <h2 style={{ marginBottom: '1.5rem' }}>Active Listings</h2>
        {listings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
            No active listings found. Click "+ New Listing" to add your first item!
          </div>
        ) : (
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Produce Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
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
                      {item.quantity === 0 ? 'Out of Stock' : item.quantity < 20 ? 'Low Stock' : 'Active'}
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
