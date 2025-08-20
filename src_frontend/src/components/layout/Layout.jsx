import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

function Layout({ 
  children, 
  currentUser, 
  onLogout, 
  selectedView,
  searchTerm,
  setSearchTerm,
  notification,
  onCloseDropdown,
  onGoToProfile
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleViewChange = (view) => {
    navigate(`/user/${view === 'parking-lots' ? '' : view}`);
  };
  return (
    <div style={{ 
      display: 'flex',
      minHeight: '100vh',
      minWidth: '100vw',
      background: '#f8f9fb',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Sidebar */}
      <Sidebar 
        selectedView={selectedView} 
        setSelectedView={handleViewChange} 
      />

      {/* Main Content */}
      <div style={{
        flex: 1,
        marginLeft: '250px',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header with dynamic title and profile navigation */}
        <Header 
          currentUser={currentUser}
          onLogout={onLogout}
          selectedView={selectedView}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onGoToProfile={onGoToProfile}
        />

        {/* Notification */}
        {notification && (
          <div style={{
            margin: '20px 30px 0',
            padding: '15px 20px',
            background: '#d1ecf1',
            border: '1px solid #bee5eb',
            borderRadius: '8px',
            color: '#0c5460',
            fontSize: '14px'
          }}>
            {notification.message}
          </div>
        )}

        {/* Main Content Area */}
        <main 
          style={{ 
            flex: 1,
            padding: '20px 30px'
          }}
          onClick={onCloseDropdown}
        >
          {children}
        </main>
      </div>

      {/* CSS Animations */}
      <style>
        {`
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateX(100%);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }

          @media (max-width: 768px) {
            .sidebar {
              width: 100% !important;
              position: fixed !important;
              height: 100vh !important;
              z-index: 200 !important;
            }
            .main-content {
              margin-left: 0 !important;
            }
          }
        `}
      </style>
    </div>
  );
}

export default Layout;