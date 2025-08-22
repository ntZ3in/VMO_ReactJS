import React, { useState, useEffect } from "react";
import "../../styles/user/AddHoursModal.css";

function AddHoursModal({ reservation, parkingLots, onSave, onClose }) {
  const [additionalHours, setAdditionalHours] = useState(1);
  const [hourlyRate, setHourlyRate] = useState(0);

  useEffect(() => {
    // Find the parking lot that matches this reservation
    let currentParkingLot = null;
    
    if (reservation?.parkingLot) {
      // If parkingLot is populated object
      if (typeof reservation.parkingLot === 'object' && reservation.parkingLot._id) {
        currentParkingLot = parkingLots?.find(lot => lot._id === reservation.parkingLot._id);
      } 
      // If parkingLot is just an ObjectId string
      else if (typeof reservation.parkingLot === 'string') {
        currentParkingLot = parkingLots?.find(lot => lot._id === reservation.parkingLot);
      }
    }
    
    // Get hourly rate from parking lot data
    if (currentParkingLot?.pricing?.hourly) {
      setHourlyRate(currentParkingLot.pricing.hourly);
    } else if (currentParkingLot?.pricing?.hourlyRate) {
      setHourlyRate(currentParkingLot.pricing.hourlyRate);
    } else {
      // Fallback: default rate
      setHourlyRate(50000);
    }
  }, [reservation, parkingLots]);

  const handleSave = () => {
    onSave(additionalHours);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2>Add Hours</h2>
          <button className="close-btn" onClick={onClose}>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="modal-body">
          <p className="modal-description">
            Extend your reservation for {reservation?.slotName || 'this slot'}
          </p>

          <div className="form-group">
            <label>Additional Hours</label>
            <select 
              value={additionalHours} 
              onChange={(e) => setAdditionalHours(parseInt(e.target.value))}
              className="hours-select"
            >
              <option value={1}>1 hour</option>
              <option value={2}>2 hours</option>
              <option value={3}>3 hours</option>
              <option value={4}>4 hours</option>
              <option value={6}>6 hours</option>
              <option value={8}>8 hours</option>
              <option value={12}>12 hours</option>
              <option value={24}>24 hours</option>
            </select>
          </div>

          <div className="pricing-info">
            <p>Rate: {hourlyRate.toLocaleString()} VND/hour</p>
            <p><strong>Additional cost: {(hourlyRate * additionalHours).toLocaleString()} VND</strong></p>
          </div>
        </div>

        <div className="modal-footer">
          <button className="cancel-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="save-btn" onClick={handleSave}>
            Extend Reservation
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddHoursModal;
