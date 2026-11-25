import React, { useState, useEffect } from 'react';
import { showsApi } from '../api/showsApi';
import { bookingsApi } from '../api/bookingsApi';
import {
  Plus,
  Trash2,
  Edit2,
  Calendar,
  MapPin,
  CheckCircle,
  AlertCircle,
  X
} from 'lucide-react';

export const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('shows');
  const [shows, setShows] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShowId, setEditingShowId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'movie',
    venue: '',
    city: '',
    showTime: '',
    totalSeats: 40,
    ticketPrice: 15.0,
    posterUrl: ''
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [showsRes, bookingsRes] = await Promise.all([
        showsApi.getShows(),
        bookingsApi.getAllBookings()
      ]);

      if (showsRes && showsRes.data && showsRes.data.shows) {
        setShows(showsRes.data.shows);
      }
      if (bookingsRes && bookingsRes.data && bookingsRes.data.bookings) {
        setBookings(bookingsRes.data.bookings);
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to load dashboard data.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingShowId(null);
    setFormData({
      title: '',
      description: '',
      category: 'movie',
      venue: '',
      city: '',
      showTime: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
      totalSeats: 40,
      ticketPrice: 15.0,
      posterUrl: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (show) => {
    setEditingShowId(show._id);
    setFormData({
      title: show.title,
      description: show.description,
      category: show.category,
      venue: show.venue,
      city: show.city,
      showTime: new Date(show.showTime).toISOString().slice(0, 16),
      totalSeats: show.totalSeats,
      ticketPrice: show.ticketPrice,
      posterUrl: show.posterUrl || ''
    });
    setIsModalOpen(true);
  };

  const handleDeleteShow = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete show "${title}"?`)) {
      return;
    }

    try {
      await showsApi.deleteShow(id);
      setStatusMessage({ type: 'success', text: `Show "${title}" deleted successfully.` });
      loadData();
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to delete show.' });
    }
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    try {
      if (editingShowId) {
        await showsApi.updateShow(editingShowId, formData);
        setStatusMessage({ type: 'success', text: 'Show updated successfully.' });
      } else {
        await showsApi.createShow(formData);
        setStatusMessage({ type: 'success', text: 'Show created successfully.' });
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save show.' });
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 4 }}>
            Admin Management Portal
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Role-Based Access Control: Manage shows, ticket quotas, and monitor real-time reservations.
          </p>
        </div>

        {activeTab === 'shows' && (
          <button type="button" className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={16} />
            <span>Create New Show</span>
          </button>
        )}
      </div>

      {statusMessage.text && (
        <div
          style={{
            padding: '12px 16px',
            background:
              statusMessage.type === 'error'
                ? 'rgba(239, 68, 68, 0.15)'
                : 'rgba(16, 185, 129, 0.15)',
            border: `1px solid ${
              statusMessage.type === 'error'
                ? 'rgba(239, 68, 68, 0.3)'
                : 'rgba(16, 185, 129, 0.3)'
            }`,
            borderRadius: 'var(--radius-sm)',
            marginBottom: 20,
            color: statusMessage.type === 'error' ? '#fca5a5' : '#6ee7b7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {statusMessage.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
            <span>{statusMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage({ type: '', text: '' })}
            style={{ color: 'inherit' }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, borderBottom: '1px solid var(--border-subtle)', marginBottom: 24 }}>
        <button
          type="button"
          onClick={() => setActiveTab('shows')}
          style={{
            padding: '10px 16px',
            fontSize: '0.95rem',
            fontWeight: 600,
            color: activeTab === 'shows' ? '#fff' : 'var(--text-muted)',
            borderBottom: activeTab === 'shows' ? '2px solid var(--primary)' : '2px solid transparent'
          }}
        >
          Shows & Events ({shows.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('bookings')}
          style={{
            padding: '10px 16px',
            fontSize: '0.95rem',
            fontWeight: 600,
            color: activeTab === 'bookings' ? '#fff' : 'var(--text-muted)',
            borderBottom: activeTab === 'bookings' ? '2px solid var(--primary)' : '2px solid transparent'
          }}
        >
          All System Bookings ({bookings.length})
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          Loading admin records...
        </div>
      ) : activeTab === 'shows' ? (
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Venue & City</th>
                <th>Date & Time</th>
                <th>Seats (Avail/Total)</th>
                <th>Price</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shows.map((show) => (
                <tr key={show._id}>
                  <td style={{ fontWeight: 600 }}>{show.title}</td>
                  <td>
                    <span className="card-category-badge">{show.category}</span>
                  </td>
                  <td>
                    {show.venue}, {show.city.toUpperCase()}
                  </td>
                  <td>
                    {new Date(show.showTime).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  <td>
                    {show.availableSeats} / {show.totalSeats}
                  </td>
                  <td style={{ fontWeight: 700 }}>${show.ticketPrice.toFixed(2)}</td>
                  <td>
                    <span className="seat-status-pill available">{show.status}</span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '4px 8px' }}
                        onClick={() => handleOpenEditModal(show)}
                        title="Edit Show"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: '4px 8px' }}
                        onClick={() => handleDeleteShow(show._id, show.title)}
                        title="Delete Show"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer</th>
                <th>Show Title</th>
                <th>Seats</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Booked At</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking._id}>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                    {booking.bookingReference}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{booking.user?.name || 'User'}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
                      {booking.user?.email || 'N/A'}
                    </div>
                  </td>
                  <td>{booking.show?.title || 'Unknown Event'}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>
                    {booking.seats?.join(', ')} ({booking.seats?.length})
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--accent-emerald)' }}>
                    ${booking.totalAmount?.toFixed(2)}
                  </td>
                  <td>
                    <span
                      className={`seat-status-pill ${
                        booking.status === 'confirmed' ? 'available' : 'soldout'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
                    {new Date(booking.createdAt).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div
            className="modal-content"
            style={{ maxWidth: '600px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                {editingShowId ? 'Edit Event / Show' : 'Create New Event / Show'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                style={{ color: 'var(--text-subtle)' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm}>
              <div className="form-group">
                <label className="form-label">Event Title</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Coldplay World Tour 2026"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  required
                  rows={3}
                  className="form-input"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Event synopsis or details..."
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-input"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="movie">Movie</option>
                    <option value="concert">Concert</option>
                    <option value="comedy">Comedy</option>
                    <option value="sports">Sports</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="e.g. Mumbai, Bengaluru"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Venue</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  placeholder="e.g. DY Patil Stadium"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Show Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    className="form-input"
                    value={formData.showTime}
                    onChange={(e) => setFormData({ ...formData, showTime: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Total Seats</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={200}
                    className="form-input"
                    value={formData.totalSeats}
                    onChange={(e) =>
                      setFormData({ ...formData, totalSeats: Number(e.target.value) })
                    }
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Ticket Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    min={0}
                    className="form-input"
                    value={formData.ticketPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, ticketPrice: Number(e.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Poster Image URL (Optional)</label>
                <input
                  type="url"
                  className="form-input"
                  value={formData.posterUrl}
                  onChange={(e) => setFormData({ ...formData, posterUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingShowId ? 'Save Changes' : 'Create Show'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
