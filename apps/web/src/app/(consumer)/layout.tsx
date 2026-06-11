import React from 'react';
import { CartProvider } from '../../lib/CartContext';
import ConsumerNav from '../../components/ConsumerNav';
import './consumer.css';

export default function ConsumerLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <div className="consumer-layout">
        <ConsumerNav />
        <main className="consumer-main">{children}</main>
        <footer className="consumer-footer">
          <p>&copy; 2026 FarmLink. All rights reserved.</p>
        </footer>
      </div>
    </CartProvider>
  );
}
