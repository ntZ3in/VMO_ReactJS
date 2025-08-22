import React, { useState, useEffect, useMemo } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import ParkingLotCard from "./ParkingLotCard";
import ParkingSlotsView from "./ParkingSlotsView";
import ReservationCard from "./ReservationCard";
import AddHoursModal from "./AddHoursModal";
import ProfilePage from "./ProfilePage";
import FilterBar from "./FilterBar";
import Layout from "../layout/Layout";
import { reservationAPI } from "../../services/api";
import "../../styles/user/user.css";

function UserPage({
  currentUser,
  parkingLots = [],
  selectedParkingLot,
  userReservations = [],
  onReserveSlot,
  onLogout,
  notification,
  isLoading,
  onUpdateProfile,
  onSelectParkingLot,
  showNotification
}) {
  const navigate = useNavigate();
  const location = useLocation();

  // States
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("lots"); // "lots" or "slots"
  const [currentLot, setCurrentLot] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [showAddHoursModal, setShowAddHoursModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [reservedSlot, setReservedSlot] = useState(null);
  const [countdown, setCountdown] = useState(0);
  const [statusFilter, setStatusFilter] = useState("all");
  const [zoneFilter, setZoneFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");

  // Navigation helpers
  const handleGoToProfile = () => navigate('/user/profile');
  const handleBackToParkingLots = () => navigate('/user');
  const handleGoToReservations = () => navigate('/user/reservations');
  const handleGoToFavorites = () => navigate('/user/favorites');

  // Get current view from URL
  const getCurrentView = () => {
    const path = location.pathname;
    if (path.includes('/profile')) return 'profile';
    if (path.includes('/reservations')) return 'reservations';
    if (path.includes('/favorites')) return 'favorites';
    return 'parking-lots';
  };

  const currentView = getCurrentView();

  // Utility functions
  const getSlotZone = (slotName) => {
    const slotNumber = parseInt(slotName.substring(1));
    if (slotNumber <= 10) return 'zone-1';
    if (slotNumber <= 20) return 'zone-2';
    return 'zone-3';
  };

  // Filtered parking lots for search and filters
  const filteredParkingLots = useMemo(() => {
    if (!parkingLots) return [];
    
    return parkingLots.filter(lot => {
      // Search filter
      const matchesSearch = lot.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           lot.address.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Status filter (availability)
      let matchesStatus = true;
      if (statusFilter === 'available') {
        matchesStatus = (lot.capacity?.available || 0) > 0;
      } else if (statusFilter === 'full') {
        matchesStatus = (lot.capacity?.available || 0) === 0;
      }
      
      // Zone/Area filter (based on address/city)
      let matchesZone = true;
      if (zoneFilter !== 'all') {
        const lotArea = lot.address?.city?.toLowerCase() || '';
        if (zoneFilter === 'downtown') {
          matchesZone = lotArea.includes('center') || lotArea.includes('downtown') || lotArea.includes('district 1');
        } else if (zoneFilter === 'suburb') {
          matchesZone = lotArea.includes('suburb') || lotArea.includes('district 2') || lotArea.includes('district 7');
        } else if (zoneFilter === 'airport') {
          matchesZone = lotArea.includes('airport') || lotArea.includes('tan son nhat');
        }
      }
      
      return matchesSearch && matchesStatus && matchesZone;
    }).sort((a, b) => {
      switch (sortBy) {
        case "name": 
          return a.name.localeCompare(b.name);
        case "available": 
          return (b.capacity?.available || 0) - (a.capacity?.available || 0);
        case "price": 
          return (a.pricing?.hourly || 0) - (b.pricing?.hourly || 0);
        case "distance":
          // TODO: Implement distance calculation
          return 0;
        default: 
          return 0;
      }
    });
  }, [parkingLots, searchTerm, statusFilter, zoneFilter, sortBy]);

  // Event handlers
  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setZoneFilter("all");
    setSortBy("name");
  };

  const handleParkingLotSelect = (lot) => {
    console.log('🏢 Selected parking lot:', lot);
    console.log('🎯 Slots in parking lot:', lot.slots);
    setCurrentLot(lot);
    setViewMode("slots");
    if (onSelectParkingLot) {
      onSelectParkingLot(lot);
    }
  };

  const handleBackToLots = () => {
    setViewMode("lots");
    setCurrentLot(null);
  };

  const toggleFavorite = (lotId) => {
    setFavorites(prev => 
      prev.includes(lotId) 
        ? prev.filter(id => id !== lotId)
        : [...prev, lotId]
    );
  };

  const handleSlotClick = (slotData) => {
    if (slotData.status === 'available') {
      onReserveSlot(slotData);
    }
  };

  const handleCloseDropdown = () => {
    // Handle dropdown close logic
  };

  // Load favorites from localStorage on mount
  useEffect(() => {
    const savedFavorites = localStorage.getItem(`favorites_${currentUser?.id}`);
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  }, [currentUser]);

  // Save favorites to localStorage when they change
  useEffect(() => {
    if (currentUser?.id) {
      localStorage.setItem(`favorites_${currentUser.id}`, JSON.stringify(favorites));
    }
  }, [favorites, currentUser]);

  // Countdown timer for reserved slot
  useEffect(() => {
    let interval;
    if (countdown > 0) {
      interval = setInterval(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [countdown]);

  // Handle cancel reservation
  const handleCancelReservation = async (reservation) => {
    try {
      const token = localStorage.getItem('token');
      const response = await reservationAPI.cancelReservation(token, reservation._id);
      
      if (response.success) {
        showNotification('Reservation cancelled successfully!', 'success');
        // Reload reservations
        window.location.reload(); // Simple reload for now
      }
    } catch (error) {
      console.error('❌ Cancel reservation error:', error);
      showNotification(error.message || 'Failed to cancel reservation', 'error');
    }
  };

  // Handle extend reservation hours
  const handleExtendReservation = async (reservationId, additionalHours) => {
    try {
      const token = localStorage.getItem('token');
      const response = await reservationAPI.extendReservation(token, reservationId, { additionalHours });
      
      if (response.success) {
        showNotification(`Reservation extended by ${additionalHours} hours!`, 'success');
        setShowAddHoursModal(false);
        setSelectedReservation(null);
        // Reload reservations
        window.location.reload(); // Simple reload for now
      }
    } catch (error) {
      console.error('❌ Extend reservation error:', error);
      showNotification(error.message || 'Failed to extend reservation', 'error');
    }
  };

  // Main content views
  const renderParkingLotsView = () => {
    if (viewMode === "slots" && selectedParkingLot) {
      return (
        <ParkingSlotsView
          parkingLot={selectedParkingLot}
          parkingSlots={selectedParkingLot.slots || []}
          onReserveSlot={onReserveSlot}
          onBack={() => setViewMode("lots")}
          onSlotClick={onReserveSlot}
          notification={notification}
          isLoading={isLoading}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          zoneFilter={zoneFilter}
          setZoneFilter={setZoneFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onClearFilters={clearFilters}
          currentUser={currentUser}
        />
      );
    }

    return (
      <div className="parking-lots-content">
        {/* FilterBar for Parking Lots */}
        <FilterBar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          zoneFilter={zoneFilter}
          setZoneFilter={setZoneFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
          onClearFilters={clearFilters}
          isLotView={true}
        />

        <div className="parking-lots-grid">
          {filteredParkingLots.length === 0 ? (
            <div className="no-parking-lots">
              <p>No parking lots available at the moment.</p>
            </div>
          ) : (
            filteredParkingLots.map(lot => (
              <ParkingLotCard
                key={lot._id}
                lot={lot}
                onSelect={() => handleParkingLotSelect(lot)}
                isFavorite={favorites.includes(lot._id)}
                onToggleFavorite={() => toggleFavorite(lot._id)}
              />
            ))
          )}
        </div>
      </div>
    );
  };

  const renderReservationsView = () => {
    return (
      <div className="reservations-content">
        <div className="search-filter-bar">
          <div className="search-input-container">
            <input
              type="text"
              placeholder="Search reservations..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="reservations-list">
          {userReservations.length === 0 ? (
            <div className="no-reservations">
              <p>You don't have any reservations yet.</p>
              <p>Go to Parking Lots tab to make a reservation.</p>
            </div>
          ) : (
            userReservations.map(reservation => (
              <ReservationCard
                key={reservation._id}
                reservation={reservation}
                onViewDetails={(res) => setSelectedReservation(res)}
                onAddHours={(res) => {
                  setSelectedReservation(res);
                  setShowAddHoursModal(true);
                }}
                onCancel={() => handleCancelReservation(reservation)}
              />
            ))
          )}
        </div>
      </div>
    );
  };

  const renderFavoritesView = () => {
    const favoriteLots = parkingLots.filter(lot => favorites.includes(lot._id));
    
    return (
      <div className="favorites-content">
        <div className="search-filter-bar">
          <div className="search-input-container">
            <input
              type="text"
              placeholder="Search favorite lots..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="parking-lots-grid">
          {favoriteLots.length == 0 ? (
            <div className="no-favorites">
              <p>You haven't marked any parking lots as favorites yet.</p>
              <p>Go to Parking Lots and click the ❤️ icon to add favorites.</p>
            </div>
          ) : (
            favoriteLots.map(lot => (
              <ParkingLotCard
                key={lot._id}
                parkingLot={lot}
                onSelect={() => handleParkingLotSelect(lot)}
                isFavorite={true}
                onToggleFavorite={() => toggleFavorite(lot._id)}
              />
            ))
          )}
        </div>
      </div>
    );
  };

  // Routes for user sub-pages
  const renderUserRoutes = () => {
    return (
      <Routes>
        <Route path="/" element={renderParkingLotsView()} />
        <Route path="/reservations" element={renderReservationsView()} />
        <Route path="/favorites" element={renderFavoritesView()} />
        <Route 
          path="/profile" 
          element={
            <ProfilePage
              currentUser={currentUser}
              onLogout={onLogout}
              notification={notification}
              onUpdateProfile={onUpdateProfile}
              onBackToParkingLots={handleBackToParkingLots}
            />
          } 
        />
      </Routes>
    );
  };

  // Special layout for profile page
  if (currentView === "profile") {
    return (
      <Layout
        currentUser={currentUser}
        onLogout={onLogout}
        selectedView={currentView}
        notification={notification}
        onCloseDropdown={handleCloseDropdown}
        onGoToProfile={handleGoToProfile}
      >
        {renderUserRoutes()}
      </Layout>
    );
  }

  return (
    <Layout
      currentUser={currentUser}
      onLogout={onLogout}
      selectedView={currentView}
      notification={notification}
      onCloseDropdown={handleCloseDropdown}
      onGoToProfile={handleGoToProfile}
    >
      <div className="page-content">
        {renderUserRoutes()}
      </div>

      {/* Modals */}
      {showAddHoursModal && (
        <AddHoursModal
          reservation={selectedReservation}
          parkingLots={parkingLots}
          onClose={() => setShowAddHoursModal(false)}
          onSave={(hours) => {
            if (selectedReservation) {
              handleExtendReservation(selectedReservation._id, hours);
            }
          }}
        />
      )}
    </Layout>
  );
}

export default UserPage;
