/**
 * AdminDashboardPage.jsx
 * Comprehensive Administrative Control Center.
 * Features:
 *  1. Event Management: Add new events, edit existing events, delete events.
 *  2. Customer Enquiry Management: Inspect customer submissions, filter by status, update enquiry statuses, and delete enquiries.
 *  3. Only accessible by authenticated administrators with valid JWT tokens.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  fetchEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  fetchEnquiries,
  updateEnquiryStatus,
  deleteEnquiry,
  removeStoredToken
} from '../services/api';

export default function AdminDashboardPage() {
  const navigate = useNavigate();

  // Active tab: 'events' or 'enquiries'
  const [activeTab, setActiveTab] = useState('events');

  // Events State
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(false);

  // Enquiries State
  const [enquiries, setEnquiries] = useState([]);
  const [enquiryFilter, setEnquiryFilter] = useState('all');
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);

  // Notifications / Alerts
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Event Modal (Add / Edit) State
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null); // null means adding new event
  const [eventFormData, setEventFormData] = useState({
    title: '',
    category: 'Wedding',
    price: '',
    capacity: '',
    location: '',
    imageUrl: '',
    shortDescription: '',
    description: '',
    featuresText: ''
  });
  const [submittingEvent, setSubmittingEvent] = useState(false);

  // Load events
  const loadEvents = async () => {
    try {
      setLoadingEvents(true);
      const res = await fetchEvents();
      setEvents(res.data || []);
    } catch (err) {
      showFeedback('danger', err.message || 'Failed to load events.');
    } finally {
      setLoadingEvents(false);
    }
  };

  // Load enquiries
  const loadEnquiries = async (status = enquiryFilter) => {
    try {
      setLoadingEnquiries(true);
      const res = await fetchEnquiries(status);
      setEnquiries(res.data || []);
    } catch (err) {
      showFeedback('danger', err.message || 'Failed to load enquiries.');
    } finally {
      setLoadingEnquiries(false);
    }
  };

  // Initial data loading
  useEffect(() => {
    loadEvents();
    loadEnquiries();
  }, []);

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback({ type: '', message: '' });
    }, 4000);
  };

  // ==================== EVENT HANDLERS ====================

  const handleOpenAddEvent = () => {
    setEditingEvent(null);
    setEventFormData({
      title: '',
      category: 'Wedding',
      price: '',
      capacity: '50 - 150 Guests',
      location: 'Grand Ballroom, Downtown',
      imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
      shortDescription: '',
      description: '',
      featuresText: 'Theme Decor, Sound System, Catering Included'
    });
    setIsEventModalOpen(true);
  };

  const handleOpenEditEvent = (evt) => {
    setEditingEvent(evt);
    setEventFormData({
      title: evt.title || '',
      category: evt.category || 'Wedding',
      price: evt.price || '',
      capacity: evt.capacity || '',
      location: evt.location || '',
      imageUrl: evt.imageUrl || '',
      shortDescription: evt.shortDescription || '',
      description: evt.description || '',
      featuresText: Array.isArray(evt.features) ? evt.features.join(', ') : ''
    });
    setIsEventModalOpen(true);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    if (!eventFormData.title.trim() || !eventFormData.description.trim()) {
      showFeedback('danger', 'Please enter a title and description.');
      return;
    }

    try {
      setSubmittingEvent(true);
      const payload = {
        title: eventFormData.title,
        category: eventFormData.category,
        price: eventFormData.price ? Number(eventFormData.price) : 0,
        capacity: eventFormData.capacity,
        location: eventFormData.location,
        imageUrl: eventFormData.imageUrl,
        shortDescription: eventFormData.shortDescription,
        description: eventFormData.description,
        features: eventFormData.featuresText
          .split(',')
          .map(f => f.trim())
          .filter(Boolean)
      };

      if (editingEvent) {
        await updateEvent(editingEvent.id, payload);
        showFeedback('success', 'Event updated successfully.');
      } else {
        await createEvent(payload);
        showFeedback('success', 'New event created successfully.');
      }

      setIsEventModalOpen(false);
      loadEvents();
    } catch (err) {
      showFeedback('danger', err.message || 'Operation failed.');
    } finally {
      setSubmittingEvent(false);
    }
  };

  const handleDeleteEvent = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"? This cannot be undone.`)) {
      return;
    }

    try {
      await deleteEvent(id);
      showFeedback('success', `Event "${title}" has been deleted.`);
      loadEvents();
    } catch (err) {
      showFeedback('danger', err.message || 'Failed to delete event.');
    }
  };

  // ==================== ENQUIRY HANDLERS ====================

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateEnquiryStatus(id, newStatus);
      showFeedback('success', `Enquiry marked as ${newStatus}.`);
      loadEnquiries(enquiryFilter);
    } catch (err) {
      showFeedback('danger', err.message || 'Failed to update status.');
    }
  };

  const handleDeleteEnquiry = async (id, customerName) => {
    if (!window.confirm(`Delete enquiry from ${customerName}?`)) {
      return;
    }

    try {
      await deleteEnquiry(id);
      showFeedback('success', 'Enquiry deleted.');
      loadEnquiries(enquiryFilter);
    } catch (err) {
      showFeedback('danger', err.message || 'Failed to delete enquiry.');
    }
  };

  const handleLogout = () => {
    removeStoredToken();
    navigate('/admin/login');
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'New': return 'badge-new';
      case 'Contacted': return 'badge-contacted';
      case 'Confirmed': return 'badge-confirmed';
      case 'Closed': return 'badge-closed';
      default: return 'badge-new';
    }
  };

  return (
    <div className="dashboard-wrapper">
      <div className="container">
        {/* Header Bar */}
        <div className="dashboard-header">
          <div>
            <span className="badge badge-new" style={{ marginBottom: '0.4rem' }}>
              ADMIN CONTROL PANEL
            </span>
            <h1 style={{ fontSize: '2rem', color: 'var(--secondary)' }}>
              Event Operations & Bookings
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <button onClick={handleOpenAddEvent} className="btn btn-primary btn-sm">
              ➕ Add New Event Package
            </button>
            <button onClick={handleLogout} className="btn btn-outline btn-sm">
              Log Out
            </button>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback.message && (
          <div className={`alert alert-${feedback.type}`}>
            <span>{feedback.type === 'success' ? '✓' : '⚠️'}</span>
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Tabs Bar */}
        <div className="dashboard-tabs">
          <button
            onClick={() => setActiveTab('events')}
            className={`dashboard-tab ${activeTab === 'events' ? 'active' : ''}`}
          >
            🎪 Manage Events ({events.length})
          </button>
          <button
            onClick={() => setActiveTab('enquiries')}
            className={`dashboard-tab ${activeTab === 'enquiries' ? 'active' : ''}`}
          >
            📬 Customer Enquiries ({enquiries.length})
          </button>
        </div>

        {/* ================= TAB 1: MANAGE EVENTS ================= */}
        {activeTab === 'events' && (
          <div className="table-card">
            {loadingEvents ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}>Loading events...</div>
            ) : events.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}>
                <p>No events found. Click "Add New Event Package" to create your first event.</p>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Cover</th>
                    <th>Title & Category</th>
                    <th>Price</th>
                    <th>Capacity</th>
                    <th>Location</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((evt) => (
                    <tr key={evt.id}>
                      <td style={{ width: '80px' }}>
                        <img
                          src={evt.imageUrl}
                          alt={evt.title}
                          style={{ width: '60px', height: '45px', objectFit: 'cover', borderRadius: '6px' }}
                        />
                      </td>
                      <td>
                        <strong>{evt.title}</strong>
                        <div>
                          <span className="badge badge-new" style={{ fontSize: '0.7rem' }}>
                            {evt.category}
                          </span>
                        </div>
                      </td>
                      <td>
                        <strong>{evt.price ? `$${Number(evt.price).toLocaleString()}` : 'Quote'}</strong>
                      </td>
                      <td>{evt.capacity || 'Flexible'}</td>
                      <td style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {evt.location || 'On Request'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => handleOpenEditEvent(evt)}
                            className="btn btn-secondary btn-sm"
                            title="Edit Event"
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => handleDeleteEvent(evt.id, evt.title)}
                            className="btn btn-outline btn-sm"
                            style={{ color: 'var(--danger)', borderColor: '#fecaca' }}
                            title="Delete Event"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ================= TAB 2: CUSTOMER ENQUIRIES ================= */}
        {activeTab === 'enquiries' && (
          <div>
            {/* Filter by status */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Filter By Status:
              </span>
              {['all', 'New', 'Contacted', 'Confirmed', 'Closed'].map((status) => (
                <button
                  key={status}
                  onClick={() => {
                    setEnquiryFilter(status);
                    loadEnquiries(status);
                  }}
                  className={`btn btn-sm ${enquiryFilter === status ? 'btn-primary' : 'btn-outline'}`}
                >
                  {status === 'all' ? 'All' : status}
                </button>
              ))}
            </div>

            <div className="table-card">
              {loadingEnquiries ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>Loading customer enquiries...</div>
              ) : enquiries.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                  <p>No enquiries found for this filter.</p>
                </div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Customer</th>
                      <th>Target Event & Date</th>
                      <th>Guests</th>
                      <th>Message / Notes</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enquiries.map((enq) => (
                      <tr key={enq.id}>
                        <td>
                          <span className={`badge ${getStatusBadgeClass(enq.status)}`}>
                            {enq.status}
                          </span>
                        </td>
                        <td>
                          <strong>{enq.name}</strong>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            📞 {enq.phone}
                          </div>
                          {enq.email && (
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                              ✉️ {enq.email}
                            </div>
                          )}
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{enq.eventTitle}</div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--primary)' }}>
                            📅 Date: {enq.eventDate}
                          </div>
                        </td>
                        <td>{enq.guestCount ? `${enq.guestCount} guests` : 'N/A'}</td>
                        <td style={{ maxWidth: '280px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          <p style={{ margin: 0, fontStyle: 'italic' }}>"{enq.message}"</p>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                            Received: {new Date(enq.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'flex-end' }}>
                            <select
                              value={enq.status}
                              onChange={(e) => handleStatusChange(enq.id, e.target.value)}
                              className="form-select"
                              style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', width: 'auto' }}
                            >
                              <option value="New">Mark as New</option>
                              <option value="Contacted">Mark Contacted</option>
                              <option value="Confirmed">Mark Confirmed</option>
                              <option value="Closed">Mark Closed</option>
                            </select>

                            <button
                              onClick={() => handleDeleteEnquiry(enq.id, enq.name)}
                              className="btn btn-outline btn-sm"
                              style={{ color: 'var(--danger)', borderColor: '#fecaca', padding: '0.2rem 0.6rem', fontSize: '0.78rem' }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ================= MODAL: ADD / EDIT EVENT ================= */}
        {isEventModalOpen && (
          <div className="modal-backdrop" onClick={() => setIsEventModalOpen(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
              <div className="modal-header">
                <h3 className="modal-title">
                  {editingEvent ? '✏️ Edit Event Package' : '➕ Add New Event Package'}
                </h3>
                <button
                  className="modal-close-btn"
                  onClick={() => setIsEventModalOpen(false)}
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveEvent}>
                <div className="form-group">
                  <label className="form-label">Event Package Title *</label>
                  <input
                    type="text"
                    value={eventFormData.title}
                    onChange={(e) => setEventFormData({ ...eventFormData, title: e.target.value })}
                    placeholder="e.g. Dream Fairytale Wedding"
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select
                      value={eventFormData.category}
                      onChange={(e) => setEventFormData({ ...eventFormData, category: e.target.value })}
                      className="form-select"
                    >
                      <option value="Wedding">Wedding</option>
                      <option value="Birthday">Birthday</option>
                      <option value="Corporate">Corporate</option>
                      <option value="Social Function">Social Function</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Price (USD)</label>
                    <input
                      type="number"
                      value={eventFormData.price}
                      onChange={(e) => setEventFormData({ ...eventFormData, price: e.target.value })}
                      placeholder="e.g. 3500"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Guest Capacity</label>
                    <input
                      type="text"
                      value={eventFormData.capacity}
                      onChange={(e) => setEventFormData({ ...eventFormData, capacity: e.target.value })}
                      placeholder="e.g. 100 - 300 Guests"
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Venue / Location</label>
                    <input
                      type="text"
                      value={eventFormData.location}
                      onChange={(e) => setEventFormData({ ...eventFormData, location: e.target.value })}
                      placeholder="e.g. Rosewood Hall"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Image URL</label>
                  <input
                    type="url"
                    value={eventFormData.imageUrl}
                    onChange={(e) => setEventFormData({ ...eventFormData, imageUrl: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Short Summary (for card preview)</label>
                  <input
                    type="text"
                    value={eventFormData.shortDescription}
                    onChange={(e) => setEventFormData({ ...eventFormData, shortDescription: e.target.value })}
                    placeholder="One-line summary for event listing card"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Full Description *</label>
                  <textarea
                    value={eventFormData.description}
                    onChange={(e) => setEventFormData({ ...eventFormData, description: e.target.value })}
                    placeholder="Provide full package details, atmosphere, and inclusions..."
                    className="form-textarea"
                    rows="4"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Package Features / Highlights (comma separated)</label>
                  <input
                    type="text"
                    value={eventFormData.featuresText}
                    onChange={(e) => setEventFormData({ ...eventFormData, featuresText: e.target.value })}
                    placeholder="Catering, DJ, Floral Stage, Photography, Cake"
                    className="form-input"
                  />
                  <small style={{ color: 'var(--text-muted)' }}>Separate items with a comma.</small>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setIsEventModalOpen(false)}
                    className="btn btn-outline"
                    disabled={submittingEvent}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submittingEvent}
                  >
                    {submittingEvent ? 'Saving...' : (editingEvent ? 'Save Changes' : 'Create Event')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
