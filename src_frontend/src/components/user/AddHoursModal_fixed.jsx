import React, { useState } from "react";
import "../../styles/user/AddHoursModal.css";

function AddHoursModal({ reservation, onSave, onClose }) {
  const [additionalHours, setAdditionalHours] = useState(1);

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
            <p>Rate: {reservation?.pricing?.hourlyRate || 0} VND/hour</p>
            <p><strong>Additional cost: {(reservation?.pricing?.hourlyRate || 0) * additionalHours} VND</strong></p>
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
