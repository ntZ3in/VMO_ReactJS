import React, { useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import UserManagement from './UserManagement';
import ParkingGrid from './ParkingGrid';
import ParkingManagement from './ParkingManagement';
import Dashboard from './Dashboard';
import AdminSidebar from '../layout/AdminSidebar';
import Header from '../layout/Header';
import '../../styles/admin/AdminPage.css';

function AdminPage({
  currentUser,
  userList,
  parkingSlots,
  reservations,
  onLogout,
  onUpdateUserStatus,
  onUpdateUserRole,
  notification
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);

  // Get current view from URL
  const getCurrentView = () => {
    const path = location.pathname;
    if (path.includes('/dashboard')) return 'dashboard';
    if (path.includes('/users')) return 'users';
    if (path.includes('/parking-grid')) return 'parking-grid';
    if (path.includes('/settings')) return 'settings';
    if (path.includes('/notifications')) return 'notifications';
    if (path.includes('/logs')) return 'logs';
    return 'parking'; // default
  };

  const currentView = getCurrentView();

  const handleViewChange = (view) => {
    navigate(`/admin/${view === 'parking' ? '' : view}`);
  };

  // Handle profile dropdown
  const handleProfileClick = () => {
    setShowDropdown(!showDropdown);
  };

  const handleCloseDropdown = () => {
    setShowDropdown(false);
  };

  const handleGoToProfile = () => {
    setShowDropdown(false);
    // Handle profile navigation if needed
  };

  // Render content components
  const renderDashboard = () => (
    <div className="admin-content">
      <Dashboard 
        userList={userList}
        parkingSlots={parkingSlots}
        reservations={reservations}
        currentUser={currentUser}
      />
    </div>
  );

  const renderUserManagement = () => (
    <div className="admin-content">
      <UserManagement 
        userList={userList}
        onUpdateUserStatus={onUpdateUserStatus}
        onUpdateUserRole={onUpdateUserRole}
        currentUser={currentUser}
      />
    </div>
  );

  const renderParkingGrid = () => (
    <div className="admin-content">
      <ParkingGrid 
        parkingSlots={parkingSlots}
        currentUser={currentUser}
      />
    </div>
  );

  const renderParkingManagement = () => (
    <div className="admin-content">
      <ParkingManagement 
        currentUser={currentUser}
      />
    </div>
  );

  // Render content with Routes
  const renderAdminRoutes = () => {
    return (
      <Routes>
        <Route path="/" element={renderParkingManagement()} />
        <Route path="/dashboard" element={renderDashboard()} />
        <Route path="/users" element={renderUserManagement()} />
        <Route path="/parking-grid" element={renderParkingGrid()} />
        <Route path="/settings" element={<div className="admin-content">Settings coming soon...</div>} />
        <Route path="/notifications" element={<div className="admin-content">Notifications coming soon...</div>} />
        <Route path="/logs" element={<div className="admin-content">Activity logs coming soon...</div>} />
      </Routes>
    );
  };

  return (
    <div className="admin-page">
      {/* Sidebar */}
      <AdminSidebar 
        selectedView={currentView} 
        setSelectedView={handleViewChange}
      />

      {/* Main Content */}
      <div className="admin-main">
        {/* Header */}
        <Header 
          currentUser={currentUser}
          onLogout={onLogout}
          showDropdown={showDropdown}
          onProfileClick={handleProfileClick}
          onCloseDropdown={handleCloseDropdown}
          onGoToProfile={handleGoToProfile}
        >
          <div className="page-title">
            <h1>
              {currentView === 'dashboard' && 'Revenue Dashboard'}
              {currentView === 'users' && 'User Management'}
              {currentView === 'parking-grid' && 'Parking Grid'}
              {currentView === 'parking' && 'Parking Management'}
              {currentView === 'settings' && 'System Settings'}
              {currentView === 'notifications' && 'Notifications Center'}
              {currentView === 'logs' && 'Activity Logs'}
            </h1>
          </div>
        </Header>

        {/* Content Area */}
        <div className="admin-content-wrapper">
          {renderAdminRoutes()}
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}
    </div>
  );
}

export default AdminPage;
