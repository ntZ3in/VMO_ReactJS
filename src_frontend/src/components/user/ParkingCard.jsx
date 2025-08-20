import React, { useState } from 'react';
import AddHoursModal from './AddHoursModal';
import '../../styles/user/ParkingCard.css'; // ← CHANGE: Import specific CSS file

function ParkingCard({
  slot,
  onReserve,
  onPark,
  onRelease,
  onToggleFavorite,
  isFavorite = false,
  currentUser,
  reservedSlot,
  currentLot // ← ADD THIS PROP
}) {
  const [showAddHoursModal, setShowAddHoursModal] = useState(false);

  // ADD: Convert status to string format
  const getSlotStatus = () => {
    if (typeof slot.status === 'number') {
      // Convert from admin DB format: 1=available, 2=reserved, 3=occupied
      switch (slot.status) {
        case 1: return 'available';
        case 2: return 'reserved'; 
        case 3: return 'occupied';
        default: return 'available';
      }
    }
    // Already string format (from mockData)
    return slot.status || 'available';
  };

  const normalizedStatus = getSlotStatus();

  const getStatusColor = () => {
    switch (normalizedStatus) {
      case 'available': return '#10b981'; // Green
      case 'reserved': return '#f59e0b';  // Orange
      case 'occupied': return '#ef4444';  // Red
      default: return '#6b7280';          // Gray
    }
  };

  const getZoneColor = (zone) => {
    switch (zone) {
      case 'zone-1': return '#dbeafe'; // Blue
      case 'zone-2': return '#fef3c7'; // Yellow
      case 'zone-3': return '#fce7f3'; // Pink
      default: return '#f3f4f6';       // Gray
    }
  };

  const getZoneTextColor = (zone) => {
    switch (zone) {
      case 'zone-1': return '#1e40af';
      case 'zone-2': return '#92400e';
      case 'zone-3': return '#be185d';
      default: return '#374151';
    }
  };

  // ADD this function after getZoneTextColor:
  const getSlotZone = () => {
    // Generate zone based on slot name
    const slotNumber = parseInt(slot.name?.substring(1)) || 1;
    if (slotNumber <= 10) return 'zone-1';
    if (slotNumber <= 20) return 'zone-2';
    return 'zone-3';
  };

  const slotZone = getSlotZone(); // ← ADD THIS LINE

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <>
      <div className={`parking-card ${normalizedStatus}`}>
        {/* Card Header */}
        <div className="card-header">
          <div className="slot-info">
            <h3 className="slot-name">{slot.name}</h3>
            <div className="slot-meta">
              <span 
                className="slot-zone-badge"
                style={{ 
                  backgroundColor: getZoneColor(slot.zone),
                  color: getZoneTextColor(slot.zone)
                }}
              >
                {slot.zone?.replace('-', ' ').toUpperCase() || 'ZONE 1'}
              </span>
              <span className="slot-type">{slot.type || 'ANY'}</span>
            </div>
          </div>
          
          {onToggleFavorite && (
            <button 
              className={`favorite-btn ${isFavorite ? 'active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(slot.id);
              }}
            >
              {isFavorite ? '❤️' : '🤍'}
            </button>
          )}
        </div>

        {/* Status Section */}
        <div className="status-section">
          <div 
            className="status-indicator"
            style={{ backgroundColor: getStatusColor() }}
          ></div>
          <span className="status-text">{normalizedStatus.toUpperCase()}</span>
        </div>

        {/* Card Body */}
        <div className="card-body">
          {/* Location Details */}
          <div className="slot-details">
            <div className="detail-row">
              <span className="detail-icon">📍</span>
              <span className="detail-text">
                Floor {slot.position?.floor || 1}, Row {slot.position?.x || 'A'}
              </span>
            </div>
            
            <div className="detail-row">
              <span className="detail-icon">🚗</span>
              <span className="detail-text">{slot.type || 'Any Vehicle'}</span>
            </div>
            
            <div className="detail-row">
              <span className="detail-icon">💰</span>
              <span className="detail-text">
                {(slot.hourlyRate || 10000).toLocaleString()} VND/hour
              </span>
            </div>

            {slot.location && (
              <div className="detail-row">
                <span className="detail-icon">🏢</span>
                <span className="detail-text">
                  {slot.location.street}, {slot.location.city}
                </span>
              </div>
            )}
          </div>

          {/* Timer for Reserved Slot */}
          {slot.status === 'reserved' && reservedSlot?.id === slot.id && (
            <div className="reservation-timer">
              <span className="timer-icon">⏰</span>
              <span className="timer-text">Reserved until payment</span>
            </div>
          )}

          {/* MAIN CHANGE: Actions Inside Card */}
          <div className="card-actions-inside">
            {normalizedStatus === 'available' && (
              <button 
                className="btn-inside btn-reserve"
                onClick={(e) => {
                  e.stopPropagation();
                  
                  if (onReserve) {
                    // Create normalized slot data for reservation
                    const reservationData = {
                      slotId: slot._id || slot.id,
                      slotName: slot.name || slot.slotName,
                      parkingLot: currentLot?._id || currentLot?.id,
                      user: currentUser?.id || currentUser?._id,
                      vehicle: {
                        licensePlate: currentUser?.licensePlate || 'N/A',
                        vehicleType: 'car'
                      },
                      startTime: new Date().toISOString(),
                      endTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
                      status: 'active',
                      totalAmount: (slot.price || slot.hourlyRate || 10000) * 2
                    };
                    
                    console.log('🔍 ParkingCard sending reservation data:', reservationData);
                    console.log('🔍 slot object:', slot);
                    console.log('🔍 slot.name:', slot.name);
                    console.log('🔍 slotName in data:', reservationData.slotName);
                    
                    onReserve(reservationData);
                  } else {
                    console.log('❌ onReserve missing!');
                  }
                }}
              >
                <span className="btn-icon">🅿️</span>
                <span className="btn-text">Reserve Slot</span>
              </button>
            )}
            
            {normalizedStatus === 'reserved' && reservedSlot?.id === (slot._id || slot.id) && (
              <div className="reserved-actions">
                <button 
                  className="btn-inside btn-park"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPark && onPark(slot._id || slot.id);
                  }}
                >
                  <span className="btn-icon">🚗</span>
                  <span className="btn-text">Park Now</span>
                </button>
              </div>
            )}
            
            {normalizedStatus === 'occupied' && (
              <button 
                className="btn-inside btn-release"
                onClick={(e) => {
                  e.stopPropagation();
                  onRelease && onRelease(slot._id || slot.id);
                }}
              >
                <span className="btn-icon">🚪</span>
                <span className="btn-text">Release Slot</span>
              </button>
            )}

            {normalizedStatus === 'reserved' && reservedSlot?.id !== (slot._id || slot.id) && (
              <div className="reserved-info">
                <div className="reserved-badge">
                  <span className="reserved-icon">🔒</span>
                  <span className="reserved-text">Reserved</span>
                </div>
                <div className="reserved-details">
                  <span className="reserved-time">Until payment</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Hours Modal */}
      {showAddHoursModal && (
        <AddHoursModal
          reservation={{
            id: slot.id,
            slotName: slot.name,
            startTime: new Date(),
            endTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
            totalAmount: slot.hourlyRate * 2
          }}
          onSave={(hoursData) => {
            console.log('Adding hours:', hoursData);
            setShowAddHoursModal(false);
          }}
          onClose={() => setShowAddHoursModal(false)}
        />
      )}
    </>
  );
}

export default ParkingCard;