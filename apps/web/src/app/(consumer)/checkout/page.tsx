'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '../../../lib/CartContext';

export default function Checkout() {
  const { items, totalPrice, clearCart, removeFromCart } = useCart();
  
  const [placingOrder, setPlacingOrder] = useState(false);
  const [success, setSuccess] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');
  const [error, setError] = useState('');
  
  const [user, setUser] = useState<any>(null);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [deliveryWindow, setDeliveryWindow] = useState('Morning (8AM - 12PM)');

  useEffect(() => {
    const storedUser = localStorage.getItem('farmlink_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error(err);
      }
    }
  }, []);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('You must be logged in as a consumer to place an order.');
      return;
    }
    if (items.length === 0) {
      setError('Your shopping cart is empty.');
      return;
    }

    setPlacingOrder(true);
    setError('');

    try {
      const orderPayload = {
        consumerId: user.id,
        totalAmount: totalPrice,
        deliveryAddress: deliveryAddress,
        deliveryWindow: `${deliveryWindow}. Instructions: ${deliveryInstructions || 'None'}`,
        items: items.map((item) => ({
          listingId: item.listing.id,
          quantity: item.quantity,
          unitPrice: item.listing.price,
        })),
      };

      const res = await fetch('http://localhost:4000/api/v1/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to place order.');
      }

      setPlacedOrderId(data.data.order.id);
      setSuccess(true);
      clearCart();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setPlacingOrder(false);
    }
  };

  if (success) {
    return (
      <div className="home-container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
        <div className="glass" style={{ padding: '4rem 2rem', borderRadius: 'var(--radius-lg)', maxWidth: '600px', margin: '0 auto' }}>
          <h1 style={{ color: 'var(--color-success)', marginBottom: '1rem', fontSize: '2.5rem' }}>🎉 Order Placed!</h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--color-text)', marginBottom: '1.5rem', fontWeight: '500' }}>
            Order ID: {placedOrderId}
          </p>
          <p style={{ fontSize: '1.1rem', color: 'var(--color-text-muted)', marginBottom: '2.5rem' }}>
            Your fresh produce is on its way. You can track its journey from the farm using our traceability platform.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link href="/" className="primary-btn" style={{ textDecoration: 'none', padding: '0.75rem 1.5rem' }}>
              Return Home
            </Link>
            {/* Link to our tomato traceability batch seeded in the database for demonstration */}
            <Link 
              href="/trace/batch-tomatoes-101" 
              className="primary-btn" 
              style={{ 
                textDecoration: 'none', 
                padding: '0.75rem 1.5rem', 
                background: 'var(--color-success)',
                border: 'none'
              }}
            >
              Trace Seeded Batch
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="home-container">
      <h1 style={{ fontSize: '2.5rem', marginBottom: '2rem' }}>Checkout</h1>

      {error && (
        <div style={{ color: 'var(--color-error)', marginBottom: '2rem', padding: '1rem', background: '#FFEBEE', borderRadius: '8px' }}>
          {error}
        </div>
      )}
      
      {!user && (
        <div className="glass" style={{ padding: '2rem', textAlign: 'center', marginBottom: '2rem' }}>
          <p style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>You need to be logged in to proceed with checkout.</p>
          <Link href="/login" className="primary-btn" style={{ display: 'inline-block', textDecoration: 'none' }}>
            Sign In to Checkout
          </Link>
        </div>
      )}

      {user && items.length === 0 && (
        <div className="glass" style={{ padding: '2rem', textAlign: 'center', marginBottom: '2rem' }}>
          <p style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Your shopping cart is currently empty.</p>
          <Link href="/farms" className="primary-btn" style={{ display: 'inline-block', textDecoration: 'none' }}>
            Browse Produce Directory
          </Link>
        </div>
      )}

      {user && items.length > 0 && (
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <div style={{ flex: '2', minWidth: '300px' }}>
            <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
              <h2 style={{ marginBottom: '1.5rem' }}>Delivery Details</h2>
              <form id="checkout-form" className="auth-form" style={{ marginTop: 0 }} onSubmit={handlePlaceOrder}>
                <div className="form-group">
                  <label>Delivery Address</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    required 
                    placeholder="123 Farm Lane, Lagos" 
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Delivery Window</label>
                  <select 
                    className="form-input" 
                    value={deliveryWindow} 
                    onChange={(e) => setDeliveryWindow(e.target.value)}
                  >
                    <option>Morning (8AM - 12PM)</option>
                    <option>Afternoon (12PM - 4PM)</option>
                    <option>Evening (4PM - 8PM)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Delivery Instructions</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Leave at front door..." 
                    value={deliveryInstructions}
                    onChange={(e) => setDeliveryInstructions(e.target.value)}
                  />
                </div>
              </form>
            </div>
          </div>

          <div style={{ flex: '1', minWidth: '300px' }}>
            <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
              <h2 style={{ marginBottom: '1.5rem' }}>Order Summary</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                {items.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontWeight: '600' }}>{item.quantity}x</span> {item.listing.name}
                      <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <span>GH₵{item.listing.price.toFixed(2)} / {item.listing.unit}</span>
                        <span>•</span>
                        <button 
                          onClick={() => removeFromCart(item.listing.id)}
                          style={{ 
                            background: 'none', 
                            border: 'none', 
                            color: 'var(--color-error)', 
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            padding: 0
                          }}
                        >
                          Remove
                        </button>
                      </p>
                    </div>
                    <span style={{ fontWeight: '500' }}>GH₵{(item.listing.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.2rem' }}>
                  <span>Total</span>
                  <span>GH₵{totalPrice.toFixed(2)}</span>
                </div>
              </div>
              <button 
                form="checkout-form"
                type="submit" 
                className="primary-btn" 
                style={{ width: '100%' }}
                disabled={placingOrder}
              >
                {placingOrder ? 'Processing Order...' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
