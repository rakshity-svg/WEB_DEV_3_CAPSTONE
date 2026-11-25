import React, { useState, useEffect, useCallback } from 'react';
import { showsApi } from '../api/showsApi';
import { ShowCard } from '../components/ShowCard';
import { ShowFilters } from '../components/ShowFilters';
import { useSocket } from '../context/SocketContext';
import { Sparkles, Calendar } from 'lucide-react';

export const HomePage = () => {
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const { socket } = useSocket();

  const fetchShows = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (selectedCategory) params.category = selectedCategory;
      if (selectedCity) params.city = selectedCity;

      const response = await showsApi.getShows(params);
      if (response && response.data && response.data.shows) {
        setShows(response.data.shows);
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory, selectedCity]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchShows();
    }, 250);

    return () => clearTimeout(timer);
  }, [fetchShows]);

  useEffect(() => {
    if (!socket) return;

    const handleShowUpdated = () => {
      fetchShows();
    };

    socket.on('show:updated', handleShowUpdated);

    return () => {
      socket.off('show:updated', handleShowUpdated);
    };
  }, [socket, fetchShows]);

  return (
    <div>
      <section className="hero-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary-hover)', fontWeight: 700, fontSize: '0.875rem' }}>
          <Sparkles size={16} />
          <span>INSTANT SEAT RESERVATION & LIVE UPDATES</span>
        </div>
        <h1 className="hero-title">
          Book Tickets for <span>Movies</span>, Concerts, Comedy & Sports
        </h1>
        <p className="hero-subtitle">
          Experience interactive real-time seat selection, instant email confirmations, live event chat, and seamless bookings.
        </p>
      </section>

      <ShowFilters
        search={search}
        setSearch={setSearch}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        selectedCity={selectedCity}
        setSelectedCity={setSelectedCity}
      />

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          Loading shows...
        </div>
      ) : shows.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '64px 20px',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)'
          }}
        >
          <Calendar size={40} color="var(--text-subtle)" style={{ marginBottom: 12 }} />
          <h3 style={{ fontSize: '1.2rem', marginBottom: 6 }}>No shows found</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Try adjusting your search criteria, city, or category filter.
          </p>
        </div>
      ) : (
        <div className="shows-grid">
          {shows.map((show) => (
            <ShowCard key={show._id} show={show} />
          ))}
        </div>
      )}
    </div>
  );
};
