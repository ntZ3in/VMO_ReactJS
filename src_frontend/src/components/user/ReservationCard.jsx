import React from "react";
import "../../styles/user/ReservationCard.css";

function ReservationCard({ reservation, onAddHours, onPark, onCancel, countdown }) {
  const formatTime = (timestamp) => {
    if (!timestamp) return "00:00-00:00";
    const date = new Date(timestamp);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const formatCountdown = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusInfo = () => {
    if (reservation.status === 'occupied') {
      return {
        text: 'Parked',
        class: 'occupied'
      };
    }
    if (countdown > 0) {
      return {
        text: `${formatCountdown(countdown)} left`,
        class: 'countdown'
      };
    }
    return {
      text: 'Reserved',
      class: 'reserved'
    };
  };

  const statusInfo = getStatusInfo();

  // ← EXTRACT REAL DATA FROM RESERVATION
  const parkingLotName = reservation.parkingLot?.name || reservation.parkingLotName || 'Unknown Parking Lot';
  const slotName = reservation.slot?.slotName || reservation.slotName || 'Unknown Slot';
  
  // ← FIX: Format address object properly
  const formatAddress = (address) => {
    if (typeof address === 'string') return address;
    if (!address) return 'Unknown Location';
    
    const parts = [];
    if (address.street) parts.push(address.street);
    if (address.city) parts.push(address.city);
    if (address.state) parts.push(address.state);
    
    return parts.length > 0 ? parts.join(', ') : 'Unknown Location';
  };
  
  const location = formatAddress(reservation.parkingLot?.address) || 
                   formatAddress(reservation.location) || 
                   'Unknown Location';
  
  const zone = reservation.slot?.zone || `Zone ${Math.ceil(parseInt(slotName.substring(1) || '1') / 10)}`;
  const vehicleType = reservation.vehicleType || reservation.slot?.vehicleType || 'Car';
  
  // ← HANDLE TIME DISPLAY
  const startTime = reservation.startTime || reservation.reservedAt || new Date();
  const endTime = reservation.endTime || new Date(Date.now() + 2 * 60 * 60 * 1000); // Default 2 hours
  const duration = reservation.duration || 2; // hours

  return (
    <div className="reservation-card">
      <div className="card-content">
        <div className="reservation-info">
          <div className="parking-lot-name">
            <h3>{parkingLotName}</h3>
            <span className={`status-badge ${statusInfo.class}`}>
              {statusInfo.text}
            </span>
          </div>
          
          <div className="reservation-details">
            <div className="detail-item">
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
              <span>{location}</span>
              <span className="separator">•</span>
              <span>{zone}</span>
              <span className="separator">•</span>
              <span>{vehicleType}</span>
            </div>
            
            <div className="detail-item">
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zM12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
              </svg>
              <span>{formatTime(startTime)}-{formatTime(endTime)}</span>
              <span className="separator">•</span>
              <span>{duration}h duration</span>
            </div>

            {/* ← THÊM SLOT INFO */}
            <div className="detail-item">
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
              <span>Slot: {slotName}</span>
              {reservation.licensePlate && (
                <>
                  <span className="separator">•</span>
                  <span>License: {reservation.licensePlate}</span>
                </>
              )}
            </div>

            {/* ← THÊM PRICING INFO nếu có */}
            {reservation.pricing && (
              <div className="detail-item">
                <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.5 6L11 10.5 9.5 9 8 10.5 10.5 13 16 7.5 14.5 6z"/>
                </svg>
                <span>Amount: {reservation.pricing.finalAmount?.toLocaleString()} VND</span>
              </div>
            )}
          </div>
        </div>

        <div className="reservation-actions">
          <button 
            className="add-hours-btn"
            onClick={() => onAddHours(reservation)}
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Hours
          </button>
          
          {reservation.status === 'reserved' && (
            <button 
              className="confirm-btn"
              onClick={onPark}
            >
              Confirm Parking
            </button>
          )}
          
          <button 
            className="cancel-btn"
            onClick={onCancel}
          >
            {reservation.status === 'occupied' ? 'Leave' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReservationCard;