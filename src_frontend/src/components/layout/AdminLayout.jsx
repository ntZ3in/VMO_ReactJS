import React from 'react';
import Header from './Header';
import AdminSidebar from './AdminSidebar';

function AdminLayout({ 
  children, 
  currentUser, 
  onLogout, 
  selectedView, 
  setSelectedView,
  notification,
  onCloseDropdown,
  onGoToProfile
}) {
  return (
    <div style={{ 
      display: 'flex',
      minHeight: '100vh',
      minWidth: '100vw',
      background: '#f8f9fb',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Admin Sidebar */}
      <AdminSidebar 
        selectedView={selectedView} 
        setSelectedView={setSelectedView}
      />

      {/* Main Content */}
      <div style={{
        flex: 1,
        marginLeft: '250px',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header with admin-specific titles */}
        <Header 
          currentUser={currentUser}
          onLogout={onLogout}
          selectedView={selectedView}
          onGoToProfile={onGoToProfile}
        />

        {/* Notification */}
        {notification && (
          <div style={{
            margin: '20px 30px 0',
            padding: '15px 20px',
            background: '#dbeafe',
            border: '1px solid #3b82f6',
            borderRadius: '8px',
            color: '#1e40af',
            fontSize: '14px',
            fontWeight: '500'
          }}>
            {notification.message}
          </div>
        )}

        {/* Main Content Area */}
        <main 
          style={{ 
            flex: 1,
            padding: '20px 30px',
            background: '#f8f9fb'
          }}
          onClick={onCloseDropdown}
        >
          {children}
        </main>
      </div>

      {/* CSS Animations */}
      <style>
        {`
          @keyframes slideInRight {
            from {
              opacity: 0;
              transform: translateX(30px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }

          .admin-content {
            animation: slideInRight 0.3s ease-out;
          }

          @media (max-width: 768px) {
            .admin-sidebar {
              width: 100% !important;
              position: fixed !important;
              height: 100vh !important;
              z-index: 200 !important;
            }
            .admin-main-content {
              margin-left: 0 !important;
            }
          }
        `}
      </style>
    </div>
  );
}

export default AdminLayout;