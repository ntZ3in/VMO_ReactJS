import React, { useState } from "react";
import "../../styles/layout/header.css";

function Header({ currentUser, onLogout, selectedView, onGoToProfile }) {
  const [showDropdown, setShowDropdown] = useState(false);

  const handleProfileClick = () => {
    setShowDropdown(!showDropdown);
  };

  const handleGoToProfile = () => {
    setShowDropdown(false);
    if (onGoToProfile) {
      onGoToProfile();
    }
  };

  const handleLogout = () => {
    setShowDropdown(false);
    onLogout();
  };

  const handleClickOutside = () => {
    setShowDropdown(false);
  };

  // Get page title based on selected view
  const getPageTitle = () => {
    switch (selectedView) {
      case 'parking-lots':
        return 'Parking Lots';
      case 'reservations':
        return 'Reservations';
      case 'favorites':
        return 'Favorites';
      case 'profile':
        return 'My Profile';
      default:
        return 'Parking Lots';
    }
  };

  return (
    <header className="header">
      <div className="header-left">
        <h1 className="page-title">{getPageTitle()}</h1>
      </div>

      <div className="header-right">
        <div className="user-profile" onClick={handleProfileClick}>
          <div className="user-avatar">
            {/* SỬA: currentUser?.name → currentUser?.fullName */}
            <span>{currentUser?.fullName?.charAt(0) || 'U'}</span>
          </div>
          {/* SỬA: currentUser?.name → currentUser?.fullName */}
          <span className="user-name">{currentUser?.fullName || 'User'}</span>
          <svg className="dropdown-arrow" width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
          
          {showDropdown && (
            <div className="user-dropdown">
              <div className="dropdown-item" onClick={handleGoToProfile}>
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                My Profile
              </div>
              <div className="dropdown-item" onClick={handleLogout}>
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Overlay để click outside đóng dropdown */}
      {showDropdown && (
        <div className="dropdown-overlay" onClick={handleClickOutside}></div>
      )}
    </header>
  );
}

export default Header;