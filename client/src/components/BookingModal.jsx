import React from 'react';
import { X, CheckCircle, AlertTriangle } from 'lucide-react';

export const BookingModal = ({
  isOpen,
  onClose,
  show,
  selectedSeats,
  onConfirmBooking,
  isSubmitting,
  error
}) => {
  if (!isOpen || !show) return null;

  const totalAmount = selectedSeats.length * show.ticketPrice;
  const formattedDate = new Date(show.showTime).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20
          }}
        >
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Confirm Ticket Reservation</h2>
          <button
            type="button"
            onClick={onClose}
            style={{ color: 'var(--text-subtle)', display: 'flex', alignItems: 'center' }}
          >
            <X size={20} />
          </button>
        </div>

        {error && (
          <div
            style={{
              padding: '12px',
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: 'var(--radius-sm)',
              marginBottom: 16,
              color: '#fca5a5',
              fontSize: '0.875rem',
              display: 'flex',
              gap: 8,
              alignItems: 'center'
            }}
          >
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Event</span>
            <strong>{show.title}</strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Venue & City</span>
            <span>{show.venue}, {show.city.toUpperCase()}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Date & Time</span>
            <span>{formattedDate}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Selected Seats</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary-hover)' }}>
              {selectedSeats.join(', ')} ({selectedSeats.length})
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Price per Ticket</span>
            <span>${show.ticketPrice.toFixed(2)}</span>
          </div>

          <div
            style={{
              borderTop: '1px dashed var(--border-subtle)',
              paddingTop: 12,
              marginTop: 4,
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '1.15rem',
              fontWeight: 800
            }}
          >
            <span>Total Payable</span>
            <span style={{ color: 'var(--accent-emerald)' }}>${totalAmount.toFixed(2)}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onConfirmBooking}
            disabled={isSubmitting || selectedSeats.length === 0}
          >
            <CheckCircle size={16} />
            <span>{isSubmitting ? 'Processing...' : 'Pay & Confirm Booking'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
