import React, { useMemo } from 'react';
import ParkingCard from './ParkingCard';
import FilterBar from './FilterBar';
import '../../styles/user/ParkingSlotsView.css';

function ParkingSlotsView({
  parkingLot,
  parkingSlots,
  onBack,
  onSlotClick,
  reservedSlot,
  currentUser,
  statusFilter,
  setStatusFilter,
  zoneFilter,
  setZoneFilter,
  sortBy,
  setSortBy,
  searchTerm,
  setSearchTerm,
  onClearFilters
}) {

  // Normalize slots data
  const normalizeSlots = (slots) => {
    if (!slots) return [];
    
    return slots.map(slot => ({
      ...slot,
      id: slot.id || slot._id, // Handle both id formats
      status: typeof slot.status === 'number' 
        ? (slot.status === 1 ? 'available' : slot.status === 2 ? 'reserved' : 'occupied')
        : slot.status,
      hourlyRate: slot.hourlyRate || slot.price || 10000, // Handle different price fields
      zone: slot.zone || `zone-${Math.ceil((parseInt(slot.name?.substring(1)) || 1) / 10)}`,
      position: slot.position || {
        floor: slot.floor || 1,
        x: slot.name?.charAt(0) || 'A'
      }
    }));
  };

  const normalizedSlots = normalizeSlots(parkingSlots);

  const getSlotZone = (slotName) => {
    const slotNumber = parseInt(slotName.substring(1));
    if (slotNumber <= 10) return 'zone-1';
    if (slotNumber <= 20) return 'zone-2';
    return 'zone-3';
  };

  const filteredAndSortedSlots = useMemo(() => {
    if (!parkingSlots) return [];
    
    let filtered = normalizedSlots.filter(slot => {
      const matchesSearch = slot.slotName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || slot.status === statusFilter;
      const slotZone = slot.zone;
      const matchesZone = zoneFilter === 'all' || slotZone === zoneFilter;
      
      return matchesSearch && matchesStatus && matchesZone;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'status':
          const statusOrder = { 'available': 0, 'reserved': 1, 'occupied': 2 };
          return statusOrder[a.status] - statusOrder[b.status];
        case 'zone':
          const aZone = getSlotZone(a.name);
          const bZone = getSlotZone(b.name);
          return aZone.localeCompare(bZone);
        case 'recent':
          return (b.createdAt || 0) - (a.createdAt || 0);
        default:
          return a.slotName.localeCompare(b.name);
      }
    });

    return filtered;
  }, [normalizedSlots, searchTerm, statusFilter, zoneFilter, sortBy]);

  return (
    <div className="parking-slots-view">
      {/* Header with back button */}
      <div className="slots-header">
        <button className="back-btn" onClick={onBack}>
          ← Back to Parking Lots
        </button>
        
        <div className="lot-header-info">
          <h2>{parkingLot.name}</h2>
          <div className="lot-meta">
            <span className="lot-address">
              📍 {parkingLot.address?.street}, {parkingLot.address?.city}
            </span>
            <span className="lot-rate">
              💰 {parkingLot.pricing?.hourly?.toLocaleString()} VND/hour
            </span>
          </div>
        </div>
      </div>

      {/* Lot Statistics */}
      <div className="lot-stats">
        <div className="stat-card">
          <div className="stat-number">{parkingLot.capacity?.total || 0}</div>
          <div className="stat-label">Total Slots</div>
        </div>
        <div className="stat-card available">
          <div className="stat-number">{parkingLot.capacity?.available || 0}</div>
          <div className="stat-label">Available</div>
        </div>
        <div className="stat-card occupied">
          <div className="stat-number">{(parkingLot.capacity?.total || 0) - (parkingLot.capacity?.available || 0)}</div>
          <div className="stat-label">Occupied</div>
        </div>
        <div className="stat-card rate">
          <div className="stat-number">{Math.round(((parkingLot.capacity?.total || 0) - (parkingLot.capacity?.available || 0)) / (parkingLot.capacity?.total || 1) * 100)}%</div>
          <div className="stat-label">Occupancy</div>
        </div>
      </div>

      {/* Filters */}
      <FilterBar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        zoneFilter={zoneFilter}
        setZoneFilter={setZoneFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
        onClearFilters={onClearFilters}
        isLotsView={false}
      />

      {/* Results Summary */}
      <div className="results-summary">
        <p>
          Showing {filteredAndSortedSlots.length} of {parkingSlots?.length || 0} parking slots
          {searchTerm && ` matching "${searchTerm}"`}
        </p>
      </div>

      {/* Slots Grid */}
      <div className="parking-slots-grid">
        {filteredAndSortedSlots.length === 0 ? (
          <div className="no-results">
            <div className="no-results-content">
              <h3>No parking slots found</h3>
              <p>Try adjusting your filters or search terms</p>
              <button className="clear-filters-btn" onClick={onClearFilters}>
                Clear all filters
              </button>
            </div>
          </div>
        ) : (
          filteredAndSortedSlots.map(slot => (
            <ParkingCard 
              key={slot._id || slot.id} 
              slot={slot}
              onReserve={onSlotClick}
              onPark={() => console.log('Park car:', slot.id)}
              onRelease={() => console.log('Release slot:', slot.id)}
              onToggleFavorite={() => {}}
              isFavorite={false}
              currentUser={currentUser}
              reservedSlot={reservedSlot}
              currentLot={parkingLot}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default ParkingSlotsView;