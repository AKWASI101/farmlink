'use client';

import React, { useEffect, useState } from 'react';
import { useCart } from '../../lib/CartContext';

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
  farmName?: string;
  imageUrl?: string | null;
}

export default function ConsumerHome() {
  const { addToCart } = useCart();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedItems, setAddedItems] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    // Fetch verified farms first, then fetch their listings
    fetch('http://localhost:4000/api/v1/farms')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load partner farms');
        return res.json();
      })
      .then(async (data) => {
        const farms: Farm[] = data.data.farms;
        if (farms.length === 0) {
          setListings([]);
          setLoading(false);
          return;
        }

        try {
          const fetchListingsPromises = farms.map((farm) =>
            fetch(`http://localhost:4000/api/v1/farms/${farm.id}/listings`)
              .then((res) => res.json())
              .then((listingsData) => {
                const farmListings: Listing[] = listingsData.data.listings;
                // Annotate listing with the farm name
                return farmListings.map((l) => ({ ...l, farmName: farm.name }));
              })
          );

          const results = await Promise.all(fetchListingsPromises);
          const allListings = results.flat();
          setListings(allListings);
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const handleAdd = (listing: Listing) => {
    addToCart(listing as any, 1);
    setAddedItems((prev) => ({ ...prev, [listing.id]: true }));
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [listing.id]: false }));
    }, 1500);
  };

  return (
    <div className="home-container">
      <section className="hero">
        <div className="hero-content">
          <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Fresh From Farm to Your Door.</h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
            Enjoy locally sourced, organic produce delivered weekly. Full transparency from seed to table.
          </p>
          <a href="/farms" className="primary-btn" style={{ textDecoration: 'none', display: 'inline-block' }}>
            Browse Partner Farms
          </a>
        </div>
      </section>

      <section className="produce-grid">
        <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>Weekly Fresh Produce</h2>

        {error && (
          <div style={{ color: 'var(--color-error)', margin: '1rem 0', padding: '1rem', background: '#FFEBEE', borderRadius: '8px' }}>
            {error}
          </div>
        )}

        {loading ? (
          <div>Loading fresh produce...</div>
        ) : listings.length === 0 ? (
          <div style={{ color: 'var(--color-text-muted)', padding: '2rem', textAlign: 'center' }}>
            No fresh produce is currently available for purchase.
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
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>{listing.name}</h3>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                    Grown by: <strong>{listing.farmName}</strong>
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>
                      GH₵{listing.price.toFixed(2)}{' '}
                      <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>/ {listing.unit}</span>
                    </span>
                    <button 
                      className="add-btn" 
                      onClick={() => handleAdd(listing)}
                      style={{ 
                        background: addedItems[listing.id] ? 'var(--color-success)' : 'var(--color-primary)',
                        border: 'none',
                        color: 'white',
                        padding: '0.5rem 1.2rem',
                        borderRadius: 'var(--radius-sm)',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        transition: 'background 0.2s'
                      }}
                    >
                      {addedItems[listing.id] ? 'Added!' : 'Add'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
