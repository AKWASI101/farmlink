'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './farmer.css';

export default function FarmerLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const pathname = usePathname();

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

  const handleLogout = () => {
    localStorage.removeItem('farmlink_user');
    localStorage.removeItem('farmlink_token');
    window.location.href = '/';
  };

  return (
    <div className="farmer-layout">
      <aside className="farmer-sidebar">
        <div className="sidebar-header">
          <Link href="/" style={{ textDecoration: 'none' }}>
            <h2 style={{ color: 'var(--color-primary-light)' }}>FarmLink</h2>
          </Link>
        </div>
        <nav className="sidebar-nav">
          <Link href="/dashboard" className={pathname === '/dashboard' ? 'active' : ''}>Dashboard</Link>
          <Link href="/inventory" className={pathname === '/inventory' ? 'active' : ''}>Inventory</Link>
          <Link href="/orders" className={pathname === '/orders' ? 'active' : ''}>Fulfillment (Orders)</Link>
          <Link href="/" style={{ marginTop: '2rem', opacity: 0.8 }}>← Go to Storefront</Link>
        </nav>
        <div className="sidebar-footer">
          <button 
            onClick={handleLogout}
            style={{ 
              background: 'none', 
              border: 'none', 
              color: 'var(--color-text-muted)', 
              cursor: 'pointer',
              fontWeight: '500',
              padding: '0.5rem'
            }}
          >
            Sign Out
          </button>
        </div>
      </aside>
      <main className="farmer-main">
        <header className="farmer-header glass" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>Welcome back, <strong style={{ color: 'var(--color-primary)' }}>{user ? user.name : 'Farmer'}</strong>!</div>
          <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>June 11, 2026</div>
        </header>
        <div className="farmer-content">
          {children}
        </div>
      </main>
    </div>
  );
}
