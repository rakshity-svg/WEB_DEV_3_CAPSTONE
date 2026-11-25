import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { showsApi } from '../api/showsApi';
import { bookingsApi } from '../api/bookingsApi';
import { SeatGrid } from '../components/SeatGrid';
import { BookingModal } from '../components/BookingModal';
import { EventChat } from '../components/EventChat';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { Calendar, MapPin, Ticket, ArrowLeft, CheckCircle2 } from 'lucide-react';

export const ShowDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { socket } = useSocket();

  const [show, setShow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(null);

  const fetchShowDetails = useCallback(async () => {
    try {
      setLoading(true);
      const response = await showsApi.getShowById(id);
      if (response && response.data && response.data.show) {
        setShow(response.data.show);
      }
    } catch (err) {
      setError(err.message || 'Failed to load show details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchShowDetails();
  }, [fetchShowDetails]);

  useEffect(() => {
    if (!socket || !id) return;

    socket.emit('show:join', { showId: id });

    const handleSeatUpdate = (data) => {
      if (data.showId === id) {
        setShow((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            availableSeats: data.availableSeats,
            bookedSeatNumbers: data.bookedSeatNumbers
          };
        });

        setSelectedSeats((prev) =>
          prev.filter((seat) => !data.bookedSeatNumbers.includes(seat))
        );
      }
    };

    socket.on('seat:update', handleSeatUpdate);

    return () => {
      socket.emit('show:leave', { showId: id });
      socket.off('seat:update', handleSeatUpdate);
    };
  }, [socket, id]);

  const handleToggleSeat = (seatId) => {
    if (selectedSeats.includes(seatId)) {
      setSelectedSeats((prev) => prev.filter((s) => s !== seatId));
    } else {
      setSelectedSeats((prev) => [...prev, seatId]);
    }
  };

  const handleOpenBookingModal = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/shows/${id}` } } });
      return;
    }
    setBookingError('');
    setIsModalOpen(true);
  };

  const handleConfirmBooking = async () => {
    try {
      setIsSubmitting(true);
      setBookingError('');

      const response = await bookingsApi.createBooking({
        showId: id,
        seats: selectedSeats
      });

      if (response && response.data && response.data.booking) {
        setBookingSuccess(response.data.booking);
        setIsModalOpen(false);
        setSelectedSeats([]);
      }
    } catch (err) {
      setBookingError(err.message || 'Reservation failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
        Loading event details...
      </div>
    );
  }

  if (error || !show) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <h2 style={{ marginBottom: 12 }}>Show Not Found</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>{error}</p>
        <Link to="/" className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Back to All Shows</span>
        </Link>
      </div>
    );
  }

  const formattedDate = new Date(show.showTime).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Link
        to="/"
        className="btn btn-secondary"
        style={{ alignSelf: 'flex-start', padding: '6px 12px', fontSize: '0.85rem' }}
      >
        <ArrowLeft size={16} />
        <span>Browse Shows</span>
      </Link>

      {bookingSuccess && (
        <div
          style={{
            background: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            borderRadius: 'var(--radius-md)',
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <CheckCircle2 size={32} color="var(--accent-emerald)" />
            <div>
              <h3 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: 2 }}>
                Booking Confirmed!
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Reference:{' '}
                <strong style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>
                  {bookingSuccess.bookingReference}
                </strong>
                . A confirmation email has been dispatched.
              </p>
            </div>
          </div>
          <Link to="/my-bookings" className="btn btn-primary">
            View My Bookings
          </Link>
        </div>
      )}

      <div className="detail-banner">
        <img
          src={
            show.posterUrl ||
            'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80'
          }
          alt={show.title}
          className="detail-banner-img"
        />
        <div className="detail-banner-overlay">
          <span className="card-category-badge" style={{ marginBottom: 4 }}>
            {show.category}
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 8, color: '#fff' }}>
            {show.title}
          </h1>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Calendar size={16} color="var(--primary-hover)" />
              <span>{formattedDate}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <MapPin size={16} color="var(--accent-cyan)" />
              <span>
                {show.venue}, {show.city.toUpperCase()}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Ticket size={16} color="var(--accent-emerald)" />
              <span>
                ${show.ticketPrice.toFixed(2)} per ticket
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="show-detail-container">
        <div className="detail-main">
          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              padding: '20px 24px'
            }}
          >
            <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>About the Event</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, fontSize: '0.925rem' }}>
              {show.description}
            </p>
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Select Your Seats</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-subtle)' }}>
                  Seats update live in real-time across all connected clients.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="seat-status-pill available">
                  {show.availableSeats} of {show.totalSeats} Available
                </span>
              </div>
            </div>

            <SeatGrid
              totalSeats={show.totalSeats}
              bookedSeatNumbers={show.bookedSeatNumbers || []}
              selectedSeats={selectedSeats}
              onToggleSeat={handleToggleSeat}
            />
          </div>

          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flexWrap: 'wrap'
            }}
          >
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Selected ({selectedSeats.length} seats):{' '}
                <strong style={{ color: '#fff', fontFamily: 'var(--font-mono)' }}>
                  {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}
                </strong>
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: 2 }}>
                Total: ${(selectedSeats.length * show.ticketPrice).toFixed(2)}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={selectedSeats.length === 0}
              onClick={handleOpenBookingModal}
              style={{ padding: '10px 24px' }}
            >
              <Ticket size={18} />
              <span>Book Selected Seats</span>
            </button>
          </div>
        </div>

        <div>
          <EventChat showId={show._id} showTitle={show.title} />
        </div>
      </div>

      <BookingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        show={show}
        selectedSeats={selectedSeats}
        onConfirmBooking={handleConfirmBooking}
        isSubmitting={isSubmitting}
        error={bookingError}
      />
    </div>
  );
};
