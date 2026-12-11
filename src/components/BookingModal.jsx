/**
 * BookingModal.jsx
 * Interactive modal popup allowing visitors to submit booking enquiries for any event.
 * Performs client-side validation and delivers user feedback.
 */

import React, { useState } from 'react';
import { submitEnquiry } from '../services/api';

export default function BookingModal({ event, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    eventDate: '',
    guestCount: '',
    message: ''
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Handle standard input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Form submission handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    // Client-side quick validation
    if (!formData.name.trim() || !formData.phone.trim() || !formData.eventDate || !formData.message.trim()) {
      setErrorMessage('Please fill in all required fields (Name, Phone, Date, and Message).');
      return;
    }

    try {
      setLoading(true);

      const payload = {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        eventDate: formData.eventDate,
        guestCount: formData.guestCount,
        eventId: event ? event.id : null,
        eventTitle: event ? event.title : 'General Event Consultation',
        message: formData.message
      };

      await submitEnquiry(payload);
      setSubmitted(true);
      if (onSuccess) onSuccess();
    } catch (err) {
      setErrorMessage(err.message || 'Failed to submit enquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">Book an Event Consultation</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {event ? `Package: ${event.title}` : 'Let us know your event requirements'}
            </p>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🎉</div>
            <h3 style={{ fontSize: '1.4rem', color: 'var(--secondary)', marginBottom: '0.5rem' }}>
              Enquiry Submitted Successfully!
            </h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.6' }}>
              Thank you, <strong>{formData.name}</strong>. Our senior event specialist will review your request and contact you at <strong>{formData.phone}</strong> within 24 hours.
            </p>
            <button onClick={onClose} className="btn btn-primary">
              Done & Return
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {errorMessage && (
              <div className="alert alert-danger">
                <span>⚠️</span>
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. John Doe"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. +1 (555) 019-2834"
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Email Address (Optional)</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="e.g. john@example.com"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Desired Event Date *</label>
                <input
                  type="date"
                  name="eventDate"
                  value={formData.eventDate}
                  onChange={handleChange}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Estimated Guest Count</label>
              <input
                type="number"
                name="guestCount"
                min="1"
                value={formData.guestCount}
                onChange={handleChange}
                placeholder="e.g. 150"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Your Message or Requirements *</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Describe your vision, preferred timings, food preferences, or specific questions..."
                className="form-textarea"
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button type="button" onClick={onClose} className="btn btn-outline" disabled={loading}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Submitting...' : 'Send Booking Enquiry'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
