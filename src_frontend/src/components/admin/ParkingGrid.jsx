import React, { useState, useEffect } from 'react';
import '../../styles/admin/ParkingGrid.css';

function ParkingGrid({ 
  slots = parkingSlots, 
  onSlotUpdate, 
  onConfigUpdate,
  isAdmin = false,
  currentUser 
}) {
  const [slotsData, setSlotsData] = useState(slots);
  const [config, setConfig] = useState(parkingConfig);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [reservationCountdowns, setReservationCountdowns] = useState(new Map());

  // Update slots data when props change
  useEffect(() => {
    setSlotsData(slots);
  }, [slots]);

  // Handle countdown timers
  useEffect(() => {
    const intervals = new Map();

    slotsData.forEach(slot => {
      if (slot.status === SLOT_STATUS.RESERVED && slot.expiresAt) {
        const now = Date.now();
        const expiresAt = new Date(slot.expiresAt).getTime();
        const timeLeft = expiresAt - now;

        if (timeLeft > 0) {
          const intervalId = setInterval(() => {
            const currentTime = Date.now();
            const remaining = expiresAt - currentTime;

            if (remaining <= 0) {
              // Auto release expired reservation
              handleSlotRelease(slot.id);
              clearInterval(intervalId);
              intervals.delete(slot.id);
            } else {
              setReservationCountdowns(prev => new Map(prev.set(slot.id, remaining)));
            }
          }, 1000);

          intervals.set(slot.id, intervalId);
        } else {
          // Already expired, release immediately
          handleSlotRelease(slot.id);
        }
      }
    });

    return () => {
      intervals.forEach(intervalId => clearInterval(intervalId));
    };
  }, [slotsData]);

  // Get next available slot (priority: left to right, top to bottom)
  const getNextAvailableSlot = () => {
    return slotsData
      .filter(slot => slot.status === SLOT_STATUS.AVAILABLE)
      .sort((a, b) => {
        if (a.row !== b.row) return a.row - b.row;
        return a.col - b.col;
      })[0];
  };

  // Handle slot reservation
  const handleSlotReservation = async (slotId, userId = currentUser?.id) => {
    const slot = slotsData.find(s => s.id === slotId);
    
    if (!slot || slot.status !== SLOT_STATUS.AVAILABLE) {
      alert('This slot is no longer available. Please select another slot.');
      return false;
    }

    // Check if user already has a reservation
    const userHasReservation = slotsData.some(s => 
      s.reservedBy === userId && 
      (s.status === SLOT_STATUS.RESERVED || s.status === SLOT_STATUS.COUNTDOWN)
    );

    if (userHasReservation) {
      alert('You already have an active reservation. Please complete or cancel it first.');
      return false;
    }

    // Simulate race condition handling (concurrent requests)
    const success = Math.random() > 0.1; // 90% success rate
    if (!success) {
      alert('Someone else reserved this slot just now. Suggesting next available slot...');
      const nextSlot = getNextAvailableSlot();
      if (nextSlot) {
        return handleSlotReservation(nextSlot.id, userId);
      } else {
        alert('No available slots at the moment.');
        return false;
      }
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + config.countdownTime);

    const updatedSlots = slotsData.map(s => 
      s.id === slotId 
        ? {
            ...s,
            status: SLOT_STATUS.RESERVED,
            reservedBy: userId,
            reservedAt: now.toISOString(),
            expiresAt: expiresAt.toISOString()
          }
        : s
    );

    setSlotsData(updatedSlots);
    
    if (onSlotUpdate) {
      onSlotUpdate(slotId, {
        status: SLOT_STATUS.RESERVED,
        reservedBy: userId,
        reservedAt: now.toISOString(),
        expiresAt: expiresAt.toISOString()
      });
    }

    return true;
  };

  // Handle slot parking (confirm reservation)
  const handleSlotParking = (slotId, userId = currentUser?.id) => {
    const updatedSlots = slotsData.map(s => 
      s.id === slotId && s.reservedBy === userId
        ? {
            ...s,
            status: SLOT_STATUS.OCCUPIED,
            occupiedBy: userId,
            occupiedAt: new Date().toISOString(),
            expiresAt: null
          }
        : s
    );

    setSlotsData(updatedSlots);
    setReservationCountdowns(prev => {
      const newMap = new Map(prev);
      newMap.delete(slotId);
      return newMap;
    });

    if (onSlotUpdate) {
      onSlotUpdate(slotId, {
        status: SLOT_STATUS.OCCUPIED,
        occupiedBy: userId,
        occupiedAt: new Date().toISOString(),
        expiresAt: null
      });
    }
  };

  // Handle slot release
  const handleSlotRelease = (slotId) => {
    const updatedSlots = slotsData.map(s => 
      s.id === slotId
        ? {
            ...s,
            status: SLOT_STATUS.AVAILABLE,
            reservedBy: null,
            reservedAt: null,
            occupiedBy: null,
            occupiedAt: null,
            expiresAt: null
          }
        : s
    );

    setSlotsData(updatedSlots);
    setReservationCountdowns(prev => {
      const newMap = new Map(prev);
      newMap.delete(slotId);
      return newMap;
    });

    if (onSlotUpdate) {
      onSlotUpdate(slotId, {
        status: SLOT_STATUS.AVAILABLE,
        reservedBy: null,
        reservedAt: null,
        occupiedBy: null,
        occupiedAt: null,
        expiresAt: null
      });
    }
  };

  // Handle auto suggest next slot
  const handleAutoSuggest = () => {
    const nextSlot = getNextAvailableSlot();
    if (nextSlot) {
      handleSlotReservation(nextSlot.id);
    } else {
      alert('No available slots at the moment.');
    }
  };

  // Format countdown time
  const formatCountdown = (milliseconds) => {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Get slot statistics
  const getSlotStats = () => {
    const total = slotsData.length;
    const available = slotsData.filter(s => s.status === SLOT_STATUS.AVAILABLE).length;
    const reserved = slotsData.filter(s => s.status === SLOT_STATUS.RESERVED).length;
    const occupied = slotsData.filter(s => s.status === SLOT_STATUS.OCCUPIED).length;
    
    return { total, available, reserved, occupied };
  };

  const stats = getSlotStats();

  return (
    <div className="parking-grid-container">
      {/* Header with stats and controls */}
      <div className="parking-header">
        <div className="parking-stats">
          <div className="stat-item">
            <span className="stat-number">{stats.available}</span>
            <span className="stat-label">Available</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{stats.reserved}</span>
            <span className="stat-label">Reserved</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{stats.occupied}</span>
            <span className="stat-label">Occupied</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{stats.total}</span>
            <span className="stat-label">Total</span>
          </div>
        </div>

        <div className="parking-controls">
          {!isAdmin && (
            <button 
              className="suggest-btn"
              onClick={handleAutoSuggest}
              disabled={stats.available === 0}
            >
              🎯 Find Next Slot
            </button>
          )}
          
          {isAdmin && (
            <button 
              className="config-btn"
              onClick={() => setShowConfigModal(true)}
            >
              ⚙️ Configure Grid
            </button>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="parking-legend">
        <div className="legend-item">
          <div className="legend-color available"></div>
          <span>Available</span>
        </div>
        <div className="legend-item">
          <div className="legend-color reserved"></div>
          <span>Reserved</span>
        </div>
        <div className="legend-item">
          <div className="legend-color occupied"></div>
          <span>Occupied</span>
        </div>
        {currentUser && (
          <div className="legend-item">
            <div className="legend-color my-reservation"></div>
            <span>My Reservation</span>
          </div>
        )}
      </div>

      {/* Parking Grid */}
      <div 
        className="parking-grid"
        style={{
          gridTemplateColumns: `repeat(${config.cols}, 1fr)`,
          gridTemplateRows: `repeat(${config.rows}, 1fr)`
        }}
      >
        {slotsData.map(slot => {
          const isMyReservation = slot.reservedBy === currentUser?.id || slot.occupiedBy === currentUser?.id;
          const countdown = reservationCountdowns.get(slot.id);
          
          return (
            <div
              key={slot.id}
              className={`parking-slot ${slot.status} ${isMyReservation ? 'my-reservation' : ''}`}
              onClick={() => {
                if (!isAdmin && slot.status === SLOT_STATUS.AVAILABLE) {
                  handleSlotReservation(slot.id);
                } else if (isAdmin) {
                  setSelectedSlot(slot);
                }
              }}
            >
              <div className="slot-name">{slot.name}</div>
              
              {slot.status === SLOT_STATUS.RESERVED && countdown && (
                <div className="countdown-timer">
                  {formatCountdown(countdown)}
                </div>
              )}

              {isMyReservation && slot.status === SLOT_STATUS.RESERVED && (
                <button 
                  className="park-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSlotParking(slot.id);
                  }}
                >
                  🚗 Park
                </button>
              )}

              {isAdmin && slot.status !== SLOT_STATUS.AVAILABLE && (
                <button 
                  className="release-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSlotRelease(slot.id);
                  }}
                >
                  🔓 Release
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Admin Slot Details Modal */}
      {isAdmin && selectedSlot && (
        <SlotDetailsModal
          slot={selectedSlot}
          onClose={() => setSelectedSlot(null)}
          onRelease={() => {
            handleSlotRelease(selectedSlot.id);
            setSelectedSlot(null);
          }}
        />
      )}

      {/* Configuration Modal */}
      {isAdmin && showConfigModal && (
        <ConfigurationModal
          config={config}
          onClose={() => setShowConfigModal(false)}
          onSave={(newConfig) => {
            setConfig(newConfig);
            if (onConfigUpdate) {
              onConfigUpdate(newConfig);
            }
            setShowConfigModal(false);
          }}
        />
      )}
    </div>
  );
}

// Slot Details Modal Component
function SlotDetailsModal({ slot, onClose, onRelease }) {
  const countdown = slot.expiresAt ? new Date(slot.expiresAt).getTime() - Date.now() : 0;

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2>Slot Details - {slot.name}</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="slot-detail-info">
            <div className="detail-row">
              <span className="label">Position:</span>
              <span className="value">Row {slot.row + 1}, Column {slot.col + 1}</span>
            </div>
            <div className="detail-row">
              <span className="label">Status:</span>
              <span className={`value status ${slot.status}`}>{slot.status}</span>
            </div>
            {slot.reservedBy && (
              <div className="detail-row">
                <span className="label">Reserved By:</span>
                <span className="value">User {slot.reservedBy}</span>
              </div>
            )}
            {slot.reservedAt && (
              <div className="detail-row">
                <span className="label">Reserved At:</span>
                <span className="value">{new Date(slot.reservedAt).toLocaleString()}</span>
              </div>
            )}
            {slot.expiresAt && countdown > 0 && (
              <div className="detail-row">
                <span className="label">Expires In:</span>
                <span className="value countdown">{Math.ceil(countdown / 60000)} minutes</span>
              </div>
            )}
            {slot.occupiedBy && (
              <div className="detail-row">
                <span className="label">Occupied By:</span>
                <span className="value">User {slot.occupiedBy}</span>
              </div>
            )}
            {slot.occupiedAt && (
              <div className="detail-row">
                <span className="label">Occupied At:</span>
                <span className="value">{new Date(slot.occupiedAt).toLocaleString()}</span>
              </div>
            )}
          </div>
          
          {slot.status !== 'available' && (
            <div className="modal-actions">
              <button className="btn-secondary" onClick={onClose}>
                Close
              </button>
              <button className="btn-danger" onClick={onRelease}>
                🔓 Release Slot
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Configuration Modal Component
function ConfigurationModal({ config, onClose, onSave }) {
  const [formData, setFormData] = useState({
    rows: config.rows,
    cols: config.cols,
    countdownTime: config.countdownTime / 60000, // Convert to minutes
    slotPrefix: config.slotPrefix
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      countdownTime: formData.countdownTime * 60000 // Convert back to milliseconds
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2>Configure Parking Grid</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-row">
            <div className="form-group">
              <label>Rows *</label>
              <input
                type="number"
                min="1"
                max="20"
                value={formData.rows}
                onChange={(e) => setFormData({...formData, rows: parseInt(e.target.value)})}
                required
              />
            </div>
            <div className="form-group">
              <label>Columns *</label>
              <input
                type="number"
                min="1"
                max="20"
                value={formData.cols}
                onChange={(e) => setFormData({...formData, cols: parseInt(e.target.value)})}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label>Slot Prefix</label>
            <input
              type="text"
              maxLength="5"
              value={formData.slotPrefix}
              onChange={(e) => setFormData({...formData, slotPrefix: e.target.value})}
            />
          </div>
          <div className="form-group">
            <label>Countdown Duration (minutes) *</label>
            <input
              type="number"
              min="1"
              max="60"
              value={formData.countdownTime}
              onChange={(e) => setFormData({...formData, countdownTime: parseInt(e.target.value)})}
              required
            />
          </div>
          <div className="info-note">
            <p><strong>Note:</strong> Changing grid size will reset all current reservations and slots.</p>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ParkingGrid;