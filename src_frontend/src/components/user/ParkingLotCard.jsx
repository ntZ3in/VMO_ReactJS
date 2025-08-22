import React from 'react';
import '../../styles/user/ParkingLotCard.css';

function ParkingLotCard({
  lot,
  onSelect,
  onToggleFavorite,
  isFavorite,
  showActions = true
}) {
  
  const getStatusColor = () => {
    const availableRatio = (lot.capacity?.available || 0) / (lot.capacity?.total || 1);
    
    if (availableRatio > 0.6) return '#10b981'; // Green - Many available
    if (availableRatio > 0.3) return '#f59e0b'; // Orange - Some available  
    if (availableRatio > 0) return '#ef4444';   // Red - Few available
    return '#6b7280'; // Gray - Full
  };

  const getAvailabilityText = () => {
    const available = lot.capacity?.available || 0;
    const total = lot.capacity?.total || 0;
    
    if (available === 0) return 'Full';
    if (available <= 5) return 'Almost Full';
    if (available <= total * 0.3) return 'Limited';
    return 'Available';
  };

  const formatPrice = (price) => {
    return (price || 0).toLocaleString('vi-VN') + ' VND';
  };

  const formatDistance = (distance) => {
    if (!distance) return '';
    return distance < 1000 ? `${distance}m` : `${(distance/1000).toFixed(1)}km`;
  };

  return (
    <div className="parking-lot-card" onClick={() => onSelect(lot)}>
      {/* Card Header */}
      <div className="lot-card-header">
        <div className="lot-info">
          <h3 className="lot-name">{lot?.name}</h3>
          <div className="lot-details">
            <span className="lot-rate">{formatPrice(lot.pricing?.hourly)}/hr</span>
            {lot.distance && (
              <span className="lot-distance">{formatDistance(lot.distance)} away</span>
            )}
          </div>
        </div>
        
        {/* {showActions && (
          <button 
            className={`favorite-btn ${isFavorite ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(lot._id || lot.id);
            }}
          >
            {isFavorite ? '❤️' : '🤍'}
          </button>
        )} */}
      </div>

      {/* Location */}
      <div className="lot-location">
        <div className="location-icon">📍</div>
        <div className="location-text">
          <p className="address-main">{lot.address?.street}</p>
          <p className="address-sub">{lot.address?.district}, {lot.address?.city}</p>
        </div>
      </div>

      {/* Availability Section */}
      <div className="availability-section">
        <div className="availability-indicator">
          <div 
            className="availability-dot"
            style={{ backgroundColor: getStatusColor() }}
          ></div>
          <span className="availability-text">{getAvailabilityText()}</span>
        </div>
        
        <div className="capacity-info">
          <span className="available-count">{lot.capacity?.available || 0}</span>
          <span className="capacity-separator">/</span>
          <span className="total-count">{lot.capacity?.total || 0}</span>
          <span className="capacity-label">slots</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="availability-progress">
        <div 
          className="progress-fill"
          style={{ 
            width: `${((lot.capacity?.available || 0) / (lot.capacity?.total || 1)) * 100}%`,
            backgroundColor: getStatusColor()
          }}
        ></div>
      </div>

      {/* Features */}
      <div className="lot-features">
        {lot.features?.includes('covered') && <span className="feature-tag">🏢 Covered</span>}
        {lot.features?.includes('security') && <span className="feature-tag">🔒 Security</span>}
        {lot.features?.includes('ev_charging') && <span className="feature-tag">⚡ EV Charging</span>}
        {lot.features?.includes('24h') && <span className="feature-tag">🕐 24/7</span>}
      </div>

      {/* Action Button */}
      <div className="card-actions">
        <button 
          className={`select-btn ${(lot.capacity?.available || 0) === 0 ? 'disabled' : 'primary'}`}
          disabled={(lot.capacity?.available || 0) === 0}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(lot);
          }}
        >
          {(lot.capacity?.available || 0) === 0 ? 'Full' : 'View Slots'}
        </button>
      </div>

      {/* Operating Hours */}
      <div className="operating-hours">
        <span className="hours-icon">🕐</span>
        <span className="hours-text">
          {lot.operatingHours?.open || '00:00'} - {lot.operatingHours?.close || '23:59'}
        </span>
      </div>
    </div>
  );
}

export default ParkingLotCard;