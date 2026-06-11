'use client';

import React, { useEffect, useState } from 'react';
import { useCart } from '../../../../lib/CartContext';

interface Farm {
  id: string;
  name: string;
  location: string;
  bio: string | null;
  verified: boolean;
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

export default function FarmProfile({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = React.use(params);
  const farmId = unwrappedParams.id;

  const { addToCart } = useCart();
  const [farm, setFarm] = useState<Farm | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Track visual "Added!" indicators per listing ID
  const [addedItems, setAddedItems] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    // Fetch farm details and listings concurrently
    Promise.all([
      fetch(`http://localhost:4000/api/v1/farms/${farmId}`).then((r) => {
        if (!r.ok) throw new Error('Farm details not found');
        return r.json();
      }),
      fetch(`http://localhost:4000/api/v1/farms/${farmId}/listings`).then((r) => {
        if (!r.ok) throw new Error('Listings not found');
        return r.json();
      }),
    ])
      .then(([farmData, listingsData]) => {
        setFarm(farmData.data.farm);
        setListings(listingsData.data.listings);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [farmId]);

  const handleAddToCart = (listing: Listing) => {
    // Cast to the type shared in CartContext
    addToCart(listing as any, 1);
    
    setAddedItems((prev) => ({ ...prev, [listing.id]: true }));
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [listing.id]: false }));
    }, 1500);
  };

  if (loading) {
    return <div className="home-container">Loading farm profile...</div>;
  }

  if (error || !farm) {
    return (
      <div className="home-container">
        <div style={{ color: 'var(--color-error)', padding: '1rem', background: '#FFEBEE', borderRadius: '8px' }}>
          Error loading profile: {error || 'Farm not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="home-container">
      <div className="glass" style={{ padding: '3rem', borderRadius: 'var(--radius-lg)', marginBottom: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <h1 style={{ fontSize: '3.5rem', margin: 0 }}>{farm.name}</h1>
          {farm.verified && (
            <span className="status-badge success" style={{ fontSize: '1rem', padding: '0.4rem 1rem' }}>
              Verified
            </span>
          )}
        </div>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.2rem', marginBottom: '1rem' }}>📍 {farm.location}</p>
        <p style={{ maxWidth: '600px', lineHeight: '1.6' }}>{farm.bio || 'No farm biography provided.'}</p>
      </div>

      <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>Available Produce</h2>
      
      {listings.length === 0 ? (
        <div style={{ color: 'var(--color-text-muted)', padding: '2rem', textAlign: 'center' }}>
          This farm currently has no active produce listings for sale.
        </div>
      ) : (
        <div className="grid">
          {listings.map((listing) => (
            <div key={listing.id} className="glass product-card">
              <div className="product-image-container" style={{ position: 'relative', height: '180px', overflow: 'hidden', borderTopLeftRadius: 'var(--radius-md)', borderTopRightRadius: 'var(--radius-md)' }}>
                {listing.imageUrl ? (
                  <img 
                    src={listing.imageUrl} 
                    alt={listing.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'var(--color-primary-light)', opacity: 0.15, height: '100%' }}>
                    <span style={{ fontSize: '3rem' }}>🍏</span>
                  </div>
                )}
              </div>
              <div className="product-info" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>{listing.name}</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', padding: '0.2rem 0.5rem', background: 'var(--color-border)', borderRadius: '4px' }}>
                    {listing.category}
                  </span>
                </div>
                {listing.harvestDate && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
                    📅 Harvested: {new Date(listing.harvestDate).toLocaleDateString()}
                  </p>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
                  <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>
                    GH₵{listing.price.toFixed(2)}{' '}
                    <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>/ {listing.unit}</span>
                  </span>
                  <button 
                    className="add-btn" 
                    onClick={() => handleAddToCart(listing)}
                    style={{ 
                      background: addedItems[listing.id] ? 'var(--color-success)' : 'var(--color-primary)',
                      border: 'none',
                      color: 'white',
                      padding: '0.5rem 1rem',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      transition: 'background 0.2s'
                    }}
                  >
                    {addedItems[listing.id] ? 'Added!' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
