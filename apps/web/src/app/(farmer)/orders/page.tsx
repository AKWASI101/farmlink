'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface Farm {
  id: string;
}

interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: number;
  listing: {
    id: string;
    name: string;
    farmId: string;
  };
}

interface Order {
  id: string;
  consumer: {
    name: string;
    email: string;
  };
  totalAmount: number;
  deliveryAddress: string;
  deliveryWindow: string;
  status: string; // PENDING, PAID, PROCESSING, DISPATCHED, DELIVERED, etc.
  createdAt: string;
  orderItems: OrderItem[];
}

export default function FarmerOrders() {
  const [farm, setFarm] = useState<Farm | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('Pending');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('farmlink_user');
    if (!storedUser) {
      setError('Please sign in to view orders.');
      setLoading(false);
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      const storedFarm = localStorage.getItem('farmlink_farm');

      if (storedFarm) {
        const parsedFarm = JSON.parse(storedFarm);
        setFarm(parsedFarm);
        fetchOrders(parsedFarm.id);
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
              fetchOrders(fetchedFarm.id);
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

  const fetchOrders = async (farmId: string) => {
    try {
      const res = await fetch('http://localhost:4000/api/v1/orders');
      if (!res.ok) {
        throw new Error('Failed to retrieve orders list.');
      }
      const data = await res.json();
      
      // Filter orders where at least one item belongs to this farmer's farm
      const allOrders = data.data.orders || [];
      const filtered = allOrders.filter((order: any) => 
        order.orderItems.some((item: any) => item.listing && item.listing.farmId === farmId)
      );
      
      setOrders(filtered);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    if (!farm) return;
    setUpdatingId(orderId);
    try {
      const res = await fetch(`http://localhost:4000/api/v1/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        throw new Error('Failed to update order status.');
      }

      // Refresh list
      await fetchOrders(farm.id);
      alert(`Order successfully marked as ${newStatus.toLowerCase()}!`);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // Map backend status to frontend tab
  const getOrdersForTab = () => {
    return orders.filter((order) => {
      if (activeTab === 'Pending') {
        return ['PENDING', 'PAID', 'PROCESSING'].includes(order.status);
      }
      if (activeTab === 'Dispatched') {
        return order.status === 'DISPATCHED';
      }
      if (activeTab === 'Delivered') {
        return order.status === 'DELIVERED';
      }
      return false;
    });
  };

  if (loading) {
    return <div className="dashboard-container">Loading orders...</div>;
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

  const tabOrders = getOrdersForTab();

  return (
    <div className="dashboard-container">
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Order Fulfillment</h1>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        {['Pending', 'Dispatched', 'Delivered'].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '0.75rem 2rem',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              background: activeTab === tab ? '#4F46E5' : 'var(--color-surface)',
              color: activeTab === tab ? 'white' : 'var(--color-text)',
              cursor: 'pointer',
              fontWeight: '600',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="inventory-section glass">
        <table className="inventory-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Date Placed</th>
              <th>Items Ordered</th>
              <th>Total Value</th>
              <th>Delivery Details</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tabOrders.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                  No orders found for this status.
                </td>
              </tr>
            ) : (
              tabOrders.map((order) => {
                // Get only the items in this order that belong to the farmer's farm
                const farmItems = order.orderItems.filter(
                  (item) => item.listing && item.listing.farmId === farm?.id
                );
                
                const farmTotal = farmItems.reduce(
                  (sum, item) => sum + item.quantity * item.unitPrice, 
                  0
                );

                return (
                  <tr key={order.id}>
                    <td style={{ fontWeight: '600', fontSize: '0.85rem' }}>{order.id.slice(0, 8)}...</td>
                    <td>
                      <div>{order.consumer?.name || 'Anonymous Customer'}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                        {order.consumer?.email}
                      </div>
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                      <ul style={{ paddingLeft: '1rem', margin: 0, fontSize: '0.9rem' }}>
                        {farmItems.map((item) => (
                          <li key={item.id}>
                            {item.quantity}x {item.listing?.name}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td style={{ fontWeight: '600' }}>GH₵{farmTotal.toFixed(2)}</td>
                    <td style={{ fontSize: '0.9rem' }}>
                      <div style={{ fontWeight: '500' }}>{order.deliveryAddress}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                        {order.deliveryWindow}
                      </div>
                    </td>
                    <td>
                      {['PENDING', 'PAID', 'PROCESSING'].includes(order.status) && (
                        <button 
                          className="primary-btn-small" 
                          style={{ fontSize: '0.8rem' }}
                          disabled={updatingId === order.id}
                          onClick={() => handleUpdateStatus(order.id, 'DISPATCHED')}
                        >
                          {updatingId === order.id ? 'Loading...' : 'Mark Dispatched'}
                        </button>
                      )}
                      {order.status === 'DISPATCHED' && (
                        <button 
                          className="primary-btn-small" 
                          style={{ fontSize: '0.8rem', background: 'var(--color-success)' }}
                          disabled={updatingId === order.id}
                          onClick={() => handleUpdateStatus(order.id, 'DELIVERED')}
                        >
                          {updatingId === order.id ? 'Loading...' : 'Mark Delivered'}
                        </button>
                      )}
                      {order.status === 'DELIVERED' && (
                        <span style={{ color: 'var(--color-success)', fontWeight: '600', fontSize: '0.9rem' }}>
                          ✓ Fulfilled
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
