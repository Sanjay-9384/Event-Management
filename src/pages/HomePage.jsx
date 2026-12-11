/**
 * HomePage.jsx
 * Public homepage displaying birthday parties, weddings, corporate functions, and other events.
 * Provides visitors with category filtering, instant search, event overview cards,
 * and one-click booking consultation modals without requiring login.
 */

import React, { useState, useEffect } from 'react';
import { fetchEvents } from '../services/api';
import EventCard from '../components/EventCard';
import BookingModal from '../components/BookingModal';

const CATEGORIES = [
  { label: 'All Events', value: 'all' },
  { label: '💍 Weddings', value: 'Wedding' },
  { label: '🎂 Birthdays', value: 'Birthday' },
  { label: '🏢 Corporate', value: 'Corporate' },
  { label: '🥂 Social Functions', value: 'Social Function' }
];

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters state
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Booking Modal state
  const [selectedEventForBooking, setSelectedEventForBooking] = useState(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Fetch events whenever category or search query changes
  useEffect(() => {
    let isMounted = true;

    async function loadEvents() {
      try {
        setLoading(true);
        setError(null);
        const response = await fetchEvents({
          category: selectedCategory,
          search: searchQuery
        });
        if (isMounted) {
          setEvents(response.data || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to fetch events. Ensure the backend server is running.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    // Debounce search query slightly for smooth typing experience
    const timer = setTimeout(() => {
      loadEvents();
    }, 250);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [selectedCategory, searchQuery]);

  const handleOpenBooking = (event = null) => {
    setSelectedEventForBooking(event);
    setIsBookingModalOpen(true);
  };

  const handleCloseBooking = () => {
    setIsBookingModalOpen(false);
    setSelectedEventForBooking(null);
  };

  return (
    <div className="home-page">
      {/* Hero Banner Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-pill">
            <span>✨</span> Premium Event Management & Production
          </div>

          <h1 className="hero-title">
            Making Every Celebration <br />
            <span className="gradient-text">Unforgettable & Effortless</span>
          </h1>

          <p className="hero-subtitle">
            From majestic wedding ceremonies and thrilling birthday celebrations to high-impact corporate summits, 
            our award-winning team turns your milestones into lasting memories.
          </p>

          {/* Search Input Bar */}
          <div className="search-filter-wrapper">
            <div className="search-input-group">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search wedding, birthday, gala, venue, or theme..."
                className="search-input"
              />
            </div>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="btn btn-outline btn-sm"
                title="Clear search"
              >
                Clear
              </button>
            )}
            <button
              onClick={() => handleOpenBooking(null)}
              className="btn btn-primary"
            >
              Custom Enquiry
            </button>
          </div>

          {/* Category Tabs */}
          <div className="categories-filter-bar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`category-chip ${selectedCategory === cat.value ? 'active' : ''}`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Events Showcase Section */}
      <section id="events-section" className="events-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">
                {selectedCategory === 'all'
                  ? 'Featured Event Packages'
                  : `${selectedCategory} Packages`}
              </h2>
              <p className="section-subtitle">
                Explore handcrafted event setups with clear inclusions, guest capacities, and transparent pricing.
              </p>
            </div>
            <div>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Showing <strong>{events.length}</strong> available package{events.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          {/* Loading Indicator */}
          {loading && (
            <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-secondary)' }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
              <p>Loading curated event experiences...</p>
            </div>
          )}

          {/* Error Message */}
          {error && !loading && (
            <div className="alert alert-danger" style={{ maxWidth: '600px', margin: '2rem auto' }}>
              <span>⚠️</span>
              <div>
                <strong>Could not load events:</strong> {error}
                <div style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>
                  Please ensure backend server is running on <code>http://localhost:5000</code>.
                </div>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && events.length === 0 && (
            <div style={{ textAlign: 'center', padding: '4rem 1rem', background: '#fff', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🎈</div>
              <h3 style={{ fontSize: '1.25rem', color: 'var(--secondary)', marginBottom: '0.5rem' }}>
                No events found matching your criteria
              </h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                Try adjusting your search terms or select "All Events" to view all available celebrations.
              </p>
              <button
                onClick={() => { setSelectedCategory('all'); setSearchQuery(''); }}
                className="btn btn-outline"
              >
                Reset All Filters
              </button>
            </div>
          )}

          {/* Event Cards Grid */}
          {!loading && !error && events.length > 0 && (
            <div className="events-grid">
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onBookNow={handleOpenBooking}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" style={{ background: '#ffffff', padding: '4rem 0', borderTop: '1px solid var(--border-color)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 3rem' }}>
            <h2 className="section-title" style={{ marginBottom: '0.5rem' }}>How We Plan Your Perfect Event</h2>
            <p className="section-subtitle">A seamless, stress-free process designed to bring your dream event to life.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem' }}>
            <div style={{ background: 'var(--bg-main)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🔎</div>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--secondary)', marginBottom: '0.5rem' }}>1. Choose Your Package</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Browse our curated birthday, wedding, and corporate function packages or request a fully custom theme.
              </p>
            </div>

            <div style={{ background: 'var(--bg-main)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📝</div>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--secondary)', marginBottom: '0.5rem' }}>2. Submit Quick Enquiry</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Fill in your expected date, guest count, and specific requirements in less than a minute.
              </p>
            </div>

            <div style={{ background: 'var(--bg-main)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🥂</div>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--secondary)', marginBottom: '0.5rem' }}>3. Celebrate With Joy</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Our coordinators manage caterers, decor, sound, and scheduling so you can celebrate worry-free.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Booking Enquiry Modal */}
      {isBookingModalOpen && (
        <BookingModal
          event={selectedEventForBooking}
          onClose={handleCloseBooking}
        />
      )}
    </div>
  );
}
