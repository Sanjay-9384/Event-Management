/**
 * Footer.jsx
 * Professional site footer displaying brand info, contact details, and copyright.
 */

import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">✨ Celebration<span>Craft</span></div>
            <p style={{ maxWidth: '380px', marginBottom: '1rem' }}>
              Your full-service event management partner. We curate magical birthday parties, 
              breathtaking marriage celebrations, and high-impact corporate functions tailored to your budget and vision.
            </p>
            <p style={{ fontSize: '0.88rem' }}>📍 100 Grand Boulevard, Celebration Center</p>
            <p style={{ fontSize: '0.88rem' }}>📞 +1 (800) 555-EVENT | ✉️ contact@celebrationcraft.com</p>
          </div>

          <div>
            <h4 style={{ color: '#fff', marginBottom: '1rem', fontSize: '1rem' }}>Event Categories</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
              <li>💍 Wedding & Receptions</li>
              <li>🎂 Birthday Parties</li>
              <li>🏢 Corporate Banquets</li>
              <li>👶 Baby Showers & Naming</li>
              <li>🥂 Anniversaries & Socials</li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#fff', marginBottom: '1rem', fontSize: '1rem' }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
              <li><Link to="/">Home</Link></li>
              <li><a href="#events-section">Browse Packages</a></li>
              <li><Link to="/admin/login">Admin Management Portal</Link></li>
              <li><span style={{ color: '#64748b' }}>Privacy Policy & Terms</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} CelebrationCraft Event Management. Built with React.js & Node.js.</p>
        </div>
      </div>
    </footer>
  );
}
