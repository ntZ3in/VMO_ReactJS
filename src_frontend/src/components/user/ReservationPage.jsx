import React, { useState } from "react";
import Layout from "../layout/Layout";
import ReservationCard from "./ReservationCard";
import AddHoursModal from "./AddHoursModal";
import "../../styles/user/ReservationsPage.css";

function ReservationsPage({
  currentUser,
  parkingSlots,
  reservedSlot,
  countdown,
  onLogout,
  onReserveSlot,
  onParkCar,
  onReleaseSlot,
  notification,
  config
}) {
  const [selectedView, setSelectedView] = useState("reservations");
  const [showAddHoursModal, setShowAddHoursModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);

  // Get user's reservations
  const userReservations = parkingSlots.filter(slot => 
    slot.reservedBy === currentUser?.id && 
    (slot.status === 'reserved' || slot.status === 'occupied')
  );

  const handleAddHours = (reservation) => {
    setSelectedReservation(reservation);
    setShowAddHoursModal(true);
  };

  const handleSaveHours = (hoursData) => {
    console.log("Saving hours:", hoursData);
    // Here you would implement the logic to extend parking hours
    setShowAddHoursModal(false);
    setSelectedReservation(null);
  };

  const handleCloseModal = () => {
    setShowAddHoursModal(false);
    setSelectedReservation(null);
  };

  const handleCloseDropdown = () => {
    // Handle dropdown close logic if needed
  };

  return (
    <Layout
      currentUser={currentUser}
      onLogout={onLogout}
      selectedView={selectedView}
      setSelectedView={setSelectedView}
      notification={notification}
      onCloseDropdown={handleCloseDropdown}
    >
      <div className="reservations-page">
        <div className="page-header">
          <button className="back-button">
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1>Reservations</h1>
        </div>

        <div className="search-section">
          <div className="search-container">
            <div className="search-input-wrapper">
              <svg className="search-icon" width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search"
                className="search-input"
              />
            </div>
            <select className="city-select">
              <option>City</option>
              <option>Hanoi</option>
              <option>Ho Chi Minh</option>
            </select>
          </div>
        </div>

        <div className="reservations-container">
          {userReservations.length === 0 ? (
            <div className="no-reservations">
              <p>You don't have any reservations yet.</p>
            </div>
          ) : (
            userReservations.map(reservation => (
              <ReservationCard
                key={reservation.id}
                reservation={reservation}
                onAddHours={handleAddHours}
                onPark={() => onParkCar(reservation.id)}
                onCancel={() => onReleaseSlot(reservation.id)}
                countdown={reservedSlot?.id === reservation.id ? countdown : 0}
              />
            ))
          )}
        </div>

        {showAddHoursModal && (
          <AddHoursModal
            reservation={selectedReservation}
            onSave={handleSaveHours}
            onClose={handleCloseModal}
          />
        )}
      </div>
    </Layout>
  );
}

export default ReservationsPage;