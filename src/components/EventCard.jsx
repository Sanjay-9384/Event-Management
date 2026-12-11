/**
 * EventCard.jsx
 * Displays an individual event package card on the public home page.
 * Shows high-resolution cover photo, category badge, guest capacity, price, and actions.
 */

import React from 'react';
import { Link } from 'react-router-dom';

export default function EventCard({ event, onBookNow }) {
  // Format price into USD currency display
  const formattedPrice = event.price
    ? `$${Number(event.price).toLocaleString()}`
    : 'Custom Quote';

  return (
    <article className="event-card">
      <div className="event-card-media">
        <img
          src={event.imageUrl || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80'}
          alt={event.title}
          className="event-card-img"
          loading="lazy"
        />
        <span className="event-category-badge">{event.category}</span>
        <span className="event-price-badge">From {formattedPrice}</span>
      </div>

      <div className="event-card-body">
        <h3 className="event-card-title">{event.title}</h3>
        <p className="event-card-desc">
          {event.shortDescription || event.description?.slice(0, 110) + '...'}
        </p>

        <div className="event-card-meta">
          <div className="meta-item">
            <span>👥</span>
            <span>Capacity: <strong>{event.capacity || 'Flexible'}</strong></span>
          </div>
          <div className="meta-item">
            <span>📍</span>
            <span>{event.location || 'Location on Request'}</span>
          </div>
        </div>

        <div className="event-card-actions">
          <Link to={`/events/${event.id}`} className="btn btn-outline btn-sm">
            View Details
          </Link>
          <button
            type="button"
            onClick={() => onBookNow(event)}
            className="btn btn-primary btn-sm"
          >
            Book Enquiry
          </button>
        </div>
      </div>
    </article>
  );
}
