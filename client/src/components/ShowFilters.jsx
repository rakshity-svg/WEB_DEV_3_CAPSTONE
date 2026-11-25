import React from 'react';
import { Search, MapPin } from 'lucide-react';

const CATEGORIES = [
  { label: 'All Events', value: '' },
  { label: 'Movies', value: 'movie' },
  { label: 'Concerts', value: 'concert' },
  { label: 'Comedy', value: 'comedy' },
  { label: 'Sports', value: 'sports' }
];

export const ShowFilters = ({
  search,
  setSearch,
  selectedCategory,
  setSelectedCategory,
  selectedCity,
  setSelectedCity
}) => {
  return (
    <div className="filter-bar">
      <div className="filter-input-group">
        <Search size={16} className="filter-icon" />
        <input
          type="text"
          placeholder="Search by title, artist, or venue..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="filter-input"
        />
      </div>

      <div className="filter-input-group" style={{ maxWidth: '200px' }}>
        <MapPin size={16} className="filter-icon" />
        <input
          type="text"
          placeholder="Filter by city..."
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          className="filter-input"
        />
      </div>

      <div className="category-chips">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            type="button"
            className={`chip ${selectedCategory === cat.value ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat.value)}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </div>
  );
};
