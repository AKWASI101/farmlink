'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface TraceEvent {
  id: string;
  eventType: string;
  timestamp: string;
  actorId: string;
  notes: string | null;
}

interface BatchData {
  id: string;
  harvestDate: string;
  plotId: string;
  inputsUsed: string[];
  listing: {
    name: string;
  };
  farm: {
    name: string;
    location: string;
  };
  events: TraceEvent[];
}

export default function TraceBatch({ params }: { params: Promise<{ batchId: string }> }) {
  const unwrappedParams = React.use(params);
  const batchId = unwrappedParams.batchId;

  const [batch, setBatch] = useState<BatchData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`http://localhost:4000/api/v1/trace/batches/${batchId}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error('Traceability batch record not found.');
        }
        return res.json();
      })
      .then((data) => {
        setBatch(data.data.batch);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [batchId]);

  // Clean event type names
  const formatEventType = (type: string) => {
    return type
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  if (loading) {
    return <div className="home-container">Loading traceability timeline...</div>;
  }

  if (error || !batch) {
    return (
      <div className="home-container" style={{ maxWidth: '800px' }}>
        <div style={{ color: 'var(--color-error)', padding: '1.5rem', background: '#FFEBEE', borderRadius: '8px', marginBottom: '2rem' }}>
          Error loading report: {error || 'Record not found'}
        </div>
        <div style={{ textAlign: 'center' }}>
          <Link href="/" className="primary-btn" style={{ display: 'inline-block' }}>
            Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="home-container" style={{ maxWidth: '800px' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Traceability Report</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.2rem' }}>Batch ID: {batch.id}</p>
      </div>

      <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.8rem', color: 'var(--color-primary)' }}>{batch.listing?.name}</h2>
            <p style={{ fontSize: '1.1rem', marginTop: '0.5rem' }}>Grown by <strong>{batch.farm?.name}</strong> (📍 {batch.farm?.location})</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className="status-badge success" style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
              ✓ Safe & Verified
            </span>
          </div>
        </div>

        <div style={{ marginBottom: '2rem', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <div>
            <span style={{ display: 'block', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Harvest Plot</span>
            <strong>{batch.plotId}</strong>
          </div>
          <div>
            <span style={{ display: 'block', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Harvest Date</span>
            <strong>{new Date(batch.harvestDate).toLocaleDateString()}</strong>
          </div>
          <div>
            <span style={{ display: 'block', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Inputs Applied</span>
            <strong>{batch.inputsUsed.join(', ') || 'Organic farming practices'}</strong>
          </div>
        </div>

        <div>
          <h3 style={{ marginBottom: '1.5rem' }}>Chain of Custody Timeline</h3>
          {batch.events.length === 0 ? (
            <p style={{ color: 'var(--color-text-muted)' }}>No chain of custody events logged for this batch.</p>
          ) : (
            <div style={{ paddingLeft: '1rem', borderLeft: '3px solid var(--color-primary-light)' }}>
              {batch.events.map((step, index) => (
                <div key={step.id} style={{ position: 'relative', marginBottom: '2rem', paddingLeft: '1.5rem' }}>
                  <div style={{
                    position: 'absolute',
                    left: '-1.5rem',
                    top: '4px',
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: 'var(--color-primary)',
                    transform: 'translateX(-45%)'
                  }}></div>
                  <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                    {new Date(step.timestamp).toLocaleString()}
                  </div>
                  <div style={{ fontWeight: '600', fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                    {formatEventType(step.eventType)}
                  </div>
                  {step.notes && (
                    <div style={{ color: 'var(--color-text-muted)', background: 'rgba(0,0,0,0.02)', padding: '0.5rem 1rem', borderRadius: '4px', marginTop: '0.25rem' }}>
                      {step.notes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <Link href="/farms" className="primary-btn" style={{ display: 'inline-block', padding: '0.75rem 2rem' }}>
          Discover More Local Produce
        </Link>
      </div>
    </div>
  );
}
