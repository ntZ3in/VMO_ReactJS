import React from 'react';
import '../../styles/user/FilterBar.css';

function FilterBar({ 
  searchTerm, 
  setSearchTerm, 
  statusFilter, 
  setStatusFilter, 
  zoneFilter, 
  setZoneFilter,
  sortBy,
  setSortBy,
  onClearFilters 
}) {
  
  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'available', label: 'Available' },
    { value: 'reserved', label: 'Reserved' },
    { value: 'occupied', label: 'Occupied' }
  ];

  const zoneOptions = [
    { value: 'all', label: 'All Zones' },
    { value: 'zone-1', label: 'Zone 1' },
    { value: 'zone-2', label: 'Zone 2' },
    { value: 'zone-3', label: 'Zone 3' }
  ];

  const sortOptions = [
    { value: 'name', label: 'Sort by Name' },
    { value: 'status', label: 'Sort by Status' },
    { value: 'zone', label: 'Sort by Zone' },
    { value: 'recent', label: 'Recently Added' }
  ];

  const hasActiveFilters = searchTerm || statusFilter !== 'all' || zoneFilter !== 'all' || sortBy !== 'name';

  return (
    <div className="filter-bar">
      <div className="filter-section">
        {/* Search Input */}
        <div className="search-container">
          <div className="search-input-wrapper">
            <svg className="search-icon" width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search parking slots..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button 
                className="clear-search"
                onClick={() => setSearchTerm('')}
              >
                <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Filter Dropdowns */}
        <div className="filters-container">
          {/* Status Filter */}
          <div className="filter-group">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="filter-select"
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Zone Filter */}
          <div className="filter-group">
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="filter-select"
            >
              {zoneOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div className="filter-group">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="filter-select sort-select"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <button 
              className="clear-filters-btn"
              onClick={onClearFilters}
            >
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Filter Summary */}
      {hasActiveFilters && (
        <div className="filter-summary">
          <div className="active-filters">
            {searchTerm && (
              <span className="filter-tag">
                Search: "{searchTerm}"
                <button onClick={() => setSearchTerm('')}>×</button>
              </span>
            )}
            {statusFilter !== 'all' && (
              <span className="filter-tag">
                Status: {statusOptions.find(opt => opt.value === statusFilter)?.label}
                <button onClick={() => setStatusFilter('all')}>×</button>
              </span>
            )}
            {zoneFilter !== 'all' && (
              <span className="filter-tag">
                Zone: {zoneOptions.find(opt => opt.value === zoneFilter)?.label}
                <button onClick={() => setZoneFilter('all')}>×</button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default FilterBar;