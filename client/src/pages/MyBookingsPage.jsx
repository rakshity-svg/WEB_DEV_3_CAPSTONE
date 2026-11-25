import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingsApi } from '../api/bookingsApi';
import { Calendar, MapPin, Ticket, AlertCircle, CheckCircle, Ban } from 'lucide-react';

export const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await bookingsApi.getMyBookings();
      if (res && res.data && res.data.bookings) {
        setBookings(res.data.bookings);
      }
    } catch (err) {
      setActionError(err.message || 'Failed to fetch bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking? Released seats will be made available immediately.')) {
      return;
    }

    try {
      setCancellingId(bookingId);
      setActionError('');
      setActionSuccess('');

      const res = await bookingsApi.cancelBooking(bookingId);
      if (res && res.data) {
        setActionSuccess('Booking cancelled successfully and seats released.');
        fetchBookings();
      }
    } catch (err) {
      setActionError(err.message || 'Failed to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 6 }}>My Bookings</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          View, manage, and verify all your reserved event tickets.
        </p>
      </div>

      {actionError && (
        <div
          style={{
            padding: '12px 16px',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 'var(--radius-sm)',
            marginBottom: 20,
            color: '#fca5a5',
            display: 'flex',
            alignItems: 'center',
            gap: 10
          }}
        >
          <AlertCircle size={18} />
          <span>{actionError}</span>
        </div>
      )}

      {actionSuccess && (
        <div
          style={{
            padding: '12px 16px',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: 'var(--radius-sm)',
            marginBottom: 20,
            color: '#6ee7b7',
            display: 'flex',
            alignItems: 'center',
            gap: 10
          }}
        >
          <CheckCircle size={18} />
          <span>{actionSuccess}</span>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          Loading your bookings...
        </div>
      ) : bookings.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '64px 20px',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)'
          }}
        >
          <Ticket size={40} color="var(--text-subtle)" style={{ marginBottom: 12 }} />
          <h3 style={{ fontSize: '1.2rem', marginBottom: 6 }}>No bookings yet</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 20 }}>
            You haven't reserved tickets for any events yet.
          </p>
          <Link to="/" className="btn btn-primary">
            Explore Upcoming Shows
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {bookings.map((booking) => {
            const show = booking.show || {};
            const isCancelled = booking.status === 'cancelled';
            const showDate = show.showTime
              ? new Date(show.showTime).toLocaleString('en-US', {
                  dateStyle: 'medium',
                  timeStyle: 'short'
                })
              : 'N/A';

            return (
              <div
                key={booking._id}
                style={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '20px 24px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 16
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: '240px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.85rem',
                        padding: '2px 8px',
                        background: 'var(--bg-tertiary)',
                        borderRadius: 4,
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--accent-cyan)'
                      }}
                    >
                      {booking.bookingReference}
                    </span>

                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)',
                        background: isCancelled
                          ? 'rgba(239, 68, 68, 0.15)'
                          : 'rgba(16, 185, 129, 0.15)',
                        color: isCancelled ? '#f87171' : '#34d399'
                      }}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff' }}>
                    {show.title || 'Event Information'}
                  </h3>

                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={14} color="var(--primary-hover)" />
                      <span>{showDate}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={14} color="var(--accent-cyan)" />
                      <span>{show.venue}, {show.city}</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
                      Reserved Seats
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#fff', fontSize: '1rem' }}>
                      {booking.seats.join(', ')} ({booking.seats.length})
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
                      Total Paid
                    </div>
                    <div style={{ fontWeight: 800, color: 'var(--accent-emerald)', fontSize: '1.15rem' }}>
                      ${booking.totalAmount.toFixed(2)}
                    </div>
                  </div>

                  {!isCancelled && (
                    <button
                      type="button"
                      className="btn btn-danger"
                      style={{ padding: '8px 14px', fontSize: '0.85rem' }}
                      disabled={cancellingId === booking._id}
                      onClick={() => handleCancelBooking(booking._id)}
                    >
                      <Ban size={15} />
                      <span>{cancellingId === booking._id ? 'Cancelling...' : 'Cancel Booking'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
