/**
 * EventDetailPage.jsx
 * Public page displaying in-depth details of an individual event package.
 * Visitors can inspect all package inclusions, capacity, venue, and pricing without logging in.
 */

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchEventById } from '../services/api';
import BookingModal from '../components/BookingModal';

export default function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadEvent() {
      try {
        setLoading(true);
        setError(null);
        const response = await fetchEventById(id);
        if (isMounted) {
          setEvent(response.data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Event not found or failed to load.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadEvent();
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>⏳</div>
        <p style={{ color: 'var(--text-secondary)' }}>Loading event details...</p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
        <h2 style={{ marginBottom: '1rem', color: 'var(--secondary)' }}>Event Package Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          {error || "The event you are looking for doesn't exist or has been removed."}
        </p>
        <Link to="/" className="btn btn-primary">
          ← Back to All Events
        </Link>
      </div>
    );
  }

  const formattedPrice = event.price
    ? `$${Number(event.price).toLocaleString()}`
    : 'Custom Quote';

  return (
    <div className="detail-page-wrapper">
      <div className="container">
        {/* Navigation Breadcrumb */}
        <Link to="/" className="back-link">
          ← Back to All Packages
        </Link>

        <div className="detail-layout">
          {/* Main Content Area */}
          <div className="detail-media-card">
            <img
              src={event.imageUrl || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80'}
              alt={event.title}
              className="detail-main-img"
            />
            <div className="detail-main-info">
              <span className="badge badge-new" style={{ marginBottom: '0.8rem' }}>
                {event.category}
              </span>
              <h1 className="detail-title">{event.title}</h1>
              <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', lineHeight: '1.7', whiteSpace: 'pre-line' }}>
                {event.description}
              </p>

              {/* Package Inclusions / Features */}
              <div style={{ marginTop: '2.5rem' }}>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--secondary)', marginBottom: '1rem' }}>
                  What's Included in This Package
                </h3>
                {event.features && event.features.length > 0 ? (
                  <ul className="detail-features-list">
                    {event.features.map((feature, idx) => (
                      <li key={idx} className="detail-feature-item">
                        <span style={{ color: 'var(--success)' }}>✓</span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                    Standard event planning, decor, coordination, and setup included.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Booking Card */}
          <aside className="detail-sidebar">
            <div className="detail-price-box">
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Pricing Starts From
              </span>
              <div className="detail-price-amount">{formattedPrice}</div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                *Customizable based on guest count and menu
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.25rem' }}>👥</span>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>CAPACITY</div>
                  <div style={{ fontWeight: 600 }}>{event.capacity || 'Flexible'}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.25rem' }}>📍</span>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>VENUE / LOCATION</div>
                  <div style={{ fontWeight: 600 }}>{event.location || 'Location on Request'}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.25rem' }}>🛡️</span>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>GUARANTEE</div>
                  <div style={{ fontWeight: 600 }}>Dedicated On-Site Coordinator</div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="btn btn-primary btn-block"
              style={{ padding: '0.85rem 1.5rem', fontSize: '1.05rem' }}
            >
              Book Enquiry for This Event
            </button>
            <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
              No immediate payment required. We will discuss availability first.
            </p>
          </aside>
        </div>
      </div>

      {/* Booking Modal */}
      {isModalOpen && (
        <BookingModal
          event={event}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}
