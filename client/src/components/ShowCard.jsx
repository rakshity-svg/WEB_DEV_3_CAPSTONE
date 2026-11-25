import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket } from 'lucide-react';

export const ShowCard = ({ show }) => {
  const formattedDate = new Date(show.showTime).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const getSeatStatus = () => {
    if (show.availableSeats === 0) {
      return <span className="seat-status-pill soldout">Sold Out</span>;
    }
    if (show.availableSeats < 10) {
      return (
        <span className="seat-status-pill low">
          Fast Filling ({show.availableSeats} left)
        </span>
      );
    }
    return (
      <span className="seat-status-pill available">
        {show.availableSeats} Seats Available
      </span>
    );
  };

  const defaultPoster =
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80';

  return (
    <div className="show-card">
      <img
        src={show.posterUrl || defaultPoster}
        alt={show.title}
        className="card-poster"
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = defaultPoster;
        }}
      />
      <div className="card-body">
        <span className="card-category-badge">{show.category}</span>
        <h3 className="card-title">{show.title}</h3>

        <div className="card-meta">
          <div className="meta-row">
            <Calendar size={14} color="var(--primary-hover)" />
            <span>{formattedDate}</span>
          </div>
          <div className="meta-row">
            <MapPin size={14} color="var(--accent-cyan)" />
            <span>
              {show.venue}, {show.city.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="card-footer">
          <div>
            <div className="price-tag">
              ${show.ticketPrice.toFixed(2)}
              <span className="price-sub"> / ticket</span>
            </div>
            {getSeatStatus()}
          </div>

          <Link
            to={`/shows/${show._id}`}
            className="btn btn-primary"
            style={{ padding: '8px 14px', fontSize: '0.85rem' }}
          >
            <Ticket size={15} />
            <span>Select Seats</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
